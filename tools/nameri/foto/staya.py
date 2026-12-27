"""Детска стая."""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0] or '.')
from fotolib import *; import fotolib as F
sc=start('reading_room',200,.6,(0,-39,21.5),(0,-2.2,7.3),53,ev=.2,fs=10,focus=(0,-3,5)); F.sc=sc
WL=T('painted_plaster_wall',14,tint='#c4dfe8',val=2.3,bump=.3); WH=C('#f1eee6',.4,coat=.1); OAK=T('oak_veneer_01',9,coat=.1); FL=T('laminate_floor_02',18,rough=.38,val=1.05)
plane(-30,30,-34,6,0,FL); plane(-30,30,0,30,0,WL,wall=5); box(0,4.85,0,60,.3,1.2,WH,.05)
for i in range(-13,14): box(i*2.2,4.92,1.2,2.16,.16,4.6,WH,.05)
box(0,4.8,5.8,60,.45,.3,WH,.06)
# прозорец с пердета
for x in(-3.6,0,3.6): box(x,4.8,10.4,.32,.5,8.6,WH)
for z in(10.2,14.6,18.8): box(0,4.8,z,7.5,.44,.32,WH)
box(0,4.3,9.95,8.6,1.5,.3,WH); view(-3.5,3.5,10.5,18.9,4.8,'lythwood_room' if 0 else 'nature_reserve_forest',.6,.42,2.2)
cu=T('wool_boucle',5,sat=.8,val=1.1); cu=C('#e9b44c',.95); [cloth(a,b,9.2,19.8,3.7,cu,.25,5) for a,b in((-6.2,-3.3),(3.3,6.2))]; cyl(-6.6,3.7,19.8,.13,13.2,OAK,rot=(0,pi/2,0))
# етажерка вляво
for x in(-17.2,-6.9): box(x,3.4,0,.36,2.9,17,OAK)
for z in(.7,4.5,8.6,12.7,16.7): box(-12.05,3.4,z,10,2.9,.34,OAK)
box(-12.05,4.7,0,10.2,.12,17,WH,0)
# писалище вдясно + рафт
box(12.4,2.6,6.7,10.6,4.6,.4,OAK); [box(12.4+a*4.9,2.6+b*1.9,0,.45,.45,6.7,WH) for a in(-1,1) for b in(-1,1)]; box(15.2,2.6,3.2,4.2,4.2,3.5,WH); [box(15.2,.45,3.4+k*1.65,3.8,.14,1.5,WH) for k in(0,1)]; [cyl(15.2,.3,4.1+k*1.65,.17,.2,C('#c39a50',.3,1),rot=(pi/2,0,0)) for k in(0,1)]
box(12.4,3.8,13.0,10.4,2.2,.34,OAK); [box(12.4+a*4,4.4,12.2,.24,1,.8,WH) for a in(-1,1)]
# гирлянд от флагчета
CL=['#d8574b','#e9b44c','#4f9d8f','#5b7fb5','#e8e2d4']
pt=lambda t:(-19+38*t,3.2,21.2-3.0*sin(pi*t*2%pi)); tube([pt(i/60) for i in range(61)],.05,WH)
for i in range(24):
    x,y,z=pt((i+.5)/24); bm=bmesh.new(); v=[bm.verts.new(p) for p in((-.62,0,0),(.62,0,0),(0,-.06,-1.5))]; bm.faces.new(v); o=add(bm,C(CL[i%5],.9)); o.location=(x,y,z); o.modifiers.new('s','SOLIDIFY').thickness=.03
