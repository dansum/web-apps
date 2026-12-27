"""Лагер в гората."""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0] or '.')
from fotolib import *; import fotolib as F
from mathutils import noise
sc=start('forest_slope',95,.75,(0,-41,18),(0,-1.4,5.8),53,ev=.25,fs=7,focus=(0,-3,3)); F.sc=sc
hf=lambda x,y:.9*noise.noise(Vector((x*.07,y*.07,3)))+.25*noise.noise(Vector((x*.3,y*.3,1)))+max(0,y-7)*.09+max(0,abs(x)-15)*.12
plane(-70,70,-36,90,0,T('forest_leaves_02',17,val=1.05),n=160,hf=hf); gz=hf
def trunk(x,y,r,h,seed,lean=0):
    bm=bmesh.new(); uv=bm.loops.layers.uv.new('UV0'); n,m=40,44; V=[]
    for j in range(m+1):
        z=h*(j/m)**1.5; fl=1+1.0*math.exp(-z/1.4)
        V.append([bm.verts.new(((r*fl*(1-.25*z/h)*(1+.16*math.exp(-z/2)*sin(a*5+seed)+.08*noise.noise(Vector((cos(a)*2+seed,sin(a)*2,z*.4)))))*cos(a)+lean*z,(r*fl*(1-.25*z/h)*(1+.16*math.exp(-z/2)*sin(a*5+seed)))*sin(a),z)) for a in(i*2*pi/n for i in range(n))])
    for j in range(m):
        for i in range(n):
            f=bm.faces.new((V[j][i],V[j][(i+1)%n],V[j+1][(i+1)%n],V[j+1][i]))
            for l,(a,b) in zip(f.loops,((i,j),(i+1,j),(i+1,j+1),(i,j+1))): l[uv].uv=(a/n*2*pi*max(1,round(r)),V[b][0].co.z)
    o=add(bm,BK,smooth=True); o.location=(x,y,hf(x,y)-.4)
BK=T('bark_brown_02',6.3,val=1.15); F._T; 
BK.node_tree.nodes['Mapping'].inputs['Rotation'].default_value[2]=0
tr=random.Random(6)
trunk(-15.6,6.5,1.7,46,1,.02); trunk(16.6,8.5,1.9,46,4,-.015); trunk(4.6,17,1.3,50,2)
for i in range(46):
    x,y=tr.uniform(-46,46),tr.uniform(19,78)
    if abs(x-4.6)<4 and y<30: continue
    trunk(x,y,tr.uniform(.7,1.5),55,i+7,tr.uniform(-.03,.03))
# храсти и папрат, трева, камъни
for i in range(150):
    x,y=tr.uniform(-34,34),tr.uniform(-15,40)
    if (y<7 and abs(x)<15.5): continue
    k=tr.choice(['paprat','paprat','treva']); s=tr.uniform(4,7.5); put(k,x,y,hf(x,y)-.15,s,(tr.uniform(-8,8),0,tr.uniform(0,360)))
for x,y,k,s in((-13.6,1.5,'kamak',6),(14.8,2.4,'kamak2',6),(12.6,-1.4,'d_kamak3',3.4),(-19,-6,'kamak2',5),(19,-8,'kamak',6),(-8.4,13,'kamak',7),(9.8,14,'kamak2',7)): put(k,x,y,hf(x,y)-.5,s,(0,0,x*40))
# палатка
tent=put('palatka',-6.2,7.6,hf(-6.2,7)-.35,17,(0,0,18))
# дървен материал за сядане
def lg(x,y,L,r,a): 
    bm=bmesh.new(); uv=bm.loops.layers.uv.new('UV0'); n=36; V=[[bm.verts.new((r*(1+.05*sin(i*2*pi/n*4))*cos(i*2*pi/n),j*L/12-L/2,r*(1+.05*sin(i*2*pi/n*4))*sin(i*2*pi/n))) for i in range(n)] for j in range(13)]
    for j in range(12):
        for i in range(n):
            f=bm.faces.new((V[j][i],V[j+1][i],V[j+1][(i+1)%n],V[j][(i+1)%n]))
            for l,(p,q) in zip(f.loops,((i,j),(i,j+1),(i+1,j+1),(i+1,j))): l[uv].uv=(p/n*6.28,q*L/12)
    o=add(bm,BK,smooth=True); o.location=(x,y,hf(x,y)+r*.8); o.rotation_euler=(0,0,a)
    for s in(-1,1): e=lathe([(0,0),(r*.97,0),(r*.97,.03),(0,.03)],T('oak_veneer_01',5,val=1.1),x-sin(a)*L/2*s,y+cos(a)*L/2*s,hf(x,y)+r*.8,rot=(pi/2,0,a))
