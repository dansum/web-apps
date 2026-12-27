"""Музей."""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0] or '.')
from fotolib import *; import fotolib as F
sc=start('entrance_hall',90,.32,(0,-39,20),(0,-2.2,8.5),56,ev=.55,fs=10,focus=(0,-2,7)); F.sc=sc
WL=T('painted_plaster_wall',13,tint='#4c6b62',val=1.0,bump=.4); WN=T('black_walnut_veneer_01',9,val=.42,coat=.3,sat=1.4); ST=T('marble_01',34,rough=.35,val=1.15,bump=.2); BR=C('#b8893a',.22,1); DK=T('dark_wood',10,val=.8,coat=.3); CR=C('#ece6d8',.55)
plane(-32,32,-34,6,0,T('herringbone_parquet',15,rough=.28,coat=.25,val=1.0)); plane(-32,32,0,32,0,WL,wall=5)
box(0,4.8,0,64,.4,2,DK,.06); box(0,4.8,2,64,.55,.3,DK,.08); box(0,4.6,21.6,64,1,.9,CR,.2); box(0,4.75,20.9,64,.7,.5,CR,.12)
# колони
for x in(-7.6,7.6):
    box(x,3.6,0,3.4,3,1.1,ST,.08); lathe([(0,1.1),(1.45,1.1),(1.5,1.4),(1.3,1.7),(1.2,1.9),(1.08,20),(1.25,20.3),(1.5,20.7),(1.55,21),(0,21)],ST,x,3.7,0); box(x,3.6,20.9,3.6,3.2,1.2,ST,.08)
# ниша с рафтове вляво и витрина вдясно
def cab(cx,w,zs,h):
    box(cx,4.7,0,w,.2,h,T('velour_velvet',8,tint='#7a2730',val=.8),0)
    for s in(-1,1): box(cx+s*w/2,3.3,0,.5,3,h,WN,.06)
    for z in zs: box(cx,3.3,z,w,2.9,.36,WN,.05); box(cx,1.86,z+.06,w-.4,.05,.22,BR,.02)
    box(cx,3.2,h,w+1.2,3.4,.7,WN,.15); box(cx,3.2,0,w+.6,3.2,.8,WN,.08)
    for z in list(zs[1:])+[h]: a=area((cx,2.4,z-.08),(cx,3,z-4),55,w*.8,'#ffe2b8',.3)
cab(-14.2,9.4,[.8,5.2,9.6,14],18.6); cab(14.2,9.4,[.8,5.2,9.6,14],18.6)
# картини в рамки
def pic(x,z,w,h,f):
    box(x,4.7,z,w,.3,h,BR,.12); f(x,z,w-.9,h-.9)
pic(0,13.4,8.2,6.4,lambda x,z,w,h:view(x-w/2,x+w/2,z+.45,z+.45+h,4.5,'nature_reserve_forest',.15,.42,1.5))
for x in(-2.2,2.2): cyl(x,3.2,20.7,.09,.1,BR); 
area((0,1.2,20.6),(0,4.6,16.5),160,5,'#ffe4bc',.5)
# постаменти
PD=[(-3.9,1.6,3,7.6),(0,2.2,3.4,8.6),(3.9,1.6,3,7.6),(-9.4,-1.6,3.4,5),(9.4,-1.6,3.4,5),(-4.9,-3.2,3,4),(4.9,-3.2,3,4),(0,-2.6,3.6,4.6)]
for x,y,w,h in PD: box(x,y,0,w+.5,w+.3,.5,ST,.06); box(x,y,.5,w,w-.2,h-.9,ST,.05); box(x,y,h-.4,w+.4,w+.2,.4,ST,.08)
# пътека и въжета
rugm=T('velour_velvet',9,tint='#c23a44',val=.95,rough=1); box(0,-11.4,0,30,9.4,.08,rugm,.03); [box(0,-11.4+s*4.3,.08,30,.35,.02,C('#c79a4a',.6),0) for s in(-1,1)]
PS=[(-13.4,-5.2),(-7.6,-6),(7.6,-6),(13.4,-5.2)]
for x,y in PS: lathe([(0,0),(.85,0),(.85,.1),(.3,.22),(.13,.4),(.12,4.4),(.2,4.5),(.2,4.7),(.3,4.9),(.2,5.2),(0,5.25)],BR,x,y,0)
for a,b in((0,1),(2,3)):
    p,q=PS[a],PS[b]; tube([(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,4.6-1.6*sin(pi*t)) for t in[i/14 for i in range(15)]],.17,T('velour_velvet',5,rough=1))
