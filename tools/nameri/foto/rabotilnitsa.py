"""Работилница."""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0] or '.')
from fotolib import *; import fotolib as F
sc=start('workshop',60,.7,(0,-39,19),(0,-1,9.2),55,ev=.2,fs=10,focus=(0,-2,7)); F.sc=sc
BRK=T('red_brick_03',16,val=1.15); WD=T('wood_planks',14,val=1.15); OLD=T('weathered_brown_planks',12,val=1.4); IR=C('#2b2d30',.5,.8); GR=T('green_metal_rust',12,metal=.3,val=1.5); PLY=T('plywood',16,val=1.15)
plane(-32,32,-34,6,0,T('garage_floor',22,val=1.05)); plane(-32,32,0,32,0,BRK,wall=5)
# табло за инструменти с дупки
box(-1.2,4.6,11.4,22,.35,10.6,PLY,.06); hol=C('#1a120a',1)
bm=bmesh.new(); 
for i in range(27):
    for j in range(13):
        q=bmesh.ops.create_circle(bm,cap_ends=True,radius=.07,segments=8); [setattr(v,'co',Vector((-11.6+i*.8+v.co.x,4.41,11.9+j*.8+v.co.y))) for v in q['verts']]
bm.loops.layers.uv.new('UV0'); add(bm,hol)
box(-1.2,4.4,21.9,22.5,.6,.4,WD); box(-1.2,4.4,11.1,22.5,.6,.35,WD)
# тезгях
box(-1.2,1.8,7.6,24.5,5.6,.7,WD,.12); [box(-1.2+a*11.4,1.8+b*2.1,0,1,1,7.6,OLD,.08) for a in(-1,1) for b in(-1,1)]; box(-1.2,2,2.2,23.6,4.6,.4,OLD,.08); box(-1.2,-.9,6.5,23,.35,1.1,WD)
# стелаж вдясно
for x in(11.9,19.4): [box(x,y,0,.35,.35,21,GR,.04) for y in(1.6,4.4)]
for z in(.8,5.2,9.6,14,18.4): box(15.65,3,z,7.9,3.1,.28,GR,.04)
# прозорче и лампи
for x in(-18.6,-16.2,-13.8): box(x,4.8,12.6,.3,.5,8,OLD)
for z in(12.4,16.5,20.4): box(-16.2,4.8,z,5.1,.44,.32,OLD)
view(-18.5,-13.9,12.7,20.5,4.85,'monks_forest',.62,.42,2.6); box(-16.2,4.3,12.1,5.8,1.4,.3,OLD)
for x in(-7,5): lathe([(.15,1.3),(.5,1.2),(1.7,.1),(1.75,0),(1.62,.06),(.4,1.05)],C('#3f6b5a',.35,.4,coat=.4),x,-1,22.6); cyl(x,-1,23.8,.05,8,IR); lathe([(0,0),(.3,.1),(.42,.45),(.2,.85),(0,.9)],C('#ffdfa8',.4,emit=16),x,-1,22.6); point((x,-1,22.2),330,'#ffd296')
def can(x,y,z,c,s=1): lathe([(0,0),(.7,0),(.7,.08),(.68,.1),(.68,1.5),(.7,1.52),(.7,1.6),(0,1.6)],C(c,.3,coat=.4),x,y,z,s); lathe([(0,1.6),(.62,1.6),(.62,1.64),(0,1.64)],C('#c9cccf',.25,1),x,y,z,s)
def jar(x,y,z,c,s=1):
    lathe([(0,.05),(.5,.05),(.55,.1),(.55,.95),(0,.95)],C(c,.5,.6),x,y,z,s); o=lathe([(0,0),(.6,0),(.66,.1),(.66,1.35),(.5,1.5),(.5,1.62)],C('#eaf4f4',.03,trans=1),x,y,z,s); o['glass']=1; cyl(x,y,z+1.6*s,.56*s,.22*s,C('#a8862f',.35,.8))
