"""Морско дъно."""
import sys; sys.path.insert(0,__file__.rsplit("/",1)[0] or ".")
from fotolib import *; import fotolib as F
from mathutils import noise
sc=start('small_cave' if 0 else 'misty_pines',0,0,(0,-40,15.5),(0,0,8.2),53,ev=.75,fs=9,focus=(0,-2,4)); F.sc=sc
t=sc.world.node_tree; t.links.clear(); bg=t.nodes['Background']; bg.inputs[0].default_value=((15/255)**2.2,(127/255)**2.2,(156/255)**2.2,1); bg.inputs[1].default_value=.75; t.links.new(bg.outputs[0],t.nodes['World Output'].inputs[0])
hf=lambda x,y:1.0*noise.noise(Vector((x*.06,y*.06,3)))+.22*sin(y*1.1+2*noise.noise(Vector((x*.12,y*.12,0))))*.6+max(0,y-12)*.12
plane(-80,80,-38,110,0,T('sand_03',18,val=1.25),n=220,hf=hf)
q=random.Random(9)
# скали
for x,y,k,s in((-19,7,'kamak',17),(-11,11,'kamak2',13),(19.5,6,'kamak2',16),(12,13,'kamak',12),(-15.6,1.6,'d_kamak3',6.4),(15.4,.8,'kamak',7),(3,18,'kamak2',16),(-26,16,'kamak2',24),(27,18,'kamak',24)): put(k,x,y,hf(x,y)-.12*s,s,(q.uniform(-8,8),0,x*37))
# потънал кораб: ребра и дъски
W=T('dark_wooden_planks',12,val=1.5,tint='#c8b48c'); 
def hull(x,z): u=(x+9)/24; return 12.5-(1-abs(2*u-1)**2.2)*5.2*sin(.35+min(1,z/12)*1.25)+max(0,z-9)*.1
top=lambda x:8.2+((x-2)/11)**2*3.6
for i in range(13):
    x=-8.4+i*1.92; P=[(x,hull(x,z)+.45,z) for z in[j*.8-.6 for j in range(int((top(x)+q.uniform(-1,2.2))/.8)+1)]]; tube(P,.3,W)
for j in range(11):
    z=j*1.12-.2; bm=bmesh.new(); L=bm.loops.layers.uv.new('UV0'); pr=None; gaps=[(q.uniform(-8,12),q.uniform(1.2,3.6)) for _ in range(1+(j>3)+(j>6))]
    for i in range(49):
        x=-9+i*.5; zz=z+((x-2)/11)**2*2.4; ok=zz<top(x) and not any(abs(x-g)<w/2 for g,w in gaps)
        c=[bm.verts.new((x,hull(x,zz+h),zz+h)) for h in(0,1.0)] if ok else None
        if c and pr:
            f=bm.faces.new((pr[0],c[0],c[1],pr[1]))
            for l,uv in zip(f.loops,((x-.5,0),(x,0),(x,1),(x-.5,1))): l[L].uv=(uv[1]/12+j*.13,uv[0]/12)
        pr=c
    o=add(bm,W,smooth=True); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=.24
o=cyl(4.4,11,2,.55,20,W); o.rotation_euler=(.1,.36,0); tube([(12.8,10,18),(8,8,12),(3,9.5,9),(-6,9.6,9.6)],.09,C('#6e6248',.9))
# водорасли
gm=[C(c,.6) for c in('#3d6b2a','#5a7d2c','#2f5a38','#7a7a2e')]
def weed(x,y,n,h,w):
    bm=bmesh.new(); bm.loops.layers.uv.new('UV0')
    for _ in range(n):
        a,b=x+q.gauss(0,.55),y+q.gauss(0,.45); H=h*q.uniform(.55,1.1); ph=q.uniform(0,6); t=q.uniform(0,3.1); L=[]
        for j in range(13):
            f=j/12; cx=a+.7*sin(f*4+ph)*f*H*.13+f*f*.6; cy=b+.4*sin(f*3+ph*2)*f; ww=w*(1-f**3)*(.75+.25*sin(f*24+ph)); L.append([bm.verts.new((cx+s*ww*cos(t+f),cy+s*ww*sin(t+f),hf(a,b)-.1+H*f)) for s in(-1,1)])
        for j in range(12): bm.faces.new((L[j][0],L[j][1],L[j+1][1],L[j+1][0]))
    add(bm,q.choice(gm),smooth=True)
for x,y,n,h,w in((-17.6,-1,12,9,.3),(-12.8,6.4,16,13,.3),(16.8,-2.6,12,8,.28),(12.6,6.6,14,12,.3),(20,3,14,15,.32),(-21,3,16,15,.32),(-3,14,14,11,.3),(-19,-9,10,4,.18),(18.6,-10,10,4,.18),(-7.6,3.6,9,3.4,.15),(8.6,3.8,9,3.8,.15)): weed(x,y,n,h,w)
# корали: разклонени и "мозъчни"
def coral(x,y,s,c,seed):
    r=random.Random(seed); m=C(c,.7)
    def br(p,d,L,w,k):
        e=p+d*L; tube([p,(p+e)/2+Vector((r.gauss(0,.08),r.gauss(0,.08),0))*L,e],w,m)
        if k:
            for _ in range(r.choice((2,3))): br(e,(d+Vector((r.gauss(0,.55),r.gauss(0,.4),r.uniform(0,.3)))).normalized(),L*.76,w*.74,k-1)
    for _ in range(3): br(Vector((x,y,hf(x,y)-.2)),Vector((r.gauss(0,.35),r.gauss(0,.3),1)).normalized(),s*.34,s*.06,3)