bpy.context.view_layer.update()
POOL='cherepdino zab amonit maska faraon byust vaza amfora mech shtit shlem korona moneta sandak teleskop mikroskop gramofon tsigulka pishe chasovnik svesht rakovina kambana ametist lavstat konstat arfa svitak moai pyasachen dzhoben kufar telefon2 fotoaparat2 globus2 klyuch ritsar kompas2 kana2 koral kniga radio2 slon2 kotka peshtera fener binokal'.split()
S=[(x,y-.1,h+7,w+.6,6) for x,y,w,h in PD]
for cx in(-14.2,14.2):
    for z in(1.16,5.56,9.96,14.36):
        for j,(dx,w) in enumerate(((-3,2.8),(0,2.8),(3,2.8))): S.append((cx+dx,2.7,z+3.9,w,3.85))
    for dx in(-3,0,3): S.append((cx+dx,2.7,24,2.9,3.4))
FLR=[(-11.8,-7.6,3.6,3.6),(-3.6,-7.4,3.2,3.4),(0,-7.6,3.2,3.2),(3.6,-7.4,3.2,3.4),(11.8,-7.6,3.6,3.6),(-9.8,-11.6,3.2,2.6),(-5.6,-11.4,2.8,2.4),(-1.8,-12,2.6,2.2),(2.2,-11.8,2.6,2.2),(6,-11.4,2.8,2.4),(10,-11.8,3,2.6),(-7,-15.4,2.4,2),(-2.8,-15.8,2.4,1.9),(1.4,-15.6,2.4,1.9),(5.6,-15.4,2.4,2),(-15.4,-7,3,3.2),(15.4,-7,3,3.2),(-14,-11,2.8,2.6),(14,-11.2,2.8,2.6),(-7.8,-8.6,2.4,2.2),(7.8,-8.6,2.4,2.2),(-2,-9.7,2.2,1.9),(2,-9.7,2.2,1.9)]
S+=[(x,y,7,w,h) for x,y,w,h in FLR]
put('teleskop',-19.4 if 0 else (17.6 if LAY else -17.4),-3.6,0,9.5,track=True); POOL.remove('teleskop')
put('d_delva',17.6 if not LAY else -17.6,-3.4,0,5)
def on(k,x,y,z,s,r=0): put(k,x,y,z,s,(0,0,r))
books(-18.2,-14.8,4,14.36,3,21); books(11,13.6,4,9.96+4.4,2.9,22); books(15.4,18.2,4,5.56,3,23); books(-13.2,-10.2,4,1.16,3,24)
on('d_totem',17.6,3.7,9.96,3); on('d_byust',-17.6,3.7,9.96,2.6); on('d_tors',5.9,3.4,0,3)
on('d_garne',-10.4,4,14.36,2.2); on('d_garne2',10.7,3.9,9.96,2.2); on('d_garne2',-17.8,3.9,5.56,2.2); on('d_kupa4',17.7,3.6,1.16,1.6); on('d_meteor',12.8,3.9,1.16,2); on('d_egip2',-5.9,3.6,0,2)
RT={}
H=[(-5.2,4.5,20.2,8.4,3.0),(5.3,4.5,20.2,8.4,3.0)]
place(POOL,S,H,('mech','shtit','maska'),5,RT)
area((-16,-24,25),(0,-2,5),2700,9,'#ffe9cc'); area((17,-25,23),(0,-1,6),1900,10,'#dce6ff')
for x,y,w,h in PD: 
    l=bpy.data.lights.new('sp','SPOT'); l.energy=520; l.spot_size=.5; l.spot_blend=.6; l.color=(1,.86,.66); l.shadow_soft_size=.25; o=bpy.data.objects.new('sp',l); sc.collection.objects.link(o); o.location=(x*1.05,y-9,24); o.rotation_euler=(Vector((x,y,h+1.5))-o.location).to_track_quat('-Z','Y').to_euler()
render()
