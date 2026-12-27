"""Коледа."""
import sys; sys.path.insert(0,__file__.rsplit("/",1)[0] or ".")
from fotolib import *; import fotolib as F
sc=start('christmas_photo_studio_04',0,.35,(0,-39,19.5),(0,-1.6,7.8),53,ev=.75,fs=9,focus=(0,-2,6)); F.sc=sc
WL=T('decrepit_wallpaper' if 0 else 'painted_plaster_wall',14,tint='#a8766a',val=1.7,bump=.3); WH=C('#efe9dc',.4,coat=.1); OAK=T('oak_veneer_01',9,coat=.15,val=.8); BR=C('#c0913f',.25,1)
plane(-32,32,-34,6,0,T('dark_wooden_planks',16,rough=.35,val=1.5)); plane(-32,32,0,34,0,WL,wall=5); box(0,4.85,0,64,.3,1.4,WH,.06); box(0,4.8,6.6,64,.45,.35,WH,.06)
for i in range(-14,15): box(i*2.2,4.92,1.4,1.9,.14,5,WH,.05)
kd=dims('d_kamina',15)[0]; put('d_kamina',-1.5,5-kd[1]/2,0,15); mz=kd[2]; my=5-kd[1]
# огън
fl=[C('#ff5a10',.6,emit=7),C('#ffa030',.6,emit=11),C('#1b1512',.95)]
for i in range(60):
    q=bmesh.new(); bmesh.ops.create_icosphere(q,subdivisions=2,radius=.26); q.loops.layers.uv.new('UV0'); r=random.Random(i); o=add(q,fl[i%3]); o.location=(-1.5+r.uniform(-1.9,1.9),my+.9+r.uniform(-.4,.3),1.35+r.random()*.8*(1-abs(r.uniform(-1,1)))); o.scale=(1,1,r.uniform(.7,1.5))
for a in(-.35,.3): cyl(-1.5-1.8*(1 if a<0 else -1),my+.7,1.5,.34,3.6,T('bark_brown_02',4),rot=(0,pi/2 if a<0 else -pi/2,a))
point((-1.5,my-.3,2.8),190,'#ff8a3a',.5)
# гирлянд над камината
gr=[C(c,.7) for c in('#1e4a26','#2c6334','#17381d')]; q=random.Random(5); xs=[-9.4+15.8*i/900 for i in range(900)]
bm=[bmesh.new() for _ in gr]
for i,x in enumerate(xs):
    zc=mz-.15-.75*abs(sin((x+9.4)/15.8*pi*3)); d=Vector((q.gauss(0,1),q.gauss(-.6,.6),q.gauss(0,1))).normalized(); p=Vector((x,my-.12,zc)); s=d.cross(Vector((0,0,1))).normalized()*.045; b=bm[i%3]; b.faces.new([b.verts.new(v) for v in(p-s,p+s,p+d*q.uniform(.5,.8))])