lg(9.2,3.8,11,1.25,pi/2+.12); lg(-12.2,-5.6,6.5,.95,.5)
# огнище
put('ognishte',1.4,-3.4,hf(1.4,-3.4)-.35,6.4)
for i in range(5): a=i*1.26; o=cyl(1.4+.9*cos(a),-3.4+.9*sin(a),hf(1.4,-3.4)+.5,.2,2.0,BK); o.rotation_euler=(.75*sin(a),-.75*cos(a),0)
em=[C('#ff4a08',.7,emit=2.2),C('#ff8a1c',.7,emit=3.2),C('#1b1512',.95),C('#3a2a22',.95)]     # жарава
for i in range(70):
    a=i*2.4; r=.98*((i%14)/14)**.6; bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=.17+.07*sin(i*5))
    for v in bm.verts: v.co*=1+.35*noise.noise(v.co*9+Vector((i,0,0)))
    bm.loops.layers.uv.new('UV0'); o=add(bm,em[(i*7)%4]); o.location=(1.4+r*cos(a),-3.4+r*sin(a),hf(1.4,-3.4)+.42+.35*(1-r)+.06*sin(i*3))
point((1.4,-3.6,2.6),420,'#ff9238',.5)
# въже с лампички
def pt(t): return (-15+30.5*t,5.2+1.5*t,16.5-3.4*sin(pi*t))
tube([pt(i/50) for i in range(51)],.05,C('#1c1a18',.8))
for i in range(15): x,y,z=pt((i+.5)/15); lathe([(0,0),(.22,.1),(.28,.3),(.14,.56),(.1,.62)],C('#ffd68a',.3,emit=12),x,y,z-.66); cyl(x,y,z-.08,.11,.14,C('#222222',.6))
bpy.context.view_layer.update()
POOL='turranitsa binokal kompas shisharka gaba bradva fener fenerche fotoaparat shapka2 obuvka buhal zhaba kostenurka peperuda ohlyuv zaek ptitsa gnezdo pero brambar kashtichka tendzhera tigan kanche chainik2 stol lak kosh yabalka hlyab radio klyuch dzhoben trompet futbolna kofa podkova riba kniga magnifier katerichka chadar ochila zvanets'.split()
def big(k,x,y,r=(0,0,0),s=None,z=0): put(k,x,y,hf(x,y)-.1+z,s,r,track=True); POOL.remove(k)
big('stol',10.2 if LAY else -10.6,-1.6,(0,0,-20 if LAY else 25),6.2); big('chadar',13.4,7.4,(8,10,0),9)
put('kashtichka',-15.2,4.6,9.2 if LAY else 11,3.4,(0,0,8),track=True); POOL.remove('kashtichka')
put('buhal',16.4,6.2,hf(16,6)+0,3.6,(0,0,-15),track=True) if 0 else None
put('lak',-13.0,4.6,hf(-13,4.6)-.1,8.5,(-8,10,0),track=True); POOL.remove('lak')
put('lopata',7.2,6.4,hf(7.2,6.4)-.8,8,(-6,10,0),track=True)
S=[(5.4,3.6,8,2.8,4,0),(8.0,3.6,8,2.6,4,0),(10.6,3.9,8,2.6,4,0),(13.0,4.0,5,2.6,3.0,0),(-13.2,-4,6,2.4,3,0),(-11.6,-7,6,2.4,3,0),(-13.6,1.2,9,2.6,3.2,0),(14.8,2.1,9,2.8,3.4,0),(-15.6,-1.6,8,2.6,3,0)]
FLR=[(-9.6,-.2,3.6,4.4),(-5.8,-1.2,3.4,3.6),(-1.8,-1.4,3.4,3.6),(2.6,5.2,3.2,3.6),(.9,1.4,3.2,3.4),(4.8,.4,3.4,3.4),(8,-.6,3.6,4.6),(12.6,-3.8,3.8,4.6),(-8.4,-4.2,3.4,3.4),(-4.6,-4.4,3.2,3.2),(6.2,-4,3.2,3.4),(9.8,-6,3.2,3.2),(-15.6,-8.6,3.6,3.4),(-8.4,-7.6,3.2,2.9),(-4.6,-7.2,3,2.8),(-.8,-8.4,3,2.6),(3.2,-8,3,2.8),(6.8,-9,3,2.7),(10.8,-10,3,2.6),(-12.4,-12,2.8,2.4),(-8.6,-11.8,2.6,2.2),(-4.9,-11.6,2.6,2.2),(-1.2,-12.4,2.4,2),(2.4,-12,2.4,2),(6,-12.8,2.4,2),(9.4,-13.8,2.4,2),(-9.8,-15.8,2.2,1.8),(-6.2,-15.6,2.2,1.8),(-2.6,-16.2,2.2,1.7),(1,-16,2.2,1.7),(4.6,-16.4,2.2,1.7),(-12,-9.6,2.6,2.4),(13.8,-7.2,3,3),(13.4,-12,2.4,2),(-15,-13,2.4,2.2),(.6,-10.4,2.2,1.9),(-6.8,-9.6,2.2,1.9),(4.8,-10.2,2.2,1.9),(8.6,-11.4,2.2,1.9),(-2.8,-10.2,2.2,1.9),(-16.8,-3.2,3.2,4)]
S+=[(x,y,4.6,w,h,0) for x,y,w,h in FLR]
# листа, клонки, шишарки за фон
mess(['klon','treva','d_kamak3','klon'],-17,16,-17,-1.5,6,16,S+[(1.4,-3.4,6,8,8)],scale=(.35,.6),lim=lambda x,y:hf(x,y)+.35)
lv=[C(c,.8) for c in('#a8561f','#c98a2b','#7d3b16','#8a7a2e','#b56a20')]
bm0=bmesh.new(); vs=[bm0.verts.new((.42*cos(a)*(1+.35*cos(2*a)),.3*sin(a),.09*cos(2*a))) for a in(i*2*pi/12 for i in range(12))]; bm0.faces.new(vs); bm0.loops.layers.uv.new('UV0'); me=bpy.data.meshes.new('lf'); bm0.to_mesh(me); ms=[]
for m in lv: q=me.copy(); q.materials.append(m); ms.append(q)
place(POOL,S,(),(),4)
for i in range(2600):
    x,y=tr.uniform(-24,24),tr.uniform(-20,22); o=bpy.data.objects.new('lf',ms[i%5]); sc.collection.objects.link(o); o.location=(x,y,hf(x,y)+.06); o.rotation_euler=(tr.uniform(-.4,.4),tr.uniform(-.4,.4),tr.uniform(0,6)); o.scale=(tr.uniform(.35,.75),)*3; o.hide_set(False)
sun(52,-48,4.2,1.2,'#ffe2b4'); area((14,-30,18),(0,0,3),1500,14,'#cfe0ff'); area((-6,12,3.4),(-6,-2,2),0.1,1)
render()
