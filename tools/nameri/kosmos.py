"""Космическата станция.
python kosmos.py <подредба 0|1> <изход.png> <ширина> <проби> [ids]"""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0] or '.')
from decor import *; import setup, finish
LAY=int(sys.argv[1]); OUT=sys.argv[2]; W_=int(sys.argv[3]); SPP=int(sys.argv[4]); IDS=len(sys.argv)>5
sc=setup.reset(W_,W_*5//8,SPP); R.seed(23)
cam=setup.camera((0,-30,10.6),(0,0,5.75),41); sc.view_settings.exposure=.25
WH=mat('#dfe5ee',.38,coat=.4); W2=mat('#c3ccda',.42,coat=.3); DK=mat('#39435c',.45,.3); NV=mat('#232b45',.5,.2); OR=mat('#ff8a2a',.35,coat=.6)
glow=lambda c,e=3: mat(c,.4,emit=e)
CY='#37e0ff'; PK='#ff6ad0'; YE='#ffd23f'; GR='#58f0a0'
# ---------- стена, под, таван ----------
WX,WZ0,WZ1=5.0,5.55,11.35        # прозорец
for x,z,w,h in((-11,-.5,11.6,16),(11,-.5,11.6,16),(0,-.5,11,5.9),(0,11.6,11,4)): box(x,4.9,z,w,.2,h,'#1a2036',0)
for i in range(15):
    for j in range(6):
        x=-15.4+i*2.2; z=.1+j*2.25
        if abs(x)<WX+.9 and z+2.2>WZ0-.2 and z<WZ1+.3: continue
        box(x,4.4,z,2.12,.35,2.17,WH if (i+j)%3 else W2,.12)
        if R.random()<.45:
            t=R.randrange(3)
            if t==0: [box(x-.6+k*.3,4.2,z+.35,.16,.06,1.2,DK,.03) for k in range(5)]
            elif t==1: box(x,4.2,z+.5,1.3,.06,.8,W2,.05); [sph(x+a*.55,4.16,z+.9+b*.3,.05,DK) for a in(-1,1) for b in(-1,1)]
            else: box(x,4.2,z+1.7,1.5,.06,.12,glow(R.choice([CY,GR,PK]),2),.03)
box(0,4.4,WZ0-1.3,2*WX+1.9,.35,1.25,W2,.1); box(0,4.4,WZ1+.1,2*WX+1.9,.35,1.5,W2,.1)
for s in(-1,1): box(s*(WX+.55),4.4,WZ0-.2,.9,.35,WZ1-WZ0+.5,W2,.1)
for i in range(18):
    for j in range(8):
        x=-16+i*1.9; y=3.6-j*1.9; box(x,y,-.3,1.84,1.84,.3,mat(R.choice(['#76839c','#7f8ca6','#6d7a94']),.4,.2),.06)
        if (i*3+j*5)%7==0: [box(x-.55+k*.22,y,.0,.1,1.2,.012,'#39435c',0) for k in range(6)]
for s in(-1,1): box(s*5.9,-1.5,.0,.14,11,.03,glow(CY,2.5),.01)
for x in(-6.0,6.0): box(x,3.4,0,.55,1.4,13.4,DK,.18); box(x,2.66,.5,.14,.06,11.4,glow(CY,2.2),.02)
box(0,3.2,12.35,30,1.9,.7,DK,.2)
for x in(-9.4,-3.1,3.1,9.4): box(x,2.3,12.25,4.6,.5,.16,glow('#eaf6ff',5),.06)
for z,c,r_ in((13.35,'#ff8a2a',.17),(13.8,'#37a0d8',.14)): cyl(-16,2.4,z,r_,32,mat(c,.35,.2),rot=(0,pi/2,0)); [torus(x,2.4,z,r_*1.15,.05,mat('#c3ccda',.3,.8),rot=(0,pi/2,0)) for x in range(-14,15,4)]
# ---------- гледка: звезди, планета с пръстени, луна, Земя ----------
n0=len(REC)
def sky():      # мъглявина: шум -> цветове, само излъчване
    m=bpy.data.materials.new('sky'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); N=t.nodes.new; L=t.links.new
    tc=N('ShaderNodeTexCoord'); n=N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=.085; n.inputs['Detail'].default_value=5; n.inputs['Distortion'].default_value=.7
    rp=N('ShaderNodeValToRGB'); e=N('ShaderNodeEmission'); e.inputs[1].default_value=.62; o=N('ShaderNodeOutputMaterial'); el=rp.color_ramp.elements
    for k,(p,c) in enumerate(((.3,'#0b0d33'),(.44,'#1c1f66'),(.54,'#4a2a8a'),(.63,'#a03c98'),(.74,'#f08ab0'))): q=el[k] if k<2 else el.new(p); q.position=p; q.color=hexc(c)
    L(tc.outputs['Object'],n.inputs['Vector']); L(n.outputs[0],rp.inputs[0]); L(rp.outputs[0],e.inputs[0]); L(e.outputs[0],o.inputs[0]); return m
box(0,40,-14,90,.1,56,sky(),0)
for i in range(300): x=U(-17,17); z=U(-3,21); q=sph(x,37,z,U(.025,.06)*(2 if R.random()<.07 else 1),glow(R.choice(['#ffffff','#ffffff','#cfe4ff','#ffe9c0']),5),seg=12); q.visible_shadow=False
o=lathe([(3.6*sin(a*pi/28),-3.6*cos(a*pi/28)) for a in range(29)],[mat('#e8925a',.8,tex='paint',emit=0),mat('#f0b878',.8,tex='paint')],(3.9,30,7.7),(.35,-.42,0),seg=64)
for k,(c,z0) in enumerate((('#f3c98f',-2.2),('#d97a4a',-1.0),('#f6dcae',.2),('#cf6a48',1.4),('#efb27a',2.5))): r0=math.sqrt(3.63**2-z0**2); r1=math.sqrt(3.63**2-(z0+.62)**2); lathe([(r0,z0),((r0+r1)/2+.03,z0+.31),(r1,z0+.62)],mat(c,.8,tex='paint'),(3.9,30,7.7),(.35,-.42,0),seg=64)
for a,b,c in((4.5,5.2,'#f0d7a8'),(5.3,5.6,'#a97fc8'),(5.75,6.7,'#d9b0e8')): lathe([(a,0),(b,0),(b,.04),(a,.04)],mat(c,.7,emit=.25),(3.9,30,7.7),(.35,-.42,0),seg=96)
sph(-6.6,31,10.6,1.35,mat('#cfd3dc',.95,tex='rock')); [sph(-6.6+a,29.75,10.6+b,q,mat('#a3a8b5',.95),(1,.2,1)) for a,b,q in((-.4,.5,.3),(.4,-.1,.4),(-.3,-.6,.24),(.65,.65,.17))]
sph(-3.2,33,-8.0,12.2,mat('#2a78d0',.5,tex='paint',coat=.4)); [sph(-3.2+12.2*sin(a)*cos(.55),33-12.2*sin(.55),-8.0+12.0*cos(a)*cos(.55)+.2,q,mat(c,.9,tex='paint'),(1.5,.12,.6),(0,a,0)) for a,q,c in((-.55,1.8,'#5aa850'),(-.12,1.5,'#6db35a'),(.3,1.9,'#5aa850'),(.6,1.2,'#ffffff'),(-.32,1.0,'#ffffff'),(.12,1.1,'#ffffff'))]
for q in REC[n0:]: q.visible_diffuse=False
SN=bpy.data.lights.new('sp','SPOT'); SN.energy=60000; SN.spot_size=1.4; SN.color=hexc('#fff0d8')[:3]; so=bpy.data.objects.new('sp',SN); sc.collection.objects.link(so); so.location=(-20,12,24); setup.look(so,(1,31,5))
fr=[(-WX,WZ0+.9),(-WX+.9,WZ0),(WX-.9,WZ0),(WX,WZ0+.9),(WX,WZ1-.9),(WX-.9,WZ1),(-WX+.9,WZ1),(-WX,WZ1-.9)]
tube([(x,4.05,z) for x,z in fr],.32,WH,cyc=True,smooth=False); tube([(x*.965,3.86,(z-8.45)*.93+8.45) for x,z in fr],.07,glow(CY,2.5),cyc=True,smooth=False)
for a in(-1,1):
    for z,t in((WZ0-.05,1),(WZ1+.05,-1)): ext([(a*(WX+.15),z),(a*(WX-1.1),z),(a*(WX+.15),z+t*1.2)],.1,W2,y=4.3,bev=0)
for x in(-1.75,1.75): box(x,4.05,WZ0,.26,.3,WZ1-WZ0,WH,.08)
for x,z in fr: sph(x,3.76,z,.12,mat('#8a95aa',.3,.8))
# ---------- лаборатория вляво ----------
def rack(cx,w,zs,top,back,li):
    box(cx,4.05,0,w,.12,top,back,.02)
    for s in(-1,1): box(cx+s*w/2,3.1,0,.26,2.0,top+.15,WH,.1); box(cx+s*w/2,2.08,.3,.07,.05,top-.4,glow(li,2),.02)
    for z in zs: box(cx,3.1,z-.2,w,1.9,.2,WH,.06); box(cx,2.13,z-.14,w-.3,.05,.07,glow(li,2.4),.02)
    box(cx,3.1,top,w+.4,2.1,.28,WH,.1)
LX=-9.2; rack(LX,5.6,[.4,2.8,5.2,7.6],10.0,mat('#2b4a78',.6),CY)
def mcase(x,y,z,w,d,h,c,r=0):
    def f():
        box(0,0,0,w,d,h,mat(c,.4,coat=.4),.09); box(0,-d/2-.02,h*.42,w*.92,.05,.07,DK,.02); box(0,-d/2-.05,h*.62,w*.3,.06,.1,mat('#c3ccda',.3,.8),.03)
        for s in(-1,1):
            for q in(.0,h-.16): box(s*(w/2-.1),-d/2+.05,q,.24,.16,.16,DK,.04)
        box(w*.27,-d/2-.025,h*.12,w*.22,.03,h*.2,W2,.02)
    group(f,(x,y,z),(0,0,r))
def tank(x,y,z,c,s=1):   # газова бутилка
    lathe([(0,0),(.3,0),(.34,.06),(.34,1.0),(.22,1.22),(.09,1.28),(.09,1.4),(0,1.4)],mat(c,.3,coat=.8),(x,y,z),sc=(s,)*3); torus(x,y,z+.75*s,.345*s,.04*s,W2,rot=(0,0,0)); torus(x,y,z+1.42*s,.12*s,.035*s,mat('#8a95aa',.3,.9),rot=(0,0,0))
def tubep(x,y,z,s=1,c='#4fc050'):  # растение в стъклен цилиндър
    cyl(x,y,z,.36*s,.16*s,DK); cyl(x,y,z+.14*s,.3*s,.18*s,'#5a3a26'); cyl(x,y,z+.14*s,.34*s,1.15*s,gls('#e6fbff')); cyl(x,y,z+1.27*s,.36*s,.13*s,DK); cyl(x,y,z+1.24*s,.2*s,.04*s,glow('#f4ffe0',3))
    for i in range(6): a=i*2.1; tube([(x,y,z+.3*s),(x+.08*s*cos(a),y+.08*s*sin(a),z+.6*s),(x+.22*s*cos(a),y+.22*s*sin(a),z+(.6+.09*i)*s)],.04*s,c,taper=[1,1,.4]); sph(x+.2*s*cos(a),y+.2*s*sin(a),z+(.62+.09*i)*s,.09*s,c,(1,1,.5),seg=10)
def helmet(x,y,z,s=1,c='#ff8a2a',r=0):
    def f(): sph(0,0,.5,.5,WH,(1,.95,1)); sph(0,-.14,.52,.42,mat('#e0a030',.06,.9),(1,.9,.78)); torus(0,0,.12,.4,.09,mat(c,.4),rot=(0,0,0)); [disc(q*.5,.08,.5,.15,.12,mat(c,.4)).__setattr__('rotation_euler',(0,q*pi/2,0)) for q in(-1,1)]
    group(f,(x,y,z),(0,0,r),s)
def crys(x,y,z,c,s=1): [lathe([(0,0),(.12,0),(.15,.45),(0,.72)],mat(c,.05,emit=.7,coat=1),(x+a*s,y,z),(0,t,0),(s*q,s*q,s*q),seg=6) for a,t,q in((0,.05,1.2),(-.16,-.35,.8),(.17,.4,.85),(.06,-.1,.6))]
def gear(x,y,z,r_,c,t=0):
    p=[]; n=11
    for i in range(n):
        for d_,q in((0,.8),(.25,1),(.55,1),(.8,.8)): a=(i+d_)*2*pi/n; p.append((r_*q*cos(a),r_*q*sin(a)))
    group(lambda:ext(p,.12,mat(c,.35,.8),bev=.02,holes=[[(r_*.3*cos(a*pi/8),r_*.3*sin(a*pi/8)) for a in range(16)]]),(x,y,z),(t,0,U(-.5,.5)))
def batt(x,y,z,c,s=1): cyl(x,y,z,.2*s,.62*s,mat(c,.35,coat=.6)); cyl(x,y,z+.62*s,.2*s,.1*s,mat('#c3ccda',.3,.9)); cyl(x,y,z+.72*s,.08*s,.07*s,mat('#c3ccda',.3,.9)); ext([(-.07,.12),(.0,.12),(.08,.36),(.01,.33),(.03,.5),(-.08,.27),(.0,.29)],.02,YE,y=0,bev=.004,loc=(x,y-.2*s,z),sc=(s,s,s))
def rockm(x,y,z,r_,c='#9a94a6'):
    from mathutils import noise; bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=4,radius=1)
    for v in bm.verts: v.co*=1+.28*noise.noise(v.co*1.4+Vector((x*3,y,z)))-.12*max(0,noise.noise(v.co*3+Vector((y,x,0))))
    from lib import _mesh; o=_mesh(bm,mat(c,.95,tex='rock'),loc=(x,y,z+r_*.72)); o.scale=(r_,r_,r_*.85)
