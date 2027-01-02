import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from scipy.ndimage import gaussian_filter as gf, zoom
r=np.random.default_rng(5)
import glob,subprocess
def font(sz,it=False,b=False):
    c=[f for f in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True)]
    for k in ((['LiberationSerif-Italic','DejaVuSerif-Italic'] if it else [])+(['LiberationSerif-Bold'] if b else [])+['LiberationSerif-Regular','DejaVuSerif']):
        for f in c:
            if k in f: return ImageFont.truetype(f,sz)
    return ImageFont.load_default(sz)
def fbm(w,h,s=4,o=5):
    a=np.zeros((h,w))
    for i in range(o): k=s*2**i; n=r.normal(0,1,(k+3,k+3)); z=zoom(n,(h/(k)+0,w/(k)),order=1)[:h,:w]; a+=z/2**i
    return (a-a.min())/np.ptp(a)
def parch(w,h,c=(226,208,168)):
    n=fbm(w,h); g=fbm(w,h,40,3); e=np.minimum.reduce([np.arange(w)[None]*np.ones((h,1)),(w-1-np.arange(w))[None]*np.ones((h,1)),np.arange(h)[:,None]*np.ones((1,w)),(h-1-np.arange(h))[:,None]*np.ones((1,w))])/min(w,h)
    k=.86+.12*n+.05*g-.20*np.exp(-e/.035); return np.clip(np.array(c)*k[...,None],0,255).astype(np.uint8)
def smoothline(p,n=14):
    p=np.array(p,float);q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);o=[]
    for i in range(1,len(q)-2):
        for t in np.linspace(0,1,n,endpoint=False): a,b,c,d=q[i-1:i+3];o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    o.append(p[-1]); return np.array(o)