for i,(x,y,s,c) in enumerate(((-14.4,-4.6,3.2,'#c9503f'),(-9.8,5.6,3.6,'#d98a3a'),(14.6,-6.2,2.8,'#b04a86'),(10.6,5,3.4,'#cf5f6a'),(-18.4,-5.2,2.8,'#d0a040'),(17.8,-5.4,3.2,'#c8573a'),(1.6,5.6,2.6,'#8c5aa8'))): coral(x,y,s,c,i)
for x,y,r,c in((-16.8,-7.4,1.3,'#9a8a4a'),(16.2,-9.2,1.5,'#7a8f5a'),(-10.4,2.6,1.6,'#a8705a'),(5.4,5.2,1.3,'#8f9a6a')):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=6,radius=r); bm.loops.layers.uv.new('UV0')
    for v in bm.verts: v.co*=1+.07*sin(9*noise.noise(v.co*1.6)*3)
    o=add(bm,C(c,.8),smooth=True); o.location=(x,y,hf(x,y)+.1); o.scale=(1,1,.75)
sh=C('#e8dcc6',.5)
for i in range(420): x,y=q.uniform(-20,20),q.uniform(-17,8); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=1,radius=q.uniform(.05,.17)); bm.loops.layers.uv.new('UV0'); o=add(bm,q.choice((sh,C('#8d8570',.8),C('#c9a58a',.6))),smooth=True); o.location=(x,y,hf(x,y)+.03); o.scale=(1,q.uniform(.6,1),.5)
bub=C('#e8ffff',.02,trans=1)
for i in range(46): c=(-5.4,-1,5) if i%2 else (11,2,4); o=lathe([(0,-1),(.5,-.87),(.87,-.5),(1,0),(.87,.5),(.5,.87),(0,1)],bub,c[0]+q.gauss(0,.4),c[1]+q.gauss(0,.4),c[2]+q.random()*15,q.uniform(.07,.24),seg=16); o['glass']=1
bpy.context.view_layer.update()
def big(k,x,y,r=(0,0,0),s=None,z=-.1): put(k,x,y,hf(x,y)+z,s,r,track=True)
big('kotva',-13.6 if LAY else 14.2,-1.6 if LAY else 3,(-14,12,20),7.4,-.7); big('orudie',9.4 if LAY else -9.6,-1.2,(0,0,30 if LAY else -20),7,-.3); big('sandak',2.4 if LAY else 1.0,1.2,(0,0,12),5.6,-.4)
POOL='rak omar mkonche lilkoral taralezh vodolaz gmurk butilka vitlo stomna amfora vaza moneta korona byust shlem kana2 klyuch kompas2 fener kambana amonit rakovina zvezda obuvka pyasachen globus2 faraon svesht chasha kofa zab lavstat'.split()
FISH=['diskus','zlatna','akula2','kostmor','kit','balonriba','papriba']; 
H=[(x,y,z,6,w) for x,y,z,w in((-11.5,-1,16.4,5.6),(-3.4,1,18.4,4),(4.4,0,17.4,9.4),(12.4,-1,18.6,6.4),(15.6,-2,12.4,4),(-14.4,-2,18.4,4.4),(-4.6,-2,13.2,3.2),(9.4,-3,12.2,3.2))]
S=row(-8.8,-6,1,0,0,0) if 0 else []
av=[(-13.6 if LAY else 14.2,-1.6 if LAY else 3,2.6),(9.4 if LAY else -9.6,-1.2,3.6),(2.4 if LAY else 1,1.2,3.2),(-14.4,-4.6,1),(14.6,-6.2,1)]
S+=grid([(3.4,-7,12,6,3.4,5),(.4,-7,13,7,3,4.4),(-2.4,-12.4,13,10,2.7,3.6),(-5,-13,13,11,2.5,2.9),(-7.4,-12.6,12.6,12,2.2,2.3),(-9.3,-11.6,11.6,12,2,1.9)],3.4,av)
place(POOL+FISH,S,H,FISH,8)
if not IDS:
    fog('#0f7f9c',.024,.75)
    m=bpy.data.materials.new('ca'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); v=t.nodes.new('ShaderNodeTexVoronoi'); v.feature='SMOOTH_F1'; v.inputs['Scale'].default_value=.32; tc=t.nodes.new('ShaderNodeTexCoord'); ns=t.nodes.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value=.35; mx=t.nodes.new('ShaderNodeMix'); mx.data_type='VECTOR'; mx.inputs[0].default_value=.45; t.links.new(tc.outputs['Object'],ns.inputs['Vector']); t.links.new(tc.outputs['Object'],mx.inputs[4]); mm=t.nodes.new('ShaderNodeVectorMath'); mm.operation='SCALE'; mm.inputs[3].default_value=9; t.links.new(ns.outputs['Color'],mm.inputs[0]); t.links.new(mm.outputs[0],mx.inputs[5]); t.links.new(mx.outputs[1],v.inputs['Vector']); cr=t.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.32; cr.color_ramp.elements[0].color=(.16,.2,.22,1); cr.color_ramp.elements[1].position=.72; cr.color_ramp.elements[1].color=(1,1,1,1); tr=t.nodes.new('ShaderNodeBsdfTransparent'); o=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(v.outputs['Distance'],cr.inputs[0]); t.links.new(cr.outputs[0],tr.inputs[0]); t.links.new(tr.outputs[0],o.inputs[0])
    p=plane(-70,70,-60,70,34,m); p.visible_camera=False
sun(18,30,11,.4,'#e8fff6'); area((0,-34,22),(0,0,5),5200,20,'#d6f4ff')
render()