def tubes(x,y,z,c): box(x,y,z,.42,.2,.62,mat(c,.35,coat=.5),.09); box(x,y,z+.6,.36,.06,.1,W2,.02); box(x,y-.1,z+.2,.26,.03,.22,W2,.02)   # космическа храна
def wrench(x,y,z,r_=0,t=0): group(lambda:(box(0,0,.1,.13,.07,.8,mat('#a8b4c4',.25,1),.03),torus(0,0,.98,.13,.06,mat('#a8b4c4',.25,1),arc=.78,a0=pi/2+.7),torus(0,0,.04,.1,.05,mat('#a8b4c4',.25,1))),(x,y,z),(t,r_,0))
def radio(x,y,z,c): box(x,y,z,.9,.45,.6,mat(c,.4,coat=.4),.08); disc(x-.2,y-.22,z+.3,.18,.03,DK); [disc(x+.22,y-.22,z+.18+k*.2,.06,.04,glow([YE,CY][k],2)) for k in(0,1)]; tube([(x+.35,y,z+.6),(x+.55,y,z+1.15)],.018,mat('#c3ccda',.3,.9),smooth=False)
C6=['#ff8a2a','#2f9ad8','#e0485a','#3fb87a','#8a62d8','#f0c23a']
jar(-11.5,3.4,.4,'#58f0a0',1.15,1.2); mcase(-10.2,3.4,.4,1.3,1.0,.9,'#2f9ad8'); mcase(-10.1,3.4,1.32,1.0,.9,.6,'#f0c23a',.08); tank(-9.0,3.5,.4,'#e0485a'); tank(-8.3,3.5,.4,'#3fb87a'); batt(-7.7,3.2,.4,'#8a62d8',1.3); batt(-7.2,3.4,.4,'#ff8a2a',1.3)
tubep(-11.4,3.4,2.8,1.1); tubep(-10.5,3.5,2.8,1.1,'#8a62d8'); radio(-9.4,3.4,2.8,'#e0485a'); books(-8.7,3.3,2.8,1.1,1.4); jar(-7.1,3.4,2.8,'#ff6ad0',1.1,1.2)
helmet(-11.3,3.3,5.2,1.1); crys(-10.2,3.3,5.2,'#8a5aff',1.3); mcase(-9.1,3.4,5.2,1.1,.9,.8,'#3fb87a'); jar(-8.0,3.4,5.2,'#ffd23f',1.15,1.2); [tubes(-7.4+k*.45,3.2,5.2,c) for k,c in enumerate(('#e0485a','#2f9ad8'))]
books(-11.8,3.3,7.6,1.3,1.4); bottle(-10.2,3.4,7.6,'#2f9ad8',1.2,1); bottle(-9.6,3.4,7.6,'#e0485a',1.3,2); tubep(-8.6,3.4,7.6,1.15,'#e07ab0'); rockm(-7.4,3.3,7.6,.5)
# глобус на Марс и кутии отгоре
torus(-11.0,3.0,11.0,.75,.06,mat('#c3ccda',.3,.9)); sph(-11.0,3.0,11.0,.64,mat('#c9603a',.85,tex='rock')); cyl(-11.0,3.0,10.28,.35,.12,DK); mcase(-9.1,3.1,10.28,1.7,1.0,.85,'#ff8a2a',.06); radio(-7.4,3.0,10.28,'#2f9ad8')
# ---------- командно табло ----------
T=3.9; box(0,2.5,3.4,9.6,2.3,.5,WH,.15); box(0,1.28,3.5,9.3,.08,.3,DK,.03)
for i in range(30): sph(-4.35+i*.3,1.22,3.65,.055,glow([CY,PK,YE,GR][i%4],2.5),seg=10)
for x in(-4.5,4.5): box(x,2.5,0,.4,2.1,3.45,W2,.12)
def scr(x,z,w,h,k,r=0):
    def f():
        box(0,0,0,w,.18,h,DK,.07); box(0,-.1,.09,w-.18,.03,h-.18,mat('#0c2a4a',.2,emit=.5),.02)
        if k==0: tube([(-w*.4+i*w*.8/12,-.13,h*.5+h*.26*sin(i*1.3)*(.4+.6*(i%3)/2)) for i in range(13)],.025,glow(GR,4))
        if k==1: [box(-w*.34+i*w*.17,-.13,.18,w*.1,.02,h*(.2+.5*abs(sin(i*2.1))),glow([CY,PK,YE,GR,CY][i],2.5),0) for i in range(5)]
        if k==2: [torus(0,-.13,h/2,q,.018,glow(CY,3)) for q in(h*.14,h*.26,h*.37)]; sph(h*.26,-.14,h/2,.06,glow(YE,5)); sph(0,-.14,h/2,.08,glow('#ff8a5a',4))
        if k==3: [box(-w*.1,-.13,.2+i*.17,w*U(.3,.65),.02,.06,glow('#bfe8ff',2.5),0) for i in range(int(h/.2)-1)]
    group(f,(x,3.55,z),(-.12,0,r))
