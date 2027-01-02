from kokoro_onnx import Kokoro
import numpy as np, soundfile as sf, json
from scipy.signal import resample_poly,butter,sosfilt
k=Kokoro('kok/onnx/model.onnx','kok/voices.bin')
L=[('jefferson',"Gentlemen. The door is shut, and the servants are below. We may speak plainly.",.96,.9),
('hamilton',"Then, plainly. Twice, the House has refused to take up the states' war debts. Refuse a third time, and our credit is finished.",1.04,.35),
('madison',"Virginia has paid most of hers, Colonel. You would have her pay for Massachusetts, too.",.98,.35),
('hamilton',"I would have one nation, with one debt, and one good name.",.97,.45),
('jefferson',"It is a bitter dose, for the South. Something must sweeten it.",.95,.7),
('madison',"The seat of government. On the Potomac.",.9,.9),
('hamilton',"New York will not forgive me.",.9,.5),
('jefferson',"Philadelphia, for ten years. And then, the river. For good.",.95,.6),
('madison',"I cannot vote for your bill. But I need not stand in its way.",.95,.3),
('hamilton',"And I shall find you the votes for your river.",1.0,.8),
('jefferson',"Then let us drink to it, before any of us thinks better of it.",.95,0)]
V={'jefferson':('am_michael','en-us'),'hamilton':('bm_george','en-gb'),'madison':('am_liam','en-us')}
t=5.0;out=[]
tr={n:np.zeros(24000*75) for n in V}
for i,(n,x,sp,gap) in enumerate(L):
    a,sr=k.create(x,voice=V[n][0],speed=sp*.98,lang=V[n][1]); nz=np.where(abs(a)>.008)[0]; a=a[max(0,nz[0]-500):nz[-1]+1800]
    f=np.linspace(0,1,240); a[:240]*=f; a[-1200:]*=np.linspace(1,0,1200); a=sosfilt(butter(2,70,'hp',fs=sr,output='sos'),a); a=a/np.sqrt((a[abs(a)>.02]**2).mean())*.11
    a=np.tanh(a*1.1)/1.1; s=int(t*sr); tr[n][s:s+len(a)]+=a; out.append(dict(who=n,text=x,start=round(t,2),end=round(t+len(a)/sr,2))); t+=len(a)/sr+gap
print(json.dumps(out,indent=0)); print('end',t)
json.dump(out,open('lines.json','w'))
for n in tr: sf.write(f'vo_{n}.wav',tr[n][:int((t+.5)*24000)],24000)