# килим
PUV=lambda o,k=1:[setattr(o.data.uv_layers[0].data[l],'uv',(o.data.vertices[o.data.loops[l].vertex_index].co.x*k,o.data.vertices[o.data.loops[l].vertex_index].co.y*k)) for l in range(len(o.data.loops))]
rug=T('curly_teddy_natural',7,rough=1); PUV(lathe([(0,.02),(0,.22),(11.2,.22),(11.5,.12),(11.5,0)],rug,0,-7.6,0,seg=96)); PUV(lathe([(9.4,.225),(9.4,.25),(10.3,.25),(10.3,.225)],T('terry_cloth',4,rough=1,tint='#c8d8e8',val=1.6),0,-7.6,0,seg=96))
F.sc.view_layers.update()
# възглавница-пуф и сандък
bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=48,v_segments=24,radius=1); bm.loops.layers.uv.new('UV0'); o=add(bm,C('#5f8f8b',.95),smooth=True); o.scale=(2.7,2.4,1.35); o.location=(4.3,.2,1.3)
box(-1.9,1.9,0,6.4,3,3.4,T('oak_veneer_01',7,tint='#9fc3c0',val=1.5,sat=.4),.12); box(-1.9,1.8,3.4,6.7,3.3,.35,OAK,.08)
for x,z,ks in((-15.5,17.04,['d_kosh2']),(-8.8,17.04,['d_zamak'])): [put(k,x,3.2,z) for k in ks]
books(-16.8,-13.6,4,8.94,2.9,5,('#d8574b','#e9b44c','#4f9d8f','#5b7fb5','#e8e2d4','#b56aa0')); books(-10.6,-7.3,4,4.84,2.8,6,('#d8574b','#e9b44c','#4f9d8f','#5b7fb5','#e8e2d4','#b56aa0')); books(-14.4,-11.4,4,1.04,2.9,8,('#d8574b','#e9b44c','#4f9d8f','#5b7fb5','#e8e2d4','#b56aa0')); books(9.2,11.6,4.2,13.34,2.4,9,('#d8574b','#e9b44c','#4f9d8f','#5b7fb5','#e8e2d4','#b56aa0')); books(13.4,16.4,4.1,7.1,2.6,10,('#d8574b','#e9b44c','#4f9d8f','#5b7fb5','#e8e2d4','#b56aa0'))
POOL='meche slon vlak kolichka avtobus samolet topka basket pate kitara baraban globus rubik budilnik knigi shah trompet nozhitsa slushalki podarak matryoshka konche prezhda dinozavar piramidka pozharna helikopter katerichka ranitsa shapka lisitsa binokal fotoaparat zvezda akula lav kon kalinka zvanets kuche ochila magnifier yabalka banan radio'.split()
S=[]
for z,h in((1.04,3.3),(4.84,3.6),(8.94,3.6),(13.04,3.5)):
    for j in range(3): S.append((-15.4+j*3.35,2.5,z+h-.1,3.1,h-.1))
for x,w,h in((-13.2,3,3.6),(-11,2.4,3.6)): S.append((x,2.8,21,w,h))
for x,y,w,h in((8.5,2.2,3,4.6),(11.2,1.6,2.8,4.6),(13.8,2.2,3,4.6),(16.6,1.6,2.8,4.6)): S.append((x,y,12,w,h))
for x in(8.4,11,13.7,16.4): S.append((x,3.4,17.5,2.5,3.6))
for x in(-2.7,0,2.7): S.append((x,4,14,2.4,2.9))
for x in(-3.6,-.4): S.append((x,1.4,7.5,3.0,4.2))
S+=[(4.3,-.2,6,2.8,3.4)]
FLR=[(-16.6,-2.6,4.2,5.4),(-12.6,-3.2,3.6,4),(-8.4,-2.8,3.4,4),(10.6,-2.6,3.6,4),(14.6,-3.4,4.6,5.4),(-14.2,-8.4,3.8,4),(-9.6,-7.4,3.4,3.6),(-5.4,-6,3.2,3.6),(-1.2,-5,3.2,3.6),(3.2,-5.6,3.2,3.6),(7.4,-6.6,3.4,3.6),(11.8,-8.4,3.6,3.8),(-10.6,-12.4,3,2.6),(-6.2,-11.2,3,2.6),(-1.9,-10.2,3,2.6),(2.4,-10.6,3,2.6),(6.6,-11.8,3,2.6),(10.2,-13.2,2.6,2.3),(-7.6,-15.8,2.4,2),(-3.4,-15,2.4,2),(.8,-15.4,2.4,2),(5,-16.2,2.4,2),(-16.8,-7,3,3),(16.6,-8,3,3.2),(0,-7.8,2.6,2.4),(-3.4,-8.2,2.4,2.2),(4.6,-8.4,2.4,2.2),(-12.6,-9.8,2.6,2.4),(9,-9.8,2.6,2.4),(14,-11,2.6,2.6)]
S+=[(x,y,6,w,h) for x,y,w,h in FLR]
mess(['d_blok','d_kasti','d_sort','d_zamak','d_konus','d_kegli','d_kub','d_vagon','d_chukche','d_blok2','d_pazel'],-14,14,-14,-1.2,6,14,S)
kc=random.Random(8)
for i in range(46):     # цветни кубчета и моливи
    x,y=kc.uniform(-14.5,14.5),kc.uniform(-17,-1.5)
    if any((x-a[0])**2+(y-a[1])**2<(a[3]*.5+.5)**2 for a in S if a[2]==6): continue
    z=drop(x,y,.6,.3,.3)
    if i%3: box(x,y,z-.01,.5,.5,.5,T('oak_veneer_01',4,tint=CL[i%4],val=1.5),.05,rot=(0,0,kc.uniform(0,3)))
    else: cyl(x,y,z+.09,.09,1.7,C(CL[i%4],.35,coat=.4),rot=(pi/2,0,kc.uniform(0,6)),bev=.01)
place(POOL,S,(),(),2)
area((-16,-26,26),(0,-3,4),4600,13,'#fff2dc'); area((18,-24,22),(0,-2,5),1700,13,'#dfeaff'); area((0,3.2,14.6),(0,-10,2),900,7,'#e8f2ff',8); point((-12,-3,20),120)
render()