scr(-3.6,T+.05,1.7,1.25,0,.12); scr(-1.75,T+.05,1.5,1.15,3); scr(1.75,T+.05,1.5,1.15,1); scr(3.6,T+.05,1.7,1.25,2,-.12)
box(0,3.4,T,1.5,.6,.9,W2,.1); [disc(-.45+i*.3,3.1,T+.3+.32*j,.09,.05,glow([PK,CY,YE,GR][(i+j)%4],2.2)) for i in range(4) for j in range(2)]
for x,c in((-2.75,'#e0485a'),(-.75,'#f0c23a'),(1.0,'#2f9ad8'),(2.65,'#e0485a')): box(x,2.75,T-.02,.5,.3,.06,DK,.02); cyl(x,2.75,T,.045,.55,mat('#c3ccda',.3,.9),rot=(U(-.4,.1),U(-.3,.3),0)); sph(x,2.72,T+.6,.13,mat(c,.25,coat=1))
for i in range(26): x=-4.2+i*.335; cyl(x,3.0+.12*(i%2),T,.09,.07,mat(C6[i%6],.3,coat=.7),seg=16)
# под таблото
box(0,3.6,0,8.6,.1,3.4,mat('#2a3350',.7),.02); box(0,2.6,1.75,8.6,1.7,.12,WH,.04)
mcase(-3.4,2.9,0,1.5,1.1,1.1,'#8a62d8'); tank(-2.2,3.0,0,'#f0c23a',.95); mcase(-1.0,3.0,0,1.2,1.0,.8,'#e0485a'); [batt(.1+k*.45,3.0,0,c,1.35) for k,c in enumerate(('#2f9ad8','#3fb87a'))]; mcase(3.4,2.9,0,1.5,1.1,1.2,'#2f9ad8',-.05); tank(2.35,3.1,0,'#ff8a2a',.95); gear(1.5,3.0,.55,.5,'#c99a4a',.2)
[tubes(-3.9+k*.48,3.1,1.87,C6[k%6]) for k in range(4)]; rockm(-1.4,3.0,1.87,.42,'#b58a6a'); crys(-.3,3.0,1.87,'#37e0ff',1.2); radio(1.0,3.0,1.87,'#3fb87a'); books(2.0,3.0,1.87,1.0,1.1); jar(3.7,3.0,1.87,'#ff9a4a',1.0,1.2)
for k,c in enumerate(('#e0485a','#2f9ad8','#f0c23a')): tube([(-4.2+k*.2,1.5,3.4),(-4.8+k*.3,.9,1.6),(-4.4+k*.4,.6,.1),(-3.0+k*.5,.2,.08),(-3.6+k*.8,-1.0,.08)],.07,mat(c,.4,coat=.4))
# ---------- градина вдясно ----------
GX=9.35; rack(GX,5.2,[.4,3.4,6.4],9.35,mat('#4a3a78',.6),PK)
for z in(2.85,5.85,8.95): box(GX,2.9,z+.18,4.4,.6,.1,glow('#ff9af0',3),.04)
def bed(z,ks):
    box(GX,3.45,z,4.8,1.0,.5,W2,.12); box(GX,3.45,z+.35,4.5,.75,.2,mat('#4a2f22',.95,tex='cloth'),.05)
    for i,k in enumerate(ks):
        x=GX-2.0+i*4.0/(len(ks)-1); y=3.4; g=mat(['#3fae4a','#58c05a','#2f9450'][i%3],.5)
        if k=='s': [tube([(x,y,z+.5),(x+.12*cos(a),y+.1*sin(a),z+1.0),(x+.45*cos(a),y+.35*sin(a),z+1.05+.2*(a%2))],.1,g,taper=[.7,1,.15]) for a in[q*1.05 for q in range(7)]]
        if k=='f': tube([(x,y,z+.5),(x+.05,y,z+1.35)],.04,g); [sph(x+.05+.17*cos(b*1.257),y-.05,z+1.4+.17*sin(b*1.257),.12,mat(['#ff7ab8','#ffd23f','#8ad0ff'][i%3],.5),(1,.5,1),seg=10) for b in range(5)]; sph(x+.05,y-.13,z+1.4,.09,'#fff3b0'); sph(x+.2,y,z+.85,.15,g,(1.3,.4,.6))
        if k=='t': tube([(x,y,z+.5),(x-.05,y,z+1.6)],.035,g); [sph(x+a,y-.14,z+b,.13,mat('#ff5a3a',.2,coat=1)) for a,b in((-.15,.9),(.12,1.1),(-.1,1.35),(.13,1.5))]; [sph(x+a,y,z+b,.17,g,(1.2,.4,.6)) for a,b in((.2,.85),(-.22,1.15),(.18,1.35),(-.1,1.65))]
        if k=='c': sph(x,y,z+.72,.3,g,(1,1,1.0)); [sph(x+.24*cos(a),y+.24*sin(a),z+.75,.22,mat('#8ad060',.6),(.6,.6,1),seg=12) for a in[q*1.05 for q in range(6)]]
