"""Класна стая."""
import sys; sys.path.insert(0,__file__.rsplit("/",1)[0] or ".")
from fotolib import *; import fotolib as F
sc=start('school_hall',90,.5,(0,-39,19),(0,-1.4,7.6),53,ev=.75,fs=9,focus=(0,-2,6)); F.sc=sc
WL=T('painted_plaster_wall',14,tint='#d9d2b0',val=1.35,bump=.3); WH=C('#efece2',.4,coat=.1); OAK=T('oak_veneer_01',9,coat=.15,val=1.05); STL=C('#4a5560',.35,.8); GRN=T('painted_plaster_wall',12,tint='#7fa08a',val=1.1,bump=.2)
plane(-32,32,-34,6,0,T('herringbone_parquet' if os.path.exists(D+'/tex/herringbone_parquet') else 'dark_wooden_planks',14,rough=.35,val=1.5)); plane(-32,32,0,34,0,WL,wall=5); plane(-32,32,0,7,0,GRN,wall=4.96); box(0,4.85,6.9,64,.25,.35,WH,.05); box(0,4.85,0,64,.3,.9,WH,.05)
# черна дъска с тебешир
BD=C('#1f3f33',.75); box(-1.5,4.75,8.2,18.6,.3,9.6,OAK,.08); box(-1.5,4.6,8.6,17.8,.1,8.8,BD,.01); box(-1.5,4.2,8,18.6,1.1,.25,OAK,.05)
CH={c:C(c,.95) for c in('#f4f2ea','#f2d65a','#e98a7a','#8fc7e8')}
def ch(P,c='#f4f2ea',r=.055):
    if len(P)<12: P=[(a[0]+(b[0]-a[0])*t/8,a[1]+(b[1]-a[1])*t/8) for a,b in zip(P,P[1:]) for t in range(9)][:]
    tube([(x,4.53,z) for x,z in P],r,CH[c])
arc=lambda x,z,r,a,b,n=20:[(x+r*cos(rad(a+(b-a)*i/n)),z+r*sin(rad(a+(b-a)*i/n))) for i in range(n+1)]
ch(arc(-8,15.2,.9,0,360),'#f2d65a'); [ch([(-8+1.2*cos(a),15.2+1.2*sin(a)),(-8+1.7*cos(a),15.2+1.7*sin(a))],'#f2d65a') for a in[i*pi/5 for i in range(10)]]
ch([(-8.6,9.6),(-8.6,12),(-6.9,13.6),(-5.2,12),(-5.2,9.6),(-8.6,9.6)]); ch([(-8.6,12),(-5.2,12)]); ch([(-7.4,9.6),(-7.4,11.1),(-6.4,11.1),(-6.4,9.6)],'#e98a7a'); ch(arc(-3.6,12,.8,0,360),'#8fc7e8'); ch([(-3.6,11.2),(-3.6,9.6)],'#e98a7a')
def two(x,z): ch(arc(x+.5,z+1.5,.5,170,-20)+[(x,z),(x+1.05,z)])
two(-1,13.6); ch([(.7,14.4),(1.6,14.4)]); ch([(1.15,14),(1.15,14.9)]); two(2.2,13.6); ch([(3.9,14.6),(4.8,14.6)]); ch([(3.9,14.2),(4.8,14.2)]); ch([(6.3,13.6),(6.3,15.6),(5.3,14.2),(6.7,14.2)],'#f2d65a')
ch([(0,10),(2.2,10),(0,12.4),(0,10)],'#8fc7e8'); ch([(3.6,10),(5.6,10),(5.6,12),(3.6,12),(3.6,10)],'#e98a7a')
# прозорец вляво, рафтове вдясно
window(-17.2,9.4,7.6,11,'school_quad',.55,.44,1.6,WH)
for z in(8.2,12,15.8): shelf(14.4,z,11.4,OAK)
books(17.4,20.2,4,12.36,2.9,3); books(8.9,11.4,4,16.16,2.4,4)
box(14.6,3.4,0,11.4,3,6.4,OAK,.08); [box(14.6+a*3.75,1.85,.5,3.55,.12,5.6,C(c,.45,coat=.2),.05) for a,c in((-1,'#3d7ea8'),(0,'#d9a53a'),(1,'#b8503f'))]; [cyl(14.6+a*3.75+1.2,1.8,3.2,.12,.3,STL,rot=(pi/2,0,0)) for a in(-1,0,1)]
# чинове
def desk(x,y,w=8.6,d=4.6,h=4.6,m=OAK):
    box(x,y,h-.35,w,d,.35,m,.1); box(x,y,h-1.3,w-.7,d-.7,.18,m,.03)
    for a in(-1,1):
        for b in(-1,1): cyl(x+a*(w/2-.5),y+b*(d/2-.5),0,.16,h-.3,STL)
        tube([(x+a*(w/2-.5),y-d/2+.5,.7),(x+a*(w/2-.5),y+d/2-.5,.7)],.1,STL)
desk(-1.5,.2,11,4.4,5.4)
for x in(-13.4,12.8): desk(x,-4.4,9,4.6,4.4)
for x,y,r in((-6.4,-8.2,150),(6.6,-7.8,-155)): put('d_stol',x,y,0,7.6,(0,0,r))
box(0,-13.4,0,.01,.01,.01,OAK)
bpy.context.view_layer.update()
POOL='skelptitsa mozak kalkulator telbod neseser gumichka ostrilka pasteli kupa harmonika marakas saksofon ragbi rastenie aloe kompyutar cherchadar maratonka termos zemya globus2 mikroskop ranitsa basket futbolna knigi trompet baraban kitara nozhitsa tikso slushalki zvanets yabalka dinozavar budilnik shah fotoaparat buhal tsigulka rubik ochila lupa amonit peperuda'.split()
S=[]
for z in(9.36,13.56,17.76): pass
S+=row(8.9,20,4,3.5,11.8,3.3)+row(8.9,17.2,3,3.5,15.6,3.3)+row(11.6,20,3,3.5,19.4,2.5)
S+=row(-20.4,-14,3,4.2,14,4)+[(x,y,10,w,h) for x,y,w,h in((-5.6,.9,3,4.2),(-2.6,1,2.8,3.6),(.4,.9,2.8,3.6),(3,1,2.6,4),(-4.4,-1.1,2.4,1.6),(-1.4,-1.2,2.4,1.6),(1.6,-1.2,2.4,1.6))]
for c in(-13.4,12.8): S+=[(c+a,y,9,w,h) for a,y,w,h in((-3,-3.4,2.9,3.8),(0,-3.2,2.9,4),(3,-3.4,2.9,3.6),(-2.9,-5.7,2.4,1.7),(-.2,-5.8,2.4,1.7),(2.6,-5.7,2.4,1.7))]
S+=grid([(-5.6,-3.4,3.6,3,2.8,3.6),(-7.9,-3,3,3,2.5,3),(-7.6,-14.6,-10.4,2,2.6,2.6),(-7.6,10.4,14.6,2,2.6,2.6),(-9.7,-14.5,14.5,12,2.3,2.1)],3.0,[(-6.4,-8.2,3),(6.6,-7.8,3)])
place(POOL,S,(),(),4,dict())
area((-20,-10,22),(0,0,5),2400,9,'#e6f0ff'); area((14,-26,24),(0,-1,6),1900,12,'#fff0dc'); area((-17.2,3.6,15),(-6,-8,3),700,7,'#eaf3ff',9)
render()
