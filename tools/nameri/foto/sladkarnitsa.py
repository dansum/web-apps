"""Сладкарница."""
import sys; sys.path.insert(0,__file__.rsplit("/",1)[0] or ".")
from fotolib import *; import fotolib as F
sc=start('comfy_cafe',30,.6,(0,-36,16.4),(0,-1,7.6),46,ev=.35,fs=9,focus=(0,-2,6)); F.sc=sc
TL=T('square_tiles_03',7,val=1.25,coat=.4,rough=.25); WL=T('painted_plaster_wall',14,tint='#e3bdb8',val=1.4,bump=.3); WH=C('#f4efe6',.35,coat=.2); OAK=T('oak_veneer_01',9,coat=.2,val=1); BR=C('#c0913f',.25,1); MB=T('marble_01',9,coat=.6,rough=.12,val=1.15); PK=C('#d58a93',.4,coat=.3); GL=C('#ffffff',.02,trans=1)
plane(-30,30,-34,6,0,T('floor_tiles_06',10,val=1)); plane(-30,30,0,9.6,0,TL,wall=5); plane(-30,30,9.6,34,0,WL,wall=5); box(0,4.8,9.4,60,.4,.4,WH,.08)
# рафтове отзад
for z in(8.6,12.6): 
    for x,w in((-10.6,13.6),(9.8,14.6)): shelf(x,z,w,OAK,3.6,2.6,BR)
# меню с тебешир
box(-.6 if 0 else 0,4.7,11.4,5.4,.3,6.6,OAK,.08); box(0,4.55,11.8,4.7,.1,5.8,C('#23262a',.8),.01); cw=C('#f4f2ea',.95); q=random.Random(3)
for j in range(6):
    z=16.4-j*.72; tube([(-1.9+i*.13,4.48,z+.13*sin(i*1.9+j)*q.uniform(.4,1)) for i in range(int(12+q.random()*7))],.035,cw); tube([(1.2+i*.13,4.48,z+.12*sin(i*2.3+j)) for i in range(5)],.035,C('#f2d65a',.95))
cc=lambda x,z,r:[(x+r*cos(t*pi/8),4.48,z+r*.7*sin(t*pi/8)) for t in range(17)]
0 and tube(cc(0,12.5,.55),.04,C('#e98a7a',.95)); 0 and tube([(-.55,4.48,12.5),(-.35,4.48,11.9),(.35,4.48,11.9),(.55,4.48,12.5)],.04,C('#f2d65a',.95))
# задна маса, стъпала на витрината, преден плот
box(0,3,0,40,3.6,5,PK,.08); box(0,2.9,5,40.4,4,.4,MB,.12)
box(0,-1,0,36,3.4,4.0,WH,.1); box(0,-3.6,0,36,2.8,1.0,PK,.1); box(0,-3.6,1.0,35.6,2.6,.16,MB,.04); [box(x,-3.4,1,.4,2.9,3,PK,.06) for x in(-17.8,-8.9,0,8.9,17.8)]; [area((x,-4.6,3.9),(x,-3,1.2),26,1.2,'#ffe2b8',7) for x in(-13.3,-4.4,4.4,13.3)]; box(0,-2,4,36.6,6.2,.4,MB,.14); box(0,-.4,4.4,33,2.2,1.1,OAK,.08)
# лампи и гирлянд
for x in(-11,0,11):
    cyl(x,-1,18.2,.05,12,C('#222222',.5)); lathe([(.2,1.5),(.5,1.45),(1.5,.3),(1.6,0),(1.5,0),(.4,1.3)],BR,x,-1,17); lathe([(0,0),(.45,.3),(.45,.7),(.2,1.1)],C('#ffe2ae',.4,emit=9),x,-1,17); point((x,-1,16.6),120,'#ffd9a0',.5)
bpy.context.view_layer.update()
def on(k,x,y,z,s,r=0): put(k,x,y,z,s,(0,0,r))
POOL='ponichka glazura zelkeks shokkeks sladoled sladoled2 parche roztorta chiizkeik pitka makaroni ekler buhtichka palachinki vafla bonboni tartbor orehpai kafe davki mikser kafevarka kasa mlyako chereshi praskova nar mango kivi maslo shokolad sheik sladko darvlazh buket kroasan yagoda limon kakao medenka biskvita oreh ananas toster kafemelachka tochilka vezna portokal'.split()
for k in POOL:
    if KAT[k][2]<2.7: KAT[k][2]*=1.3
S=row(-16,-4,3,3.3,12.4,3.4)+row(-15.4,-4,4,3.3,16.6,3.4)+row(3.4,16,3,3.3,12.4,3.4)+row(3.4,16,4,3.3,16.6,3.4)
S+=row(-17.4,17.4,9,2.7,9.6,4.4)+row(-15.6,15.6,10,-.4,8.2,3.3)+row(-16,16,11,-3.4,7,2.9)
for c in(-13.3,-4.4,4.4,13.3): S+=row(c-4.1,c+4.1,3,-3.9,3.9,2.6)
place(POOL,S,(),(),6)
area((-15,-22,22),(0,-1,5),2300,9,'#fff0dc'); area((16,-24,22),(0,-1,6),1500,12,'#ffe6e0'); area((0,-30,8),(0,-4,3),500,14,'#ffffff',5)
render()