bed(.4,'cscsc'); bed(3.4,'tftft'); bed(6.4,'sfsfs')
tubep(7.6,3.0,9.63,1.15); mcase(9.2,3.1,9.63,1.6,1.0,.9,'#3fb87a',.05); pot(11.2,3.0,9.63,1.0,'#8a62d8',18,1.2,True)
# ---------- скафандър ----------
def suit():
    m=mat('#eef2f8',.7,tex='cloth'); o=mat('#ff8a2a',.6)
    for s in(-1,1): sph(s*.36,0,.95,.36,m,(.9,.95,2.0)); box(s*.38,-.1,0,.56,.85,.32,DK,.12); torus(s*.36,0,1.45,.33,.07,o,rot=(0,0,0)); tube([(s*.72,0,3.3),(s*1.12,-.08,2.7),(s*1.02,-.35,2.1)],.27,m,taper=[1.1,1,.9]); torus(s*1.07,-.2,2.45,.26,.06,o,rot=(.5,0,0)); sph(s*1.0,-.42,1.92,.25,o)
    sph(0,0,2.7,.82,m,(1,.72,1.12)); box(0,.6,2.0,1.35,.6,1.7,W2,.15); box(0,-.62,2.55,.72,.2,.52,W2,.06); [disc(-.2+k*.2,-.7,2.85,.06,.05,glow([PK,GR,YE][k],2.5)) for k in range(3)]; tube([(.3,-.7,2.65),(.75,-.75,2.9),(.7,.2,3.4)],.05,o)
    torus(0,0,3.45,.5,.1,o,rot=(0,0,0)); sph(0,0,4.0,.66,WH); sph(0,-.2,4.02,.54,mat('#e0a030',.05,.95),(1,.95,.82)); [cyl(q*.64,0,3.9,.14,.3,o) for q in(-1,1)]
