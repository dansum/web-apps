"""Ферма."""
import sys; sys.path.insert(0,__file__.rsplit("/",1)[0] or ".")
from fotolib import *; import fotolib as F
from mathutils import noise
sc=start('belfast_farmhouse',200,.8,(0,-41,17),(0,-1.2,6.4),53,ev=.7,fs=8,focus=(0,-3,3)); F.sc=sc
hy0=random.Random(12); hf=lambda x,y:.35*noise.noise(Vector((x*.08,y*.08,3)))+.1*noise.noise(Vector((x*.35,y*.35,1)))
plane(-90,90,-36,140,0,T('grass_path_3',26,val=.7,tint='#b8a888',rough=1),n=120,hf=hf)
plane(-160,160,9.5,260,.3,T('leafy_grass',22,val=.55,tint='#a8c070',rough=1),n=60,hf=lambda x,y:max(0,y-10)*.035+1.6*noise.noise(Vector((x*.02,y*.02,1))))
PL=T('weathered_plank_siding',12,tint='#c0564a',val=1.7); PLK=T('weathered_brown_planks',12,val=1.6); WH=T('white_planks_clean',10,val=1.0); OLD=T('worn_planks',10,val=1.2); IR=C('#3a3a3c',.5,.8)
# плевня
plane(-1,30,0,26,0,PL,wall=9.0); box(-1,9.2,0,.8,.8,26,WH); 
[box(x,8.8,0,.7,.45,14.6,WH) for x in(3.8,14.2)]; box(9,8.8,14.4,11.1,.45,.7,WH)
for x0,g in((6.6,1),(11.4,-1)):
    box(x0,8.85,.3,4.7,.25,13.9,PLK); [box(x0,8.7,z,4.7,.2,.6,WH) for z in(.5,7,13.5)]; [box(x0,8.68,(z+z+6.5)/2+.0,7.2,.16,.5,WH,rot=(0,g*k*.92,0)) for z,k in((.6,1),(7.1,-1))]; box(x0+g*1.9,8.55,6.2,.25,.3,1.6,IR)
# ограда
for i in range(9): x=-31+i*3.7; box(x,8.4,-.3,.55,.4,5.2,OLD,.08)
for z in(1.4,3.3): box(-16.2,8.1,z,30,.22,.75,OLD,.06)
for i in range(40): put('d_elha2',-104+i*3.4+hy0.uniform(-2,2),hy0.uniform(80,130),2,hy0.uniform(20,34),(0,0,i*47))
# бали сено
HAY=T('thatch_roof_angled',7,val=1.5,sat=1.1); hy=random.Random(2)
def bale(x,y,z,r=0): 
    box(x,y,z,6.2,3.6,3.2,HAY,.35,rot=(0,0,rad(r))); [box(x+s*1.5*cos(rad(r)),y+s*1.5*sin(rad(r)),z-.02,.09,3.66,3.25,C('#6a5638',.9),.01,rot=(0,0,rad(r)),along=1) for s in(-1,1)]
bale(-3.6,4.6,0,4); bale(-10,4.4,0,-5); bale(-6.8,4.8,3.15,2); bale(20.6,7,0,-8)
bm=bmesh.new()
for i in range(5200):
    if i%2: x,y,z=hy.gauss(-6,8),hy.gauss(1,4),.1
    else: x,y,z=hy.uniform(-22,22),hy.uniform(-17,8),.07
    z+=hf(x,y); t=hy.uniform(0,pi); L=hy.uniform(.3,.9); d=Vector((cos(t)*L/2,sin(t)*L/2,hy.uniform(-.06,.1))); s=Vector((-sin(t),cos(t),0))*.025; c=Vector((x,y,z)); bm.faces.new([bm.verts.new(v) for v in(c-d-s,c+d-s,c+d+s,c-d+s)])
