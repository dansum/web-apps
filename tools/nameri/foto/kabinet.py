"""Кабинетът на откривателя: сцена за оглеждане на 360 градуса."""
import sys; sys.path.insert(0,__file__.rsplit("/",1)[0] or ".")
from fotolib import *; import fotolib as F
sc=start('wooden_lounge',0,.35,(0,0,13),(0,10,13),60,ev=1.15); F.sc=sc; F.pano(12.6)
OAK=T('oak_veneer_01',9,coat=.15,val=.9); DK=T('dark_wood',9,coat=.2,val=1.3); BR=C('#c0913f',.25,1); WH=C('#e9e2d2',.45); GRN=T('painted_plaster_wall',12,tint='#8fae9c',val=1.35,bump=.3)
R=19; HT=27
plane(-R,R,-R,R,0,T('herringbone_parquet' if os.path.exists(D+'/tex/herringbone_parquet') else 'dark_wooden_planks',14,rough=.35,val=1.5)); c=plane(-R,R,-R,R,HT,T('painted_plaster_wall',14,tint='#efe8d8',val=1.35,bump=.3))
for y in(-12,-4,4,12): box(0,y,HT-1.4,2*R,1.3,1.4,DK,.1)
def base(door=False):
    plane(-R,R,0,HT,0,GRN,wall=R); [box(x,R-.12,.3,2.9,.2,7,DK,.06) for x in[-17.4+i*3.16 for i in range(12)] if not(door and abs(x)<7)]
    for a,b in(((-R,-5.6),(5.6,R)) if door else ((-R,R),)): box((a+b)/2,R-.2,7.4,b-a,.5,.5,DK,.08); box((a+b)/2,R-.2,0,b-a,.5,.9,DK,.06)
    box(0,R-.3,HT-2,2*R,.7,.6,DK,.1)
def case(cx,w,ls,n=3,y=R-1.5):   # библиотека с дълбоки рафтове
    H=ls[-1]+4.6; box(cx-w/2,y,0,.4,3,H,DK); box(cx+w/2,y,0,.4,3,H,DK); box(cx,y+1.4,0,w,.2,H,OAK); box(cx,y,H,w+.9,3.4,.5,DK,.12); [box(cx,y,z,w-.4,2.9,.36,DK,.04) for z in ls]
    return [(cx-w/2+w/n*(i+.5),y-.2,z+4.2,w/n*.92,4) for z in ls for i in range(n)]
S=[]
# отпред: камина и две библиотеки
with F.turned(0):
    base(); LV=(1,5.4,9.8,14.2); s=case(-13.4,9.6,LV)+case(13.4,9.6,LV); S+=F.tslots(s,0)
    kd=dims('d_kamina',14)[0]; put('d_kamina',0,R-kd[1]/2,0,14); mz=kd[2]; my=R-kd[1]
    fl=[C('#ff5a10',.6,emit=7),C('#ffa030',.6,emit=11),C('#1b1512',.95)]
    for i in range(60): r=random.Random(i); q=bmesh.new(); bmesh.ops.create_icosphere(q,subdivisions=2,radius=.26); q.loops.layers.uv.new('UV0'); o=add(q,fl[i%3]); o.location=(r.uniform(-1.9,1.9),my+.9+r.uniform(-.4,.3),1.3+r.random()*.7)
    point((0,my-.4,2.8),160,'#ff8a3a',.5)
    books(-18,-15.4,R-1.3,14.56,3,3); books(15.2,18,R-1.3,5.76,3,5); books(-12,-9,R-1.3,5.76,3,9)
S=[t for t in S if not any(a<t[0]<b and abs(t[2]-z-4.2)<1 for a,b,z in((-18.2,-14.9,14.2),(14.9,18.2,5.4),(-12.2,-8.7,5.4)))]
S+=F.tslots([]+[(x,my-1.4,4,2.6,3) for x in(-5.6,5.6)],0)
# вдясно: прозорец и бюро
with F.turned(-90):
    base(); window(0,9,13,12,'autumn_forest_04',.35,.42,1.7,WH,y=R-.2,nx=3); cu=T('velour_velvet',8,tint='#c98a80',val=2); cloth(-10.6,-6.4,1,22.6,R-1.2,cu,.35,6); cloth(6.4,10.6,1,22.6,R-1.2,cu,.35,6,2); cyl(-11.4,R-1.2,22.6,.16,22.8,BR,rot=(0,pi/2,0))
    put('d_byuro',0,R-7,0,15.4,(0,0,0)); 
    s=case(-15.2,6,(1,5.4,9.8,14.2),2)+case(15.2,6,(1,5.4,9.8,14.2),2)
S+=F.tslots(s,-90)+F.tslots(row(-7,7,5,R-6.2,11,4.4)+row(-6.4,6.4,5,R-8.4,11,2.4),-90)
# отзад: врата, пиано, часовник
with F.turned(180):
    base(True); put('d_vrata2',0,R-1.5,0,20.6); put('d_piano',11.6,R-3,0,14); put('d_kreslo',-13.6,R-4.6,0,9.4,(0,0,25)); 