group(suit,(5.95,1.5,0),(0,0,-.12),.98)
# ---------- звездна платформа ----------
for r_,c,z in((4.9,'#39435c',0),(4.6,'#55618a',.05),(4.35,'#232b55',.1)): lathe([(0,0),(r_,0),(r_-.05,.08),(0,.08)],mat(c,.45,.2),(.2,-3.2,z),sc=(1,.6,1),seg=96)
torus(.2,-3.2,.16,4.47,.05,glow(CY,3),rot=(0,0,0),sc=(1,.6,1))
for r_ in(1.3,2.3,3.4): torus(.2,-3.2,.18,r_,.02,glow('#7a8aff',1.6),rot=(0,0,0),sc=(1,.6,1))
for r_,a,q,c in((1.3,2.2,.2,'#d8a060'),(2.3,.6,.27,'#4a9ae8'),(2.3,3.9,.18,'#e0603a'),(3.4,2.9,.34,'#e8b070'),(3.4,5.4,.25,'#7ad0c0')): sph(.2+r_*cos(a),-3.2+r_*.6*sin(a),.18+q,q,mat(c,.5,tex='paint',coat=.4))
sph(.2,-3.2,.45,.5,glow('#ffc23a',2.0),(1,1,.62))
# ---------- луноход вляво отпред ----------
def rover():
    box(0,0,.75,3.9,1.7,.3,WH,.12); box(-.55,0,1.0,2.6,1.75,.12,DK,.03)
    for s in(-1,1): box(-.55,s*.83,1.05,2.6,.12,.62,OR,.05); box(-.55+s*1.27,0,1.05,.12,1.7,.62,OR,.05)
    for x in(-1.35,0,1.4):
        for y in(-1.0,1.0): disc(x,y+.2,.55,.55,.4,mat('#2b3040',.8)); disc(x,y+.21,.55,.3,.43,W2); [sph(x+.42*cos(a),y-.2,.55+.42*sin(a),.09,mat('#4a5168',.8),seg=8) for a in[q*pi/4 for q in range(8)]]
    box(1.35,0,1.05,.9,1.3,.55,W2,.12); cyl(1.35,.3,1.6,.05,1.1,mat('#c3ccda',.3,.9)); lathe([(0,0),(.25,.05),(.5,.2),(.62,.38),(.58,.38),(.0,.08)],WH,(1.35,.3,2.6),(.9,.35,0)); sph(1.35,.05,2.95,.07,glow('#ff5a5a',4))
    for s in(-1,1): sph(1.9,s*.45,1.0,.15,glow('#fff6d0',3))
    box(-.55,0,1.1,2.4,1.5,.35,mat('#8a7a9a',.95,tex='cloth'),.08)
    for i in range(12): rx=U(-1.6,.5); sph(rx,U(-.5,.5),1.42,U(.2,.32),mat(R.choice(['#9a94a6','#b58a6a','#7d8aa8']),.95,tex='rock'),(1.2,1,.7))
