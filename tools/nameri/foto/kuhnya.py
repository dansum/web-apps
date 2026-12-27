"""Кухня. FOTO=<папка с моделите> python kuhnya.py <подредба> <изход.png> <ширина> <проби> [ids]"""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0] or '.')
from fotolib import *; import fotolib as F
sc=start('lythwood_room',150,.55,(0,-38,17.5),(0,0,10.3),53,ev=.15,fs=9,focus=(0,-1,8)); F.sc=sc
WALL=T('long_white_tiles',11,rough=.18,coat=.4); PL=T('beige_wall_001',12,tint='#cfd8cc',val=1.35); WD=T('oak_veneer_01',9,coat=.15); CAB=T('painted_plaster_wall',14,tint='#6f8f86',bump=.25,rough=.42); TOP=T('wood_table_worn',14,coat=.3,val=1.5); FL=T('interior_tiles',14,rough=.3); BR=C('#b08a4a',.25,1); ST=C('#c8ccd0',.25,1)
plane(-30,30,-30,6,0,FL); plane(-30,30,0,13.2,0,CAB,wall=5); plane(-30,30,8.6,17.6,0,WALL,wall=4.95); plane(-30,30,17.6,30,0,PL,wall=4.96)
# прозорец
WX=0; box(0,4.7,12.9,8.6,.9,.4,C('#f2efe8',.35)); 
for x in(-4,0,4): box(x,4.7,13.2,.35,.5,8.2,C('#f2efe8',.35))
for z in(13.2,17.2,21.1): box(0,4.7,z,8.3,.44,.35,C('#f2efe8',.35))
view(-3.9,3.9,13.3,21.2,4.75,'monks_forest',.33,.44,2.4)
gl=T('gingham_check',5,tint='#ffffff'); cloth(-5.6,-3.1,13.6,22,4.05,gl,.22,5); cloth(3.1,5.6,13.6,22,4.05,gl,.22,5,1); cyl(-6.2,4.05,22,.12,12.4,BR,rot=(0,pi/2,0))
# плот и шкафове
box(0,2.2,8,40,5.6,.55,TOP,.1); 
for i in range(-3,4):
    x=i*5.6; box(x,2.4,.6,5.5,4.6,7.35,CAB,.05)
    if i in(-1,1): 
        for z in(.9,3.2,5.6): box(x,0,z,5.1,.3,2.1 if z<5 else 2.0,CAB,.08); [cyl(x-.7,-.28,z+1.05,.08,1.4,BR,rot=(0,pi/2,0))]
    elif i==0: pass
    else:
        for s in(-1,1): box(x+s*1.32,0,.9,2.5,.3,6.7,CAB,.08); box(x+s*1.32,-.16,1.4,1.8,.08,5.6,CAB,.05); cyl(x+s*.32,-.32,4,.08,1.2,BR)
# печка в средата
box(0,.1,.6,5.4,.5,7.3,C('#23262a',.28,coat=.6),.1); box(0,-.2,1.6,4.5,.1,3.9,C('#0b0c0e',.08,coat=1),.06); cyl(-2,-.55,6,.12,4,ST,rot=(0,pi/2,0)); [cyl(-1.8+k*.9,-.18,7.1,.26,.25,ST,rot=(pi/2,0,0)) for k in range(5)]
box(0,2.2,8.5,5.2,4.6,.14,C('#15171a',.12,coat=1),.05)
# рафтове
for s in(-1,1):
    for z in(14.0,18.6): box(s*11.3,3.6,z,11,2.6,.36,WD,.06); [box(s*11.3+a*4.6,4.4,z-1.1,.3,.9,1.1,C('#2a2a2c',.5,.6)) for a in(-1,1)]
# релса с куки между рафтовете и плота
for s in(-1,1): cyl(s*11.3-5.2,4.35,13.1,.09,10.4,BR,rot=(0,pi/2,0))
# маса отпред
box(0,-9.5,5.2,25,8.2,.6,T('wood_planks',16,coat=.25,val=1.25),.12); [box(a*11.4,b*3.3-9.5,0,.9,.9,5.2,T('wood_planks',16,val=1.2)) for a in(-1,1) for b in(-1,1)]
bpy.context.view_layer.update()
rn=T('fabric_pattern_05',6,rough=.9); box(-1,-9.4,5.79,9,8.3,.05,rn,.02)
# декор: саксии, книги, купи
for x,z,k,s in((-15.8,18.96,'saksiya',2.4),): put(k,x,3.6,z,s)
def bowl(x,y,z,c,s=1,h=.8): return lathe([(0,.05),(.45,0),(.5,.06),(.95,h),(1.0,h+.02),(.92,h),(.45,.14),(0,.12)],C(c,.15,coat=.6),x,y,z,s)
def jarj(x,y,z,c,s=1): lathe([(0,0),(.55,0),(.6,.1),(.6,1.3),(.45,1.5),(.45,1.65),(0,1.65)],C(c,.35),x,y,z,s); cyl(x,y,z+1.62*s,.5*s,.22*s,C('#8d6b40',.6))
for i,(c,x) in enumerate((('#d9d2c0',-7.6),('#c9a26a',-6.6),('#7a4a2a',8.0),('#b8c4a0',15.6))): jarj(x,4.2,14.36,c,1.05)
for x,z in((7.4,18.96),(-6.8,18.96)): 
    for j in range(4): lathe([(0,.05),(.7,0),(1.2,.18),(1.22,.22),(.7,.08),(0,.1)],C('#f0ece2',.2,coat=.5),x,3.7,z+j*.13,1)