for i,(x,c) in enumerate(((-12.2,'#8c8f94'),(-10.8,'#b08a3a'),(6.9,'#77706a'),(8.3,'#94989c'),(9.6,'#a5672f'))): jar(x,4,8.3,c,1.1)
for x,z,c in((12.9,14.28,'#b8473a'),(18.4,14.28,'#3f6fa0'),(18.3,5.48,'#d9d2c0'),(12.8,18.68,'#4f7d4a'),(18.5,18.68,'#d79a34'),(12.9,1.08,'#6b6e73')): can(x,3.9,z,c,1.15)
POOL='chuk trion kleshti otvertka klyuch2 bormashina bradva kofa metla stalba rakavitsi kaska fenerche radio klyuch katinar tikso roletka sandache menge tuba gumi fener lopata obuvka ochila2 ventilator telefon fotoaparat zabno shtaiga leika pozharogasitel stolche nakovalnya rende bolt podkova zvanets budilnik kufar pishe nozhitsa magnifier kanche'.split()
RT=dict(klyuch2=(0,90,0),trion=(0,70,0),otvertka=(0,90,0),rakavitsi=(80,0,0),tikso=(80,0,0),nozhitsa=(70,0,0),magnifier=(0,-90,0),pero=(0,0,0))
H=[]
for x,z,h,w in((-11,21.4,3.6,2.6),(-8.4,21.4,3.6,2.6),(-5.8,21.4,3.6,2.6),(-3.2,21.4,5.6,3),(0,21.4,5.6,3.6),(3.2,21.4,5.6,3),(6,21.4,3.6,2.6),(8.6,21.4,3.6,2.6),(-11,16.8,3.2,2.4),(-8.3,16.8,3.2,2.6),(-5.6,16.8,3.2,2.6),(5.8,16.8,3.2,2.6),(8.5,16.8,3.2,2.6)): H.append((x,4.35,z,h,w)); cyl(x,4.4,z-.15,.07,.6,IR,rot=(pi/2,0,0),bev=.01)
# едри неща с точно място
def big(k,x,y,r=(0,0,0),z=0,s=None): put(k,x,y,z,s,r,track=True)
big('stalba',-18.6,1.8,(-6,0,14))
(put('lopata',10.4,3.6,0,None,(-7,0,8),track=True),put('metla',-20.6 if LAY else 20.9,1.6,0,None,(-9,0,0),track=True))
for k in('stalba','lopata','metla'): POOL.remove(k)
S=[]
for x,w,h in((-11.4,2.6,3),(-8.6,3.1,3.6),(-5.4,3.2,3.6),(-2.2,3.2,3.6),(1.0,3.2,3.6),(4.2,3.2,3.6),(7.2,2.8,3),(9.7,2.2,3)): S.append((x,1.7,11.2,w,h))
for x in(-10.4,-7.2,-4,-.9,2.4,5.6,8.6): S.append((x,.2,10.4,2.0,1.7))
for x,w in((-9.6,4),(-5,4.2),(-.6,4),(4,4.2),(8.4,4)): S.append((x,1.6,6.4,w,3.6))
for z in(1.08,5.48,9.88,14.28,18.68):
    for x in(14.1,17.1): S.append((x,2.4,z+4,2.9,3.9))
S+=[(-13.8,-3,7,5,5.6),(-15.8,-8,7,3.4,3.4),(-12.4,-6.6,7,3,3)]
FLR=[(-8.6,-4.6,4,4),(-3.2,-3.6,5.6,5),(1.6,-4.4,4.4,4.6),(6,-3.6,6.6,6.4),(11.4,-4.2,4.6,5),(15.6,-4.6,5,6),(-10.6,-10,3.6,3.4),(-6.2,-9.4,3.4,3.2),(-1.9,-9.2,3.2,3),(2.4,-9.4,3.2,3),(6.7,-9.6,3.4,3),(11,-10.2,3.2,3),(-7.8,-13.8,2.6,2),(-3.6,-13.6,2.4,1.9),(.6,-13.8,2.4,1.9),(4.8,-14,2.4,1.9)]
S+=[(x,y,7,w,h) for x,y,w,h in FLR]
fall('d_zhelyazo',18.6,-1.2,6); fall('d_saks',-15.6,4,14); fall('d_saks',-17.4,4,14,1.9); fall('d_sprei',10.9,3.9,10); fall('d_sprei',-12.6,2.6,10,1.7); fall('d_kutiya',10,2.4,4,2.8)
mess(['d_saks','d_kutiya'],-10,14,-13,-6,5,3,S)
kc=random.Random(4); ch=T('oak_veneer_01',5)
for i in range(130):
    x,y=kc.uniform(-15,16),kc.uniform(-17,-1)
    if i%3==0: cyl(x,y,.08,.06,kc.uniform(.5,.9),C('#9a9da2',.3,1),rot=(pi/2,0,kc.uniform(0,6)),bev=.005)
    elif i%3==1: box(x,y,0,kc.uniform(.3,1.1),kc.uniform(.1,.3),.06,ch,.01,rot=(0,0,kc.uniform(0,6)))
    else: cyl(x,y,.01,.13,.1,C('#b0893f',.35,1),bev=.02)
for x,y,z,s in((13,3.4,9.88,1.5),(18.4,3.6,9.88,1.3)): box(x,y,z,1.5*s,1.5,1.1*s,T('rough_wood',6,val=1.3),.05); 
for i,(x,c) in enumerate(((-3.6,'#9aa0a4'),(-.2,'#7d6b4a'),(3.2,'#a0522d'),(5.2,'#8c8f94'))): jar(x,4.1,8.3,c,.85)
books(15.2,16.9,3.9,18.68,2.2,4); fall('d_drel',21.2 if 0 else -13.9,3.4,9,6.5,(0,0,20))
for i in range(3): box(-12.6+i*.35,3.9,2.6,.25,1.1,4.2,OLD,.03,rot=(0,.08,0))
place(POOL,S,H,('chuk','trion','kleshti','otvertka','klyuch2','bradva','rakavitsi','klyuch','nozhitsa','magnifier','podkova','tikso','ochila2'),3,RT)
area((-18,-22,24),(0,-1,6),3600,10,'#ffe8c8'); area((18,-26,20),(2,0,8),1700,12,'#d4e2ff')
render()
