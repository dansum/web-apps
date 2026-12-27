"""Общ декор за сцените."""
from lib import *
R=random.Random(5); U=R.uniform
BK=['#7d2027','#1f4d6e','#2f6142','#8a6420','#4a2c5e','#a34a22','#28406a','#6b1f3c','#4d5a2a','#8c7a5a','#174f55']
def books(x,y,z,w,h=1.55,lean=True):
    e=x+w
    while x<e-.15:
        t=U(.15,.36); hh=h*U(.72,1); c=R.choice(BK); m=mat(c,.55,tex='cloth'); r=(0,U(.08,.16),0) if lean and R.random()<.1 else (0,0,0)
        box(x+t/2,y,z,t-.015,1.0,hh,m,.035,rot=r); g=gold('#c99a3a')
        for f in R.choice([(.14,.8),(.2,),(.12,.18,.82),(.5,)]): box(x+t/2,y-.495,z+hh*f,t-.01,.03,.045,g,.005)
        x+=t
def pile(x,y,z,n,w=1.3):
    for i in range(n):
        h=U(.18,.32); ww=w*U(.8,1); r=U(-.18,.18); box(x,y,z,ww,.95,h,mat(R.choice(BK),.55,tex='cloth'),.04,rot=(0,0,r)); box(x+.03,y-.03,z+.035,ww-.05,.95,h-.07,mat('#eadcb8',.9),.01,rot=(0,0,r)); z+=h
    return z
def jar(x,y,z,c,s=1,glow=.5):
    lathe([(0,0),(.26,0),(.32,.08),(.32,.55),(.2,.7),(.2,.8),(.23,.82)],gls('#e8f6ff'),(x,y,z),sc=(s,)*3); cyl(x,y,z+.03,.285*s,.42*s,mat(c,.2,emit=glow)); cyl(x,y,z+.8*s,.21*s,.17*s,wood('#b98452','z'))
def pot(x,y,z,s=1,c='#b0532c',n=16,l=1.,hang=False):
    lathe([(0,0),(.28,0),(.4,.5),(.45,.5),(.45,.62),(.38,.62),(.36,.52),(0,.5)],mat(c,.7,tex='paint'),(x,y,z),sc=(s,)*3)
    for i in range(n):
        a=i*2.4; q=U(.5,1)*l*s; g=mat(R.choice(['#2f7a3a','#3f9148','#226033']),.5); p=(x+q*cos(a),y+q*sin(a)*.6,z+(.6*s+(-q*.9 if hang else q*U(.4,1.3)))); mm=(x+q*.6*cos(a),y+q*.4*sin(a),z+s*(.75 if hang else 1.05)); tube([(x,y,z+.5*s),mm,p],.022*s,g)
        for t in(.55,.8,1): v=[mm[j]*(1-t)+p[j]*t for j in range(3)]; sph(*v,.17*s,g,(1,.3,.55),(U(-.5,.5),U(-.6,.6),a),seg=12)
def crate(x,y,z,w,d,h,c='#8f6238',r=0):
    def f():
        n=max(2,int(h/.38))
        for i in range(n):
            for s in(-1,1): box(0,s*d/2,i*h/n,w,.09,h/n-.05,wood(c),.02); box(s*w/2,0,i*h/n,.09,d,h/n-.05,wood(c,'y'),.02)
        for s in(-1,1): box(s*(w/2-.1),-d/2-.06,0,.18,.07,h,wood('#6d4524','z'),.02)
        box(0,0,0,w,d,.08,wood(c),.01)
    group(f,(x,y,z),(0,0,r))
def suitcase(x,y,z,w,h,d,c,r=0):
    def f():
        box(0,0,0,w,d,h,mat(c,.6,tex='cloth'),.1)
        for s in(-1,1): box(s*w*.32,0,-.005,.16,d+.03,h+.02,mat('#5a3219',.5),.03); box(s*w*.32,-d/2-.03,h*.55,.2,.05,.16,gold('#c99a3a'),.02)
        tube([(-.25,-d/2,h*.55),(-.22,-d/2-.14,h*.62),(.22,-d/2-.14,h*.62),(.25,-d/2,h*.55)],.045,'#5a3219')
    group(f,(x,y,z),(0,0,r))
def frame(x,z,w,h,c,f,y=4.1,rot=0):
    def g():
        for a,b,ww,hh in((0,-h/2,w+.3,.16),(0,h/2-.0,w+.3,.16)): box(a,0,b-.08,ww,.14,hh,gold('#b98030'),.04)
        for s in(-1,1): box(s*w/2,0,-h/2,.16,.14,h,gold('#b98030'),.04)
        box(0,.03,-h/2,w,.05,h,mat(c,.8),.0); f()
    group(g,(x,y,z),(0,rot,0))
def bottle(x,y,z,c,s=1,k=0):
    pr=[[(0,0),(.17,0),(.2,.08),(.2,.55),(.07,.75),(.07,1),(.1,1.02)],[(0,0),(.3,.02),(.33,.25),(.1,.5),(.08,.8),(.11,.82)],[(0,0),(.2,0),(.13,.12),(.27,.4),(.12,.68),(.12,.8),(.16,.84)]][k]
    lathe(pr,mat(c,.08,0,.55,coat=1),(x,y,z),sc=(s,)*3,sm=True); cyl(x,y,z+pr[-1][1]*s,.07*s,.12*s,wood('#b98452','z'))
def yarn(x,y,z,r_,c):
    m=mat(c,.95,tex='cloth'); sph(x,y,z+r_,r_,m)
    for i in range(7): torus(x,y,z+r_,r_*1.0,r_*.07,m,rot=(U(0,3),U(0,3),0))
def tin(x,y,z,c,s=1): cyl(x,y,z,.3*s,.55*s,mat(c,.35,.4)); cyl(x,y,z+.5*s,.32*s,.12*s,gold('#c99a3a')); torus(x,y,z+.28*s,.305*s,.03*s,'#f0e2bd',rot=(0,0,0))
def block(x,y,z,c,r=0,s=.45): box(x,y,z,s,s,s,mat(c,.5),.05,rot=(0,0,r)); box(x,y,z+s*.12,s*1.03,s*.7,s*.76,mat('#f3e3bd',.6),.01,rot=(0,0,r))
def bear(x,y,z,s=1,c='#9a6a3e',r=0):
    def f():
        m=mat(c,.95,tex='cloth'); l=mat('#e3c08f',.95,tex='cloth'); sph(0,0,.42,.4,m,(1,.85,1)); sph(0,-.2,.42,.26,l,(1,.7,1.05)); sph(0,-.05,.98,.33,m); sph(0,-.3,.92,.15,l); sph(0,-.43,.96,.05,'#2a1a14')
        for q in(-1,1): sph(q*.25,0,1.24,.13,m); sph(q*.25,-.08,1.24,.08,l); sph(q*.12,-.34,1.05,.035,'#16110f'); sph(q*.42,-.1,.52,.15,m,(.9,.9,1.5),(0,q*.5,0)); sph(q*.27,-.3,.13,.17,m,(1,1.4,1)); sph(q*.27,-.53,.13,.11,l,(1,.3,1))
        cyl(0,0,.68,.24,.08,'#b8433a')
    group(f,(x,y,z),(0,0,r),s)
def paper(x,y,z,r): box(x,y,z,.75,1.0,.015,mat('#efe3c4',.9),.0,rot=(0,0,r))