group(rover,(-7.8,-1.8,0),(0,0,.16),1.0)
# ---------- чиния с извънземно вдясно отпред ----------
def alien(c,s=1,eyes=1):
    m=mat(c,.4,coat=.6); sph(0,0,.4,.36,m,(1,.85,1.1)); sph(0,-.02,.98,.42,m,(1.12,.9,.92))
    for q in(-1,1): tube([(q*.18,0,1.28),(q*.28,0,1.62)],.03,m); sph(q*.28,0,1.68,.09,glow(YE,2)); tube([(q*.32,-.05,.55),(q*.55,-.22,.45),(q*.5,-.35,.62)],.07,m); sph(q*.18,-.2,.06,.15,m,(1,1.3,.6))
    for q in([0] if eyes==1 else [-.18,.18] if eyes==2 else [-.24,0,.24]): sph(q,-.34,1.04+(.08 if q==0 and eyes==3 else 0),.2 if eyes==1 else .13,W:='#fbf7ee'); sph(q,-.47 if eyes==1 else -.43,1.04+(.08 if q==0 and eyes==3 else 0),.1 if eyes==1 else .07,'#1a1a2a')
    tube([(-.13,-.37,.8),(0,-.4,.74),(.13,-.37,.8)],.02,'#1a1a2a')