bm.loops.layers.uv.new('UV0'); add(bm,C('#d9b45c',.85))
# трева
gb=bmesh.new()
for i in range(90000):
    x,y=hy.uniform(-34,34),hy.uniform(-17,30) if i%3 else hy.uniform(6,14)
    if abs(x)<17 and -14<y<5 and hy.random()<.72: continue
    if x>-1 and y>8.5: continue
    h=hy.uniform(.35,1.1); t=hy.uniform(0,6.3); s=Vector((cos(t),sin(t),0))*.045; p=Vector((x,y,hf(x,y)-.03)); gb.faces.new([gb.verts.new(v) for v in(p-s,p+s,p+Vector((hy.gauss(0,.2),hy.gauss(0,.2),h)))])
gb.loops.layers.uv.new('UV0'); add(gb,C('#5f7d2c',.8))
# сандъци със зеленчуци, рафт на плевнята
def crate(x,y,z,w=5,d=3,h=1.8):
    for i in range(3): [box(x,y+s*d/2,z+i*h/3,w,.16,h/3-.08,OLD,.03) for s in(-1,1)]; [box(x+s*w/2,y,z+i*h/3,.16,d,h/3-.08,OLD,.03) for s in(-1,1)]
    box(x,y,z+h-.5,w-.1,d-.1,.12,HAY,.02)
box(5.4,4.6,0,7,3,3.4,T('rough_wood',8,val=1.3),.1)
bpy.context.view_layer.update()
def big(k,x,y,r=0,s=None): put(k,x,y,hf(x,y)-.06,s,(0,0,r),track=True)
big('traktor',13.2 if LAY else -17.4,5.6 if LAY else 5.2,-15 if LAY else 20,14); big('krava' if not LAY else 'magare',14.2 if not LAY else -13.4,2.6 if not LAY else -1.8,25 if not LAY else -15,10.4)
big('karutsa',-13.6 if not LAY else -17.6,-1.8 if not LAY else 4.8,0,10); big('kolibka',18.2 if not LAY else 17.8,-6,-20,6.6); big('plashilo',-11.6 if not LAY else -23,8.9 if not LAY else 9,0,11)
put('kolkar',2.0,8.6,0,7,(-8,0,0),track=True); put('vila',-.4,8.7,0,12,(-6,6,0),track=True)
POOL='kokoshka petel gaska patitsa ratchkol gyum slanchogled sedlo chuval zele krastavitsa brokoli karfiol kosher sarp markuch pompa yaitsa ovtsa slanch2 varel kofa tikva tsarevitsa domat chushka morkov kartof luk leika shapka katerichka zaek kuche kosh podkova krusha yabalka fener buhal dinya obuvka gnezdo'.split()
S=[(-6.8,4.4,9.5,4.6,5),(-11.6,3.8,6,2.4,3),(-2,3.8,6,2.4,3.4),(20.6,7,6,4.4,4)]+row(2,8.8,3,4.4,7.6,3.6)
H=[(x,8.75,z,h,w) for x,z,h,w in((16.4,12.4,4,3.2),(20.4,12.4,4,3.2),(1.7,16.6,4,3))]
av=[(13.2,5.6,6) if LAY else (-17.4,5.2,6),(-13.4,-1.8,4.4) if LAY else (14.2,2.6,5),(-17.6,4.8,5) if LAY else (-13.6,-1.8,5),(18,-6,3.8)]
S+=grid([(.6,-9,12,6,3.6,7),(-2.8,-7.6,12,6,3.6,4.8),(-6.2,-14,13,8,3.1,3.6),(-9.4,-14,14,9,2.8,3),(-12.4,-12.6,12.6,9,2.5,2.4),(-15,-10,10,7,2.3,2)],3.2,av)
place(POOL,S,H,('sarp','podkova','markuch'),7)
sun(50,38,4.4,1,'#fff0d0'); area((-14,-30,18),(0,0,3),1200,14,'#d8e6ff')
render()