S+=F.tslots(row(6,17.4,4,R-2.6,18,4.4)+[(-8.2,R-2.4,6,3.4,5.6),(-13.8,R-5.6,8,2.8,3)],180)
with F.turned(180): shelf(-13,15.2,9,DK,R-1.4,2.4,BR); shelf(-13,19.4,9,DK,R-1.4,2.4,BR); 
S+=F.tslots(row(-17.2,-8.8,3,R-1.5,19,3.7)+row(-17.2,-8.8,3,R-1.5,23,4),180)
# вляво: диван, витрина, рафтове
with F.turned(90):
    base(); put('d_divan',-6.6,R-4,0,18); s=case(12,13,(1,5.4,9.8,14.2),4); [shelf(-7,z,17,DK,R-1.4,2.6,BR) for z in(13.4,18)]
    fall('d_vazgl',-12,R-4.6,8,3.4,(-20,0,15))
S+=F.tslots(s+row(-15.2,1.2,5,R-1.5,17.4,3.9)+row(-15.2,1.2,5,R-1.5,22.6,4.4)+[(-9.4,R-5,8,2.8,3),(-6,R-5,8,2.8,3)],90)
# под: килим, масичка, предмети в кръг
rug=T('poly_wool_herringbone',9,tint='#b8574c',val=1.8,rough=1); rg2=T('poly_wool_herringbone',9,tint='#e2cfa0',val=1.8,rough=1); rg3=T('poly_wool_herringbone',9,tint='#35566b',val=1.8,rough=1); lathe([(0,.02),(9.6,.02),(9.7,.1),(9.6,.16),(0,.16)],rug,0,0,0,seg=96); [lathe([(a,.165),(b,.165)],m,0,0,0,seg=96) for a,b,m in((8.4,9.2,rg2),(7.6,8.2,rg3),(3.2,3.6,rg2),(0,2.4,rg3))]
for o in sc.collection.objects:
    if o.type=='MESH' and o.data.materials and o.data.materials[0] in(rug,rg2,rg3):
        for l in o.data.loops: v=o.data.vertices[l.vertex_index].co; o.data.uv_layers[0].data[l.index].uv=(v.x/6,v.y/6)
for i in range(120): a=i*pi/60; tube([(9.6*cos(a),9.6*sin(a),.08),(10.3*cos(a+.01),10.3*sin(a+.01),.05)],.035,C('#e8d9b4',.9))
[(put('d_polilei',x,y,HT-1.4,6.4,hang=True),point((x,y,HT-7),260,'#ffd39a',.8)) for x,y in((-9,9),(9,9),(9,-9),(-9,-9))]
bpy.context.view_layer.update()
q=random.Random(4)
for i in range(26):
    a=360*i/26+q.uniform(-3,3); d=(7.4,9.6,11.6)[i%3]; an=abs((a+180)%360-180)
    if d>11 and (55<a<125 and 0 or 250<a<290): d=10.4
    if 160<a<200: continue
    S.append((-d*sin(rad(a)),d*cos(rad(a)),4.4,(2.3,2.8,3.3)[i%3],(2.2,3,4.4)[i%3],a))
POOL='cherepdino zab amonit maska faraon byust vaza amfora mech shtit shlem korona moneta sandak teleskop mikroskop gramofon tsigulka pishe chasovnik svesht rakovina kambana ametist lavstat konstat arfa svitak moai pyasachen dzhoben kufar telefon2 fotoaparat2 ritsar kompas2 kana2 koral kniga radio2 slon2 kotka peshtera fener binokal papagal golglobus shahdaska lupa krokodil buda antilopa dzhembe tigar zhiraf nosorog bonsai ogledalo lampa kote visokchas'.split()
POOL.remove('visokchas'); 
with F.turned(180): put('visokchas',-7.0 if 0 else 6.2 if 0 else -7.2,R-1.8,0,18,track=True)
for k in POOL:
    if KAT[k][2]<3.4: KAT[k][2]*=1.35
S=[s for s in S if not(s[5]==180 and abs(s[0]-8.2)<.6 and s[2]==6)]
fr=place(POOL,S,[(0,R-.6,mz+9.9,8,8)],('shtit','ogledalo'),8)
[fall(k,x,my+1.4,mz+3,h) for k,x,h in(('d_garne',-4.6,2.6),('d_byust',-1.6,2.6),('d_totem',1.7,2.6),('d_kupa4',4.4,1.7))]
DC='d_totem d_byust d_garne d_garne2 d_meteor d_egip2 d_kupa4 d_vaza d_saks d_delva'.split(); n=0
for t in fr:
    if abs(t[2]-4.4)<.01 or t[4]<3.5 or (t[5]==0 and abs(t[0])<7): continue
    n+=1
    if n%4==3:
        k=DC[n//4%len(DC)]; s=min(3.2,t[3]/max(.01,dims(k,1)[0][0])*.95,3.6/dims(k,1)[0][2]); fall(k,t[0],t[1],t[2],s,(0,0,t[5]))
    else:
        c,s=cos(rad(-t[5])),sin(rad(-t[5])); lx,ly=t[0]*c-t[1]*s,t[0]*s+t[1]*c; z=drop(t[0],t[1],t[2])
        with F.turned(t[5]): books(lx-t[3]*.44,lx+t[3]*(.1 if n%4==1 else .3),ly,z,3.1,40+n)
for a in(0,90,180,270): area((8*sin(rad(a)),8*cos(rad(a)),HT-2.4),(15*sin(rad(a)),15*cos(rad(a)),6),1100,6,'#ffe6c4')
area((R-1.6,0,15),(0,0,5),900,10,'#dfeaff',10)
render()