def saucer():
    lathe([(0,.35),(.8,.35),(2.2,.85),(2.25,.97),(1.2,1.4),(0,1.45)],mat('#9ba8c4',.25,.8),seg=64); torus(0,0,.92,2.22,.09,mat('#8a62d8',.3,coat=.8),rot=(0,0,0)); [sph(1.75*cos(a),1.75*sin(a),1.2,.13,glow([PK,CY,YE,GR][i%4],3)) for i,a in enumerate([q*pi/8 for q in range(16)])]
    group(lambda:alien('#6fd84a',.95,3),(0,0,1.35),(0,0,.1),.95); lathe([(1.1*sin(a*pi/24),1.4*cos(a*pi/24)) for a in range(13)],gls('#e8fbff'),(0,0,1.42)); torus(0,0,1.44,1.12,.08,mat('#c3ccda',.3,.9),rot=(0,0,0))
    for a in(.9,3.0,5.1): tube([(.9*cos(a),.9*sin(a),.5),(1.3*cos(a),1.3*sin(a),0)],.07,mat('#c3ccda',.3,.9),smooth=False); sph(1.3*cos(a),1.3*sin(a),.05,.17,DK,(1,1,.5))
group(saucer,(8.4,-2.3,0),(0,-.05,0),1.02)
group(lambda:alien('#ff8ac0',1,1),(-4.7,-.9,0),(0,0,.3),1.15); group(lambda:alien('#5ab8f0',1,2),(3.7,-.3,.0),(0,0,-.2),1.05)
# ---------- места за предмети: x, y, горна граница z (пада върху първата повърхност), мащаб, завъртане ----------
S=[(-10.9,2.5,2.4,1.0,.1),(11.7,-.8,1.5,1.05,-.1),(-7.35,2.45,2.4,1.0,0),(-10.95,2.45,4.9,1.0,.1),(-9.75,2.5,4.9,1.0,-.1),(-7.75,2.45,4.9,1.0,.1),(-10.6,2.45,7.3,1.0,0),(-9.6,2.45,7.3,1.0,.1),(-8.4,2.45,7.3,1.0,-.1),(-11.2,2.45,9.8,1.0,.1),(-9.1,2.45,9.8,1.0,0),(-8.0,2.45,9.8,1.0,.1),(-10.15,2.4,12,.95,.1),(-8.2,2.4,12,.95,-.1),
 (-3.9,1.75,5.5,1.0,.1),(-2.2,1.8,5.5,1.0,-.1),(-.9,1.75,5.5,1.0,.1),(.35,1.8,5.5,1.0,0),(1.6,1.75,5.5,1.0,-.1),(3.4,1.75,5.5,1.0,.1),
 (-2.6,1.9,1.6,1.0,.1),(-.35,1.9,1.6,1.0,-.1),(1.0,1.9,1.6,1.0,0),(2.7,1.9,1.6,1.0,.1),(-3.0,2.0,3.3,.95,0),(-.8,2.0,3.3,.95,.1),(.55,2.0,3.3,.95,0),(2.9,2.0,3.3,.95,-.1),
 (7.6,2.45,5.6,1.0,.1),(8.9,2.4,5.6,1.0,0),(10.3,2.45,5.6,1.0,-.1),(7.5,2.45,8.6,1.0,0),(9.3,2.4,8.6,1.0,.1),(10.8,2.45,8.6,1.0,-.1),(8.35,2.45,11.5,.95,.1),(10.2,2.4,11.5,.95,0),(11.0,2.3,2.6,1.0,-.1),
 (-8.9,-2.0,4,1.1,.1),(-7.7,-2.05,4,1.1,-.1),(-6.5,-1.2,3.2,.0,0),(-10.6,-3.6,1.5,1.05,.1),(-9.0,-5.2,1.5,1.1,-.1),(-6.7,-4.7,1.5,1.1,.1),(-4.9,-3.1,1.5,1.05,-.1),(-4.4,-5.8,1.5,1.1,.1),(-2.3,-1.0,1.5,1.05,.1),(-1.4,-4.5,1.5,1.1,0),(.9,-1.6,1.5,1.05,-.1),(1.1,-5.9,1.5,1.1,.1),(2.5,-4.1,1.5,1.05,0),(5.4,-1.0,1.5,1.05,.1),(4.7,-4.8,1.5,1.1,-.1),(6.8,-5.3,1.5,1.1,.1),(9.4,-5.2,1.5,1.1,-.1),(11.3,-3.4,1.5,1.05,.1)]
S=[s for s in S if s[3]]
# ---------- още дреболии по пода ----------
PT=[]
def free(x,y,d=.85):
    ok=all((x-a)**2+(y-b)**2>.75**2 for a,b,z,*_ in S if b<1.0) and all((x-a)**2+(y-b)**2>d**2 for a,b in PT) and not(-10.4<x<-5.2 and -3.4<y<0) and not(5.6<x<11.2 and -4.6<y<.4) and not((x-.2)**2+((y+3.2)/.6)**2<1) and not(-5.6<x<-3.9 and -1.8<y<0) and not(3<x<4.5 and -1.2<y<.6)
    return ok and not any(abs(x-a)<.5 and 0<b-y<1.1 for a,b,z,*_ in S if b<1.0)