POOL='hlyab kroasan yabalka banan limon portokal avokado chesan luk morkov domat chushka kartof torta pai chainik tendzhera tigan vilitsa lazhitsa tochilka telche cherpak toster kafemelachka kosh burkan vezna ananas dinya grozde yagoda krusha pechurka solnitsa chasha kana chasha2 budilnik tsarevitsa tikva svesht mafin knigi ochila klyuch radio'.split()
mess(['d_kupa1','d_maslo','d_kupa2'],6.2,9.5,2,3.6,12,2,seed=2); fall('d_nozhove',-5.9,3.2,12,None,(0,0,20)); fall('d_karpa1',12.2,-9.2,8,None,(0,0,12)); fall('d_saksch',15,3.6,12); fall('d_sakslim',-11.7,3.7,12); fall('d_kupa3',-8.8,3.6,12); fall('d_tavichka',11.8,3.7,12); books(12.4,13.4,4.1,14.36,2.4,3); box(9.6,-7.4,5.8,4.4,3,.22,T('oak_veneer_01',6,val=.8),.08,rot=(0,0,.2)); fall('d_karpa1',-9.4,3.6,17.5); [cyl(x,3.9,18.96,.42,1.5,C(c,.12,coat=.6)) for x,c in((9.4,'#c9b25a'),(10.4,'#8a3f2a'),(12.2,'#5a6b3a'))]; fall('d_kupa4',15.4,3.6,22,2.2); fall('d_garne3',-13.6,3.8,23,2.2); fall('d_forma',3.2,3.9,12,None,(-78,0,0)); fall('d_karpa2',-12.3,-10,8,None,(0,0,-14))
RT=dict(vilitsa=(0,90,0),lazhitsa=(0,-90,0),tochilka=(90,0,0),tigan=(75,90,0))
S=[]
for s in(-1,1):
    for z in(14.36,18.96):
        for j in range(3): S.append((s*11.3-3.3+j*3.3+(.3 if z<15 else 0),3.0,z+3.6,3.2,3.6 if z<15 else 4.6))
for x,w,h in((-16.2,3.2,4),(-13.2,2.8,4),(-10.2,2.8,3.4),(-7.2,3,3.4),(-4.4,2.2,3.6),(-1.4,2.6,3.6),(1.5,2.8,3.6),(4.5,2.6,3.6),(7.4,3,3.4),(10.4,2.8,3.4),(13.4,2.8,4),(16.3,3,4)): S.append((x,.9,12.4,w,h))
for x,y,w,h in((-10.6,-8.2,3.2,3.2),(-7.2,-7.6,2.8,3.2),(-3.9,-7.4,2.6,3),(-.7,-7.2,2.6,3),(2.5,-7.4,2.6,3),(5.8,-7.5,2.8,3.2),(9.3,-8,3.2,3.2),(-11,-11.6,2.2,1.9),(-8.7,-12,2,1.6),(-6.3,-11.4,2.2,1.6),(-4,-12.2,2,1.5),(-1.8,-10.7,2,1.5),(.3,-12.2,2,1.5),(2.6,-11,2.2,1.5),(4.9,-12.2,2,1.5),(7.2,-11.2,2.2,1.6),(-12.6,-9.6,2.2,2.4),(12.8,-8.4,2.4,2.6),(0,-9,2,1.6),(-5.2,-9.4,2,1.6),(4.4,-9.2,2,1.6),(9.5,-12.1,2,1.7),(11.4,-10.6,2,1.9)): S.append((x,y,11,w,h))
for x in(-2.6,0,2.6): S.append((x,4.6,15.2,2.2,2.6))
H=[(s*11.3-4.3+j*1.75,4.3,13.0,4.2,1.7) for s in(-1,1) for j in range(6)]
for h in H: tube([(h[0],4.35,13.15),(h[0],4.15,13.05),(h[0],4.2,12.95)],.03,BR)
place(POOL,S,H,('telche','cherpak','vilitsa','lazhitsa','tigan'),1,RT)
# светлина: прозорец отляво пред сцената и топла лампа
area((-20,-20,26),(0,-2,8),5200,12,'#fff3e0'); area((16,-26,20),(2,0,9),1300,12,'#dfeaff'); area((0,3.6,17.5),(0,-8,6),700,7,'#eaf4ff',7)
for x in(-6,6): 
    lathe([(.1,1.5),(.3,1.45),(1.5,.1),(1.55,0),(1.45,.06),(.25,1.35)],C('#e8e0cf',.3,coat=.5),x,-6,20.6); cyl(x,-6,22,.04,9,C('#222222',.5)); lathe([(0,0),(.3,.1),(.4,.45),(.2,.85),(0,.9)],C('#ffe2b0',.4,emit=14),x,-6,20.7); point((x,-6,20.3),260)
render()