# ---- map of the Chesapeake and Potomac, drawn from approximate longitudes/latitudes
def chart(w,h,lo0,lo1,la0,la1,title,small=False):
    im=Image.fromarray(parch(w,h)); d=ImageDraw.Draw(im,'RGBA'); ink=(62,40,22,235)
    X=lambda lo:(lo-lo0)/(lo1-lo0)*w; Y=lambda la:(la1-la)/(la1-la0)*h
    def pl(pts,wd,col=ink,jag=1.2):
        q=smoothline([(X(a),Y(b)) for a,b in pts]); q=q+gf(r.normal(0,1,q.shape),(1.2,0))*jag*w/600; d.line([tuple(t) for t in q],fill=col,width=max(1,int(wd*w/1000)),joint='curve'); return q
    pot=[(-79.3,39.45),(-78.75,39.62),(-78.45,39.53),(-78.2,39.68),(-77.9,39.6),(-77.72,39.32),(-77.45,39.1),(-77.12,38.95),(-77.03,38.84),(-77.05,38.68),(-77.25,38.5),(-77.28,38.35),(-77.0,38.38),(-76.95,38.25),(-76.6,38.12),(-76.33,37.96)]
    for k,wd in((9,16),(5,9)): pl(pot[7:],wd,(120,150,150,90),.3)
    pl(pot[:8],3.2); pl(pot[7:],5)
    w_=[(-76.08,39.55),(-76.35,39.2),(-76.45,38.95),(-76.52,38.5),(-76.4,38.3),(-76.33,37.96),(-76.3,37.6),(-76.35,37.3),(-76.3,37.0),(-76.0,36.9)]; e_=[(-76.05,39.5),(-76.1,39.1),(-76.25,38.85),(-76.2,38.6),(-76.1,38.3),(-75.85,38.0),(-75.95,37.6),(-76.0,37.2),(-75.97,37.12),(-75.7,37.5),(-75.35,37.9),(-75.1,38.4),(-75.07,38.8),(-75.4,39.2),(-75.55,39.55),(-75.2,39.9)]
    a=pl(w_,3.4); b=pl(e_,3.4)
    for off in range(1,6): d.line([(t[0]-off*w/190,t[1]) for t in b[:120:1]],fill=(90,110,110,90-off*13),width=1); d.line([(t[0]+off*w/190,t[1]) for t in a],fill=(90,110,110,90-off*13),width=1)
    pl([(-77.05,38.3),(-77.45,38.3),(-77.9,38.45),(-78.2,38.7)],2);pl([(-76.35,37.6),(-76.9,37.9),(-77.4,38.25),(-77.9,38.35)],2.2);pl([(-76.4,37.25),(-77.0,37.6),(-77.6,37.9)],2);pl([(-76.35,36.98),(-76.9,37.25),(-77.43,37.53),(-78.2,37.75),(-79.1,37.5)],2.8);pl([(-77.73,39.32),(-78.1,39.0),(-78.45,38.7),(-78.9,38.3)],2.2);pl([(-76.08,39.55),(-76.4,39.85),(-76.8,40.1),(-77.0,40.5)],3);pl([(-76.6,39.25),(-76.9,39.3),(-77.2,39.5)],1.6)
    for q in range(150):   # hachured ridges
        t=r.uniform(0,1); rr=r.choice([0,.28,.55]); lo=-77.7-1.5*t-rr+r.normal(0,.03);la=39.7-2.0*t+rr*.35+r.normal(0,.03); x,y=X(lo),Y(la); s=w/95
        d.arc([x-s*.6,y-s*.4,x+s*.6,y+s*.8],190,350,fill=(80,55,30,190),width=max(1,w//900))
        for k in range(4): d.line([x+s*.1+k*s*.12,y-s*.25+k*s*.08,x+s*.15+k*s*.13,y+s*.15+k*s*.05],fill=(80,55,30,130),width=1)
    F=font(int(w/46),True)
    for n,lo,la,dx in(('Alexandria',-77.05,38.80,-1),('George Town',-77.06,38.91,-1),('Baltimore',-76.61,39.29,1),('Annapolis',-76.49,38.97,1),('Philadelphia',-75.17,39.95,-1),('Richmond',-77.43,37.54,-1),('Fredericksburg',-77.46,38.30,-1),('Norfolk',-76.29,36.87,-1)):
        x,y=X(lo),Y(la); s=w/300; d.ellipse([x-s,y-s,x+s,y+s],outline=ink,fill=(150,40,25,230)); 
        if not small: tw=d.textlength(n,font=F); d.text((x+(s*2 if dx>0 else -tw-s*2),y-w/75),n,font=F,fill=ink)
    if not small:
        for n,x_,y_,ang,sz in(('V I R G I N I A',-78.35,37.95,18,26),('M A R Y L A N D',-77.0,39.55,0,38),('Potomack  River',-76.95,38.42,-32,52),('Chesapeak  Bay',-76.18,38.2,78,46),('PENNSYLVANIA',-78.2,40.15,0,36),('Atlantick  Ocean',-74.95,37.6,68,36)):
            f=font(int(w/sz),True); tw=int(d.textlength(n,font=f))+8; t=Image.new('RGBA',(tw,int(w/sz*1.5))); ImageDraw.Draw(t).text((4,0),n,font=f,fill=ink); t=t.rotate(ang,expand=True,resample=3); im.paste(t,(int(X(x_)-t.width/2),int(Y(y_)-t.height/2)),t)
    m=int(w*.018); d.rectangle([m,m,w-m,h-m],outline=ink,width=max(2,w//500)); d.rectangle([m*1.5,m*1.5,w-m*1.5,h-m*1.5],outline=ink,width=1)
    for k in range(40):
        if k%2: d.rectangle([m+(w-2*m)*k/40,m,m+(w-2*m)*(k+1)/40,m*1.5],fill=ink); d.rectangle([m+(w-2*m)*k/40,h-m*1.5,m+(w-2*m)*(k+1)/40,h-m],fill=ink)
    bw,bh=int(w*.27),int(h*.20); bx,by=int(w*.045),int(h*.735)
    d.rectangle([bx,by,bx+bw,by+bh],fill=(232,216,178,255),outline=ink,width=2); d.rectangle([bx+6,by+6,bx+bw-6,by+bh-6],outline=ink,width=1)
    for i,(t,s) in enumerate(title): f=font(int(w/s),i!=1); tw=d.textlength(t,font=f); d.text((bx+bw/2-tw/2,by+bh*(.13+.27*i)),t,font=f,fill=ink)
    cx,cy,R=w*.90,h*.80,w*.045
    for k in range(32): a=k*np.pi/16; rr=R*(1 if k%8==0 else .7 if k%4==0 else .45); d.line([cx,cy,cx+rr*np.sin(a),cy-rr*np.cos(a)],fill=ink,width=1)
    d.ellipse([cx-R*.5,cy-R*.5,cx+R*.5,cy+R*.5],outline=ink)
    return im
chart(1160,840,-79.6,-74.6,36.45,40.55,(('A MAP of the',40),('POTOMACK',30),('and the Country adjoining',58))).save('tex/map.png')
chart(600,480,-78.0,-76.2,38.2,39.5,(('The River',26),('above Tidewater',34),('',50)),True).save('tex/tmap.png')
# ---- written sheets
def sheet(seed,title):
    global r; r=np.random.default_rng(seed); w,h=480,768; im=Image.fromarray(parch(w,h,(238,228,202))); d=ImageDraw.Draw(im,'RGBA'); y=52
    if title:
        for t,s in title: f=font(s,True); tw=d.textlength(t,font=f); d.text((w/2-tw/2,y),t,font=f,fill=(40,26,16,235)); y+=s*1.35
        y+=14
    while y<h-70:
        x=46+(26 if r.random()<.15 else 0); end=w-44-(r.uniform(60,220) if r.random()<.14 else r.uniform(0,16))
        while x<end:
            L=r.uniform(14,46); n=int(L/1.6); t=np.arange(n); yy=y+np.sin(t*1.25+r.uniform(0,6))*3.0+np.where(r.random(n)<.10,r.choice([-8,7],n),0)*1.0; xx=x+t*1.6+np.cos(t*1.25)*1.3
            d.line(list(zip(xx,yy)),fill=(44,28,18,215),width=1,joint='curve'); d.line(list(zip(xx+.5,yy)),fill=(44,28,18,120),width=1); x+=L+7
        y+=17.5
    return im
sheet(11,(('Estimate of the Debts',23),('of the several States',20))).save('tex/paper.png'); sheet(12,None).save('tex/paper2.png')
# ---- clock dial
im=Image.new('RGB',(512,552),(176,140,70)); d=ImageDraw.Draw(im); n=fbm(512,552,6,4); im=Image.fromarray(np.clip(np.array(im)*(.75+.5*n[...,None]),0,255).astype(np.uint8)); d=ImageDraw.Draw(im); c=(256,284); d.ellipse([c[0]-222,c[1]-222,c[0]+222,c[1]+222],fill=(233,226,206),outline=(70,50,20),width=3)
for k in range(60): a=k*np.pi/30; r0=214 if k%5 else 206; d.line([c[0]+r0*np.sin(a),c[1]-r0*np.cos(a),c[0]+219*np.sin(a),c[1]-219*np.cos(a)],fill=(20,16,12),width=2 if k%5 else 4)
for i,t in enumerate(['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']):
    f=font(44,False,True); b=Image.new('RGBA',(130,60)); dd=ImageDraw.Draw(b); tw=dd.textlength(t,font=f); dd.text((65-tw/2,4),t,font=f,fill=(18,14,10,255)); b=b.rotate(-i*30,expand=True,resample=3); a=i*np.pi/6; im.paste(b,(int(c[0]+172*np.sin(a)-b.width/2),int(c[1]-172*np.cos(a)-b.height/2)),b)
def hand(a,L,w): d.polygon([(c[0]+w*np.cos(a),c[1]+w*np.sin(a)),(c[0]+L*np.sin(a)+w*.2*np.cos(a),c[1]-L*np.cos(a)+w*.2*np.sin(a)),(c[0]+L*np.sin(a)-w*.2*np.cos(a),c[1]-L*np.cos(a)-w*.2*np.sin(a)),(c[0]-w*np.cos(a),c[1]-w*np.sin(a))],fill=(12,12,22))
hand(np.radians(269.5),118,9); hand(np.radians(354),178,6); d.ellipse([c[0]-10,c[1]-10,c[0]+10,c[1]+10],fill=(12,12,22)); im.save('tex/dial.png')
# ---- carpet: an original Turkey-style design
W,H=1050,1170; fld=(112,22,20);navy=(20,26,48);och=(176,124,48);ivo=(206,188,148);grn=(44,66,50)
im=Image.new('RGB',(W,H),navy); d=ImageDraw.Draw(im)
def fl(x,y,s,c1,c2,c3):
    for k in range(8): a=k*np.pi/4; px,py=x+np.cos(a)*s*.62,y+np.sin(a)*s*.62; d.ellipse([px-s*.34,py-s*.34,px+s*.34,py+s*.34],fill=c1 if k%2 else c2)
    d.polygon([(x,y-s*.5),(x+s*.5,y),(x,y+s*.5),(x-s*.5,y)],fill=c3); d.ellipse([x-s*.18,y-s*.18,x+s*.18,y+s*.18],fill=c1)
d.rectangle([18,18,W-18,H-18],fill=och); d.rectangle([26,26,W-26,H-26],fill=navy)
for a in range(11): 
    for y in(78,H-78): fl(78+(W-156)*a/10,y,34,ivo if a%2 else och,fld,grn if a%2 else fld)
for a in range(1,12):
    for x in(78,W-78): fl(x,78+(H-156)*a/12,34,ivo if a%2 else och,fld,grn if a%2 else fld)
for a in range(10):
    for y in(78,H-78): x=78+(W-156)*(a+.5)/10; d.line([x-14,y-20,x,y,x-14,y+20],fill=grn,width=5); d.line([x+14,y-20,x,y,x+14,y+20],fill=och,width=5)
d.rectangle([130,130,W-130,H-130],fill=ivo); 
for a in range(60):
    for y in(139,H-139): x=138+(W-276)*a/59; d.polygon([(x,y-7),(x+6,y),(x,y+7),(x-6,y)],fill=fld if a%2 else navy)
for a in range(68):
    for x in(139,W-139): y=138+(H-276)*a/67; d.polygon([(x,y-7),(x+6,y),(x,y+7),(x-6,y)],fill=fld if a%2 else navy)
d.rectangle([148,148,W-148,H-148],fill=fld)
for i in range(9):
    for j in range(10):
        x=205+(W-410)*i/8;y=205+(H-410)*j/9
        if (i+j)%2==0: fl(x,y,27,och,navy,ivo)
        else: d.line([x-24,y,x+24,y],fill=grn,width=4);d.line([x,y-24,x,y+24],fill=grn,width=4);d.ellipse([x-8,y-8,x+8,y+8],fill=och)
cx,cy=W/2,H/2
for s,c_ in((250,navy),(236,och),(226,navy),(150,fld),(140,ivo),(128,fld)): d.polygon([(cx+s*np.sin(k*np.pi/8)*(1 if k%2==0 else .86),cy-s*1.15*np.cos(k*np.pi/8)*(1 if k%2==0 else .86)) for k in range(16)],fill=c_)
for k in range(12): a=k*np.pi/6; fl(cx+188*np.sin(a),cy-212*np.cos(a),26,och,ivo,fld)
fl(cx,cy,92,navy,och,ivo)
a=np.array(im).astype(float); a=gf(a,(1.1,.8,0)); n=r.normal(0,1,(H,W,1)); ab=1+.10*gf(r.normal(0,1,(H,1)),(3,0))[:, :,None]*3; a=a*(1+.10*n)*ab*(.85+.3*fbm(W,H,5,4)[...,None]); Image.fromarray(np.clip(a*.92,0,255).astype(np.uint8)).save('tex/rug.png')
# ---- street at dusk (18 x 9.4 m)
W,H=1536,800; yy=np.linspace(0,1,H)[:,None,None]; top=np.array([44,62,104.]);mid=np.array([132,128,150.]);low=np.array([224,160,118.]); t=np.clip(yy/.62,0,1); sky=np.where(t<.6,top+(mid-top)*t/.6,mid+(low-mid)*(t-.6)/.4)*np.ones((1,W,1)); cl=fbm(W,H,3,6)[...,None]; sky=sky*(.86+.25*cl)+np.array([40,16,6])*np.clip(cl-.55,0,1)*2
im=Image.fromarray(np.clip(sky,0,255).astype(np.uint8)); d=ImageDraw.Draw(im); px=W/18; br=Image.open('/home/claude/dl/tex/brick_wall_10_diff.jpg').convert('RGB')
x=-40
k=0
while x<W:
    w=int(r.uniform(4.6,6.2)*px); top_=int(H*r.uniform(.24,.38)); base=np.array([[86,46,38],[104,88,72],[70,44,40],[92,62,46]][k%4]); k+=1
    tl=np.array(br.resize((230,230))).astype(float); tl=np.tile(tl,(5,5,1))[:H-top_,:w]; tl=tl/tl.mean()*base*.50; im.paste(Image.fromarray(np.clip(tl,0,255).astype(np.uint8)),(x,top_)); d=ImageDraw.Draw(im)
    d.polygon([(x-8,top_),(x+w*.12,top_-58),(x+w*.88,top_-58),(x+w+8,top_)],fill=(34,32,40)); d.rectangle([x-6,top_,x+w+6,top_+12],fill=(120,112,104)); cx_=x+int(w*.8); d.rectangle([cx_,top_-105,cx_+34,top_-40],fill=(50,30,28))
    for fl_ in range(3):
        for c_ in range(3):
            wx=x+int(w*(.14+.28*c_)); wy=top_+52+int(fl_*2.55*px*.92); ww,wh=int(.95*px),int(1.62*px)
            lit=r.random()<.42; d.rectangle([wx-8,wy-8,wx+ww+8,wy+wh+8],fill=(112,106,98)); 
            for a_ in range(wh): q=a_/wh; cc=(np.array([255,186,96])*(.95-.45*abs(q-.55))) if lit else np.array([40,50,74])*(1-.4*q); d.line([wx,wy+a_,wx+ww,wy+a_],fill=tuple(int(v) for v in cc))
            for m in(1,2): d.line([wx+ww*m/3,wy,wx+ww*m/3,wy+wh],fill=(112,106,98),width=4)
            for m in range(1,4): d.line([wx,wy+wh*m/4,wx+ww,wy+wh*m/4],fill=(112,106,98),width=4)
            for sd in(-1,1): q0=wx-8-26 if sd<0 else wx+ww+8; d.rectangle([q0,wy-4,q0+26,wy+wh+4],fill=(28,42,38))
    x+=w+(6 if k%2 else 0)
im=im.filter(ImageFilter.GaussianBlur(2.6)); im.save('tex/street.png')
# ---- damask for curtains/seat (original foliate repeat), lace, bark-ish
N=512; u,v=np.meshgrid(np.linspace(0,1,N,endpoint=False),np.linspace(0,1,N,endpoint=False))
def mot(u,v):
    x=(u-.5)*2;y=(v-.5)*2; r_=np.hypot(x,y*.8);a=np.arctan2(x,-y); p=(r_<.30+.13*np.cos(5*a)+.05*np.cos(11*a)).astype(float); p-=(r_<.16+.06*np.cos(5*a+np.pi)).astype(float)*.8; lv=(np.abs(np.abs(x)-.42-.30*np.sin(y*3.0))<.055*(1+np.cos(y*14))).astype(float); return np.clip(np.maximum(p,lv),0,1)
m=np.maximum(mot(u,v),mot((u+.5)%1,(v+.5)%1)); m=gf(m,1.0,mode='wrap'); wv=.5+.5*np.sin(v*N*np.pi/2); 
Image.fromarray((np.clip(np.stack([m,wv,np.zeros_like(m)],-1),0,1)*255).astype(np.uint8)).save('tex/damask_mask.png')
def dam(c0,c1,n): a=np.array(c0)[None,None]*(1-m[...,None])+np.array(c1)[None,None]*m[...,None]; a=a*(.90+.10*wv[...,None]); Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(n)
dam((104,26,24),(138,44,34),'tex/curtain.png'); dam((30,48,62),(62,84,96),'tex/seat.png')
print('ok')