def hose(x,y): [torus(x,y,.1+k*.11,.36-.03*k,.06,mat(['#ff8a2a','#2f9ad8'][k%2],.4,coat=.4),rot=(0,0,0)) for k in range(3)]
def cube(x,y): box(x,y,.02,.46,.46,.46,mat(R.choice(C6),.35,coat=.5),.07,rot=(0,0,U(0,1.5)))
def bolts(x,y):
    for _ in range(4): a,b=x+U(-.3,.3),y+U(-.25,.25); cyl(a,b,.02,.1,.1,mat('#b8c2d0',.3,1),seg=6); cyl(a,b,.1,.05,.14,mat('#a0aabb',.3,1),seg=12)
def spring(x,y): tube([(x+.2*cos(i*.7),y+.2*sin(i*.7),.05+i*.016) for i in range(46)],.03,mat('#c3ccda',.25,1),smooth=False)
kinds=[lambda x,y:rockm(x,y,0,U(.28,.4),R.choice(['#9a94a6','#b58a6a','#7d8aa8'])),lambda x,y:batt(x,y,.02,R.choice(C6),1.1),cube,lambda x,y:gear(x,y,.12,.42,R.choice(['#c99a4a','#a0aabb','#b87a5a']),-pi/2+.25),lambda x,y:crys(x,y,.02,R.choice([CY,PK,'#8a5aff',GR]),1.0),hose,lambda x,y:tubes(x,y,.02,R.choice(C6)),bolts,lambda x,y:tin(x,y,.02,R.choice(C6),.95),lambda x,y:mcase(x,y,0,.95,.7,.6,R.choice(C6),U(-.4,.4)),spring,lambda x,y:tank(x,y,0,R.choice(C6),.7),lambda x,y:wrench(x,y-.4,.1,U(-.6,.6),-pi/2+.3),lambda x,y:yarn(x,y,0,.3,R.choice(C6)),lambda x,y:bottle(x,y,.02,R.choice(C6),1.15,R.choice([0,1,2])),lambda x,y:block(x,y,.02,R.choice(C6),U(0,1.5))]
k=0
for _ in range(1200):
    x=U(-13,13); y=U(-6.9,.9)
    if len(PT)<70 and free(x,y): PT.append((x,y)); kinds[k%len(kinds)](x,y); k+=1
for i in range(60): x=U(-12,12); y=U(-7.6,.4); sph(x,y,.1,U(.06,.11),mat(R.choice([CY,PK,YE,GR,'#8a62d8']),.05,coat=1),seg=14)
# ---------- безтегловност: летящи дреболии ----------
F=[(-5.2,.4,9.7),(-2.9,.2,10.4),(-.9,.3,6.9),(2.7,.2,6.7),(5.0,.3,10.3)]     # тук летят предмети
def fl(f,x,y,z,s=1): group(f,(x,y,z),(U(-.6,.6),U(-1,1),U(-.6,.6)),s)
fl(lambda:tubes(0,0,-.3,'#e0485a'),-1.9,.5,8.9); fl(lambda:tubes(0,0,-.3,'#3fb87a'),4.2,.5,8.4); fl(lambda:batt(0,0,-.35,'#f0c23a',1.0),1.0,.4,10.5); fl(lambda:wrench(0,0,-.5),-3.7,.5,7.6); fl(lambda:block(0,0,-.2,'#2f9ad8'),3.4,.4,10.9); fl(lambda:tin(0,0,-.3,'#8a62d8',.9),-6.3,.3,6.9); fl(lambda:gear(0,0,0,.4,'#c99a4a'),6.2,.2,8.5); fl(lambda:bottle(0,0,-.5,'#e0485a',1.0,0),.6,.5,8.2); fl(lambda:cube(0,0),-4.3,.4,11.3); fl(lambda:yarn(0,0,-.3,.28,'#ff8a2a'),6.5,.3,11.2)
for i in range(34): x=U(-6.5,6.8); z=U(6.2,11.6); sph(x,U(.2,1.2),z,U(.05,.17),gls('#c8f2ff'),(1,1,U(.8,1.15)),seg=16)
# ---------- поставяне ----------
bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); Q=[]
for x,y,z,s,r in S:
    h=sc.ray_cast(dg,Vector((x,y,z)),Vector((0,0,-1))); Q.append((x,y,h[1].z-.01,s,r,-.12 if y<-2.4 and h[1].z<.6 else 0))
finish.place(Q,[(x,y-.4,z-.5,1.0) for x,y,z in F],90+LAY*9,None)
# ---------- светлина ----------
setup.world('#5a6aa0',.35)
setup.area((-8,-16,15),(0,1,4),1500,8,'#fff4e4'); setup.area((11,-15,12),(3,0,3),650,7,'#d8e4ff'); setup.area((0,-2,13.5),(0,-2.5,0),520,9,'#eaf4ff')
for x,z,c,p in((GX,2.4,'#ff8af0',45),(GX,5.4,'#ff8af0',45),(GX,8.4,'#ff8af0',45),(LX,4.6,'#7ae8ff',35),(LX,9.2,'#7ae8ff',35),(0,1.2,'#7ae8ff',25)): setup.point((x,1.7,z),p,c,.6)
setup.point((8.4,-3.2,3.0),30,'#eaffd8',.3)
finish.render(sc,OUT,IDS)