for b,m in zip(bm,gr): b.loops.layers.uv.new('UV0'); add(b,m)
for i in range(26): x=-9.2+15.4*i/25; o=lathe([(0,0),(.11,.05),(.13,.17),(0,.3)],C('#ffd890',.4,emit=16),x,my-.5,mz-.3-.75*abs(sin((x+9.4)/15.8*pi*3)))
# прозорец, елха, кресло, шкафче
window(-14.6,10,7,9,'snowy_forest',.3,.42,1.7,WH); cu=T('velour_velvet',8,tint='#8fb09a',val=2.2); cloth(-19.8,-17.6,2,20.6,3.7,cu,.3,3); cloth(-11.6,-10,2,20.6,3.7,cu,.3,2.4); cyl(-20,3.7,20.6,.14,11,BR,rot=(0,pi/2,0))
[put('d_elha2',12.8,.6,-1.2,20,(0,0,a)) for a in(0,75,160,230)]; bpy.context.view_layer.update()
dg=bpy.context.evaluated_depsgraph_get(); q=random.Random(8); bc=[C(c,.12,.6,coat=1) for c in('#c0201c','#d8a02c','#c9ced6','#1f6b3a','#2a58a8')]; gl=C('#ffe0a0',.4,emit=22); n=0
for i in range(900):
    a=q.uniform(-pi,0); z=q.uniform(2.4,17.6); R=(18.9-z)/20*6; h=sc.ray_cast(dg,Vector((12.8+9*cos(a),.6+9*sin(a),z)),Vector((-cos(a),-sin(a),0)),distance=9)
    if not h[0] or (h[1]-Vector((12.8,.6,z))).length<R*.45: continue
    p=h[1]; n+=1
    if n>190: break
    if n%4: lathe([(0,0),(.09,.05),(.1,.14),(0,.24)],gl,p.x-.12*cos(a),p.y-.12*sin(a),z,seg=10)
    else: lathe([(.36*sin(t*pi/12),-.36*cos(t*pi/12)) for t in range(13)]+[(.08,.36),(.08,.46),(0,.46)],bc[(n//4)%5],p.x-.2*cos(a),p.y-.2*sin(a),z,q.uniform(.8,1.15),seg=28)
put('zvezda',12.8,.6,20.2,2.4,(90,0,0)) if 0 else None
point((9,-3.4,12),90,'#ffc880'); point((15.5,-3.4,7),70,'#ffb070')
put('d_fotyoil',-14.2,-.2,0,9.6,(0,0,20)); fall('d_vazgl',-13.9,-.9,8,3.2,(-20,0,15))
box(-8.4 if 0 else 5.9,-.2,0,.1,.1,.1,OAK)
rug=T('poly_wool_herringbone',9,tint='#c0554c',val=1.7,rough=1); box(-1,-9.6,0,24,11,.12,rug,.05); [box(-1,-9.6+s*5.5,.02,24,.5,.13,T('terry_cloth',4,tint='#e8d6a8',val=1.5),.03) for s in(-1,1)]
# масичка
box(-9.2,-7.2,3.6,7,5,.4,OAK,.1); [box(-9.2+a*3,-7.2+b*2,0,.45,.45,3.6,OAK) for a in(-1,1) for b in(-1,1)]
shelf(-1.5,mz+4.7,10,OAK)
for a in((7.4,-2.4,3.4,3,2.6,'#b3352f','#e9c56a',12),(16.8,-3.6,3.6,3.2,3,'#2f6b48','#f0e6d0',-14),(18.4,-.4,3,3,4.2,'#3a5a8c','#e9c56a',8),(8.6,.6,2.6,2.6,3.6,'#e8dcc0','#b3352f',20)): giftbox(a[0],a[1],0,*a[2:])
bpy.context.view_layer.update()
POOL='topkael dyado snezhko leshnik elenche kashtakur medenka chorapk sheina kunka angel venets cherv_svesht rakavitsa pingvin byalamechka snkalbo kote biskvita kakao lampa samovar oreh meche vlak zvanets konche matryoshka knigi tsigulka shisharka portokal fotoaparat kuche ochila gramofon prezhda shah piramidka chasovnik kitara yabalka klyuch baraban trompet zvezda korona'.split()
put('visokchas',8.0,3.4,0,17,track=True)
S=row(-8.6,5.6,6,my+1.1,mz+4.2,3.9)+row(-6.3,3.3,4,3.5,mz+8.4,3.0)+row(-17.6,-11.8,3,4.0,14,3)
S+=[(-11.2,-7.4,8,2.2,3.6),(-9,-6.4,8,2.2,3.6),(-6.8,-7.2,8,2.2,3.6),(-9.6,-8.8,8,1.7,2),(-7.6,-8.9,8,1.7,2)]
av=[(-14.2,-.2,5),(12.6,1.2,4.5),(-9.2,-7.2,4.2),(7.4,-2.4,2),(16.8,-3.6,2.2),(8,3.4,2)]
S+=grid([(-1,-6,5,4,3,3.6),(-3.6,-5,13.4,7,2.8,3.2),(-6,-4.8,14,8,2.6,2.8),(-8.2,-4.6,13,8,2.3,2.2),(-9.8,-12,12,11,2,1.8)],2.6,av)
place(POOL,S,(),(),6)
area((-18,-22,24),(0,-1,6),2500,10,'#ffd9b0'); area((18,-26,22),(3,0,8),1500,12,'#ffe6cc'); area((-14.6,3.2,14.5),(-10,-8,3),500,6,'#cfe0ff',8)
render()
