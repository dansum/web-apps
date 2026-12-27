"""Общо за фотореалистичните картинки: материали от Poly Haven, подготвени модели (prep.py), подреждане и рендер. 1 единица = 1 дм."""
import bpy,bmesh,math,random,json,os,sys
from mathutils import Matrix,Vector,Euler
from math import pi,sin,cos,radians as rad
HERE=os.path.dirname(os.path.abspath(__file__)); D=os.environ['FOTO']; KAT=json.load(open(HERE+'/katalog.json'))
LAY=int(sys.argv[1]); OUT=os.path.abspath(sys.argv[2]); W_=int(sys.argv[3]); SPP=int(sys.argv[4]); IDS=len(sys.argv)>5
R=random.Random(11); sc=None; objs={}
VG={'brown_planks_03','kitchen_wood','oak_veneer_01','rough_wood','wood_cabinet_worn_long','wood_table_001','worn_planks','medieval_wood','bark_brown_02'}   # жилката е по V
ROT=dict(kroasan=(0,0,60),tikva=(-62,0,20),luk=(-55,0,0),tochilka=(0,0,70),toster=(0,0,-35),avtobus=(0,0,62),samolet=(0,0,35),pozharna=(0,0,62),helikopter=(0,0,60),nozhitsa=(0,0,80),svitak=(0,0,65),radio2=(0,0,80),slon2=(0,0,55),fotoaparat2=(0,0,-65),kompas=(0,0,60),lodka=(0,0,62),teleskop=(0,0,60),cherepdino=(0,0,-30),klyuch=(0,0,0))
LIE=dict(klyuch=(-80,0,30),kleshti=(-82,0,35),chuk=(-84,0,50),trion=(-75,0,10),bradva=(-84,0,65),telche=(-86,0,60),cherpak=(-80,0,60),grozde=(-78,0,40),tsarevitsa=(-86,0,65),pero=(-80,0,50),zvezda=(-72,0,0),moneta=(-55,0,0),amonit=(-25,0,0),mech=(-84,0,80),maska=(-14,0,0),shtit=(-14,0,0),podkova=(-70,0,0),zabno=(-18,0,0),lak=(-80,0,70),lopata=(-80,0,70),metla=(-80,0,70),dzhoben=(-50,0,0),kitara=(-16,0,0),tsigulka=(-20,0,0),svirka=(0,0,0),kniga=(-62,0,0),slushalki=(-35,0,0),ochila2=(-10,0,0),byalo=(0,0,0),brosh=(0,0,0),peperuda=(0,0,20))   # как лежи върху повърхност
ROT.update(papriba=(0,0,80),krava=(0,0,65),karutsa=(0,0,55),kit=(0,0,60),tigar=(0,0,60),maratonka=(0,0,75),medenka=(0,0,60),d_fotyoil=(0,0,25),traktor=(0,0,0),akula2=(0,0,10),shahdaska=(0,0,20))
LIE.update(sarp=(-80,0,40),raketa=(-80,0,60),saksofon=(-80,0,60),darvlazh=(0,0,30),lupa=(-80,0,50),kalkulator=(-55,0,0),sladoled=(-75,0,60),sladoled2=(-75,0,-50),marakas=(0,0,20),mkonche=(-70,0,30),medenka=(-60,0,0),chorapk=(-70,0,30),rakavitsa=(-75,0,20),venets=(-20,0,0),glazura=(0,0,0),butilka=(-86,0,65),cherchadar=(0,0,0))
def grid(rows,top,av=()):
    """места на пода по редове: (y,x0,x1,брой,ширина,височина); av: заети кръгове (x,y,r)"""
    q=random.Random(21); L=[]
    for y,x0,x1,n,w,h in rows:
        for i in range(n):
            x=x0+(x1-x0)*(i/(n-1) if n>1 else .5)+q.uniform(-.25,.25); yy=y+q.uniform(-.35,.35)
            if all((x-a)**2+(yy-b)**2>(r+w*.4)**2 for a,b,r in av): L.append((x,yy,top,w,h))
    return L
def row(x0,x1,n,y,top,h,w=None): d=(x1-x0)/n; return [(x0+d*(i+.5),y,top,w or d*.93,h) for i in range(n)]
def fog(c,k,s=1):
    """синя мъгла с разстоянието, за под вода"""
    rgb=[(int(c[i:i+2],16)/255)**2.2 for i in(1,3,5)]
    for m in bpy.data.materials:
        if not m.use_nodes: continue
        t=m.node_tree; o=next((n for n in t.nodes if n.type=='OUTPUT_MATERIAL' and n.is_active_output),None)
        if not o or not o.inputs[0].links: continue
        a=o.inputs[0].links[0].from_socket; cd=t.nodes.new('ShaderNodeCameraData'); of=t.nodes.new('ShaderNodeMath'); of.operation='SUBTRACT'; of.inputs[1].default_value=33; of.use_clamp=False; mxx=t.nodes.new('ShaderNodeMath'); mxx.operation='MAXIMUM'; mxx.inputs[1].default_value=0; t.links.new(of.outputs[0],mxx.inputs[0]); mu=t.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=-k; ex=t.nodes.new('ShaderNodeMath'); ex.operation='EXPONENT'; su=t.nodes.new('ShaderNodeMath'); su.operation='SUBTRACT'; su.inputs[0].default_value=1; su.use_clamp=True
        e=t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(*rgb,1); e.inputs[1].default_value=s; mx=t.nodes.new('ShaderNodeMixShader'); t.links.new(cd.outputs['View Distance'],of.inputs[0]); t.links.new(mxx.outputs[0],mu.inputs[0]); t.links.new(mu.outputs[0],ex.inputs[0]); t.links.new(ex.outputs[0],su.inputs[1]); t.links.new(su.outputs[0],mx.inputs[0]); t.links.new(a,mx.inputs[1]); t.links.new(e.outputs[0],mx.inputs[2]); t.links.new(mx.outputs[0],o.inputs[0])
def window(x,z,w,h,hdr,u,v,e,m,y=4.8,nx=2,nz=2,sill=True):
    for i in range(nx+1): box(x-w/2+w*i/nx,y,z,.34,.5,h,m)
    for j in range(nz+1): box(x,y,z-.15+h*j/nz,w+.3,.44,.32,m)
    if sill: box(x,y-.55,z-.45,w+1.4,1.6,.32,m)
    view(x-w/2,x+w/2,z,z+h,y+.05,hdr,u,v,e)
def shelf(x,z,w,m,y=3.7,d=2.4,br=None):
    box(x,y,z,w,d,.36,m,.06); [box(x+a*(w/2-1),y+.7,z-1,.3,.9,1,br or C('#2a2a2c',.5,.6)) for a in(-1,1)]
def giftbox(x,y,z,w,d,h,c,rib,r=0):
    m=T('fabric_pattern_05',5,tint=c,val=1.4,sat=.2,rough=.45); Q=C(rib,.35,coat=.4); a=rad(r); box(x,y,z,w,d,h,m,.04,rot=(0,0,a)); box(x,y,z-.002,w+.04,.32,h+.03,Q,.01,rot=(0,0,a),along=0); box(x,y,z-.002,.32,d+.04,h+.03,Q,.01,rot=(0,0,a),along=1)
    for i in range(6): t=i*pi/3+a; tube([(x,y,z+h),(x+.55*cos(t),y+.55*sin(t),z+h+.55),(x+.75*cos(t+.4),y+.75*sin(t+.4),z+h+.25),(x,y,z+h+.03)],.07,Q)
def start(hdr,rot,st,cam,at,fov,ev=0,fs=0,focus=None,look='AgX - Medium High Contrast'):
    global sc; bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; r=sc.render; c=sc.cycles; r.engine='CYCLES'
    r.resolution_x=W_; r.resolution_y=W_*5//8; r.image_settings.file_format='PNG'; c.samples=SPP; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.adaptive_threshold=.02; c.max_bounces=6; c.diffuse_bounces=3; c.glossy_bounces=3; c.transmission_bounces=6; c.transparent_max_bounces=12; c.sample_clamp_indirect=6; c.caustics_reflective=c.caustics_refractive=False; r.use_persistent_data=False
    sc.view_settings.view_transform='AgX'; sc.view_settings.look=look; sc.view_settings.exposure=ev
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; t=w.node_tree; e=t.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(f'{D}/hdr/{hdr}_1k.exr'); m=t.nodes.new('ShaderNodeMapping'); q=t.nodes.new('ShaderNodeTexCoord'); m.inputs['Rotation'].default_value[2]=rad(rot); t.links.new(q.outputs['Generated'],m.inputs[0]); t.links.new(m.outputs[0],e.inputs[0]); b=t.nodes['Background']; t.links.new(e.outputs[0],b.inputs[0]); b.inputs[1].default_value=st
    cd=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',cd); sc.collection.objects.link(o); o.location=cam; o.rotation_euler=(Vector(at)-Vector(cam)).to_track_quat('-Z','Y').to_euler(); cd.angle=rad(fov); cd.clip_end=2000; sc.camera=o
    if fs: cd.dof.use_dof=True; cd.dof.aperture_fstop=fs; cd.dof.focus_distance=(Vector(focus or at)-Vector(cam)).length; cd.sensor_width=36
    return sc
_T={}
def T(n,size=10,rough=None,tint=None,bump=1,coat=0,metal=0,val=1,sat=1):
    """материал от снимана текстура; size = колко дм покрива едно повторение"""
    k=(n,size,rough,tint,bump,coat,metal,val,sat)
    if k in _T: return _T[k]
    f=os.listdir(D+'/tex'); g=lambda *s:next((D+'/tex/'+x for q in s for x in sorted(f) if x.startswith(n+'_'+q)),None)
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; uv=t.nodes.new('ShaderNodeUVMap'); mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/size,1/size,1); t.links.new(uv.outputs[0],mp.inputs[0])
    if n in VG: mp.inputs['Rotation'].default_value[2]=pi/2
    def im(p,cs):
        x=t.nodes.new('ShaderNodeTexImage'); x.image=bpy.data.images.load(p,check_existing=True); x.image.colorspace_settings.name=cs; t.links.new(mp.outputs[0],x.inputs[0]); return x.outputs[0]
    c=im(g('diff','col'),'sRGB')
    if val!=1 or sat!=1: h=t.nodes.new('ShaderNodeHueSaturation'); h.inputs['Value'].default_value=val; h.inputs['Saturation'].default_value=sat; t.links.new(c,h.inputs['Color']); c=h.outputs[0]
    if tint: x=t.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; t.links.new(c,x.inputs[6]); x.inputs[7].default_value=(*[(int(tint[i:i+2],16)/255)**2.2 for i in(1,3,5)],1); c=x.outputs[2]
    t.links.new(c,b.inputs['Base Color'])
    if rough is not None: b.inputs['Roughness'].default_value=rough
    elif g('rough'): t.links.new(im(g('rough'),'Non-Color'),b.inputs['Roughness'])
    if bump and g('nor_gl'): nm=t.nodes.new('ShaderNodeNormalMap'); nm.inputs[0].default_value=bump; t.links.new(im(g('nor_gl'),'Non-Color'),nm.inputs[1]); t.links.new(nm.outputs[0],b.inputs['Normal'])
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.15; b.inputs['Metallic'].default_value=metal; _T[k]=m; return m
def C(h,rough=.5,metal=0,emit=0,trans=0,coat=0):
    k=(h,rough,metal,emit,trans,coat)
    if k in _T: return _T[k]
    m=bpy.data.materials.new(h); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; c=(*[(int(h[i:i+2],16)/255)**2.2 for i in(1,3,5)],1); b.inputs['Base Color'].default_value=c; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Transmission Weight'].default_value=trans; b.inputs['Coat Weight'].default_value=coat
    if emit: b.inputs['Emission Color'].default_value=c; b.inputs['Emission Strength'].default_value=emit
    _T[k]=m; return m
def add(bm,m,smooth=False,bev=0,seg=3):
    me=bpy.data.meshes.new('g'); bm.normal_update(); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('g',me); sc.collection.objects.link(o); me.materials.append(m)
    if smooth or bev: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.harden_normals=True; b.limit_method='ANGLE'
    return o
def box(x,y,z,w,d,h,m,bev=.06,rot=(0,0,0),along=None):
    """x,y център; z дъно. Жилката върви по най-дългата страна (или along)"""
    S=(w,d,h); L=along if along is not None else S.index(max(S)); bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); uv=bm.loops.layers.uv.new('UV0'); a,b=R.random()*7,R.random()*7
    for f in bm.faces:
        n=max(range(3),key=lambda i:abs(f.normal[i])); ax=[i for i in range(3) if i!=n]
        if ax[1]==L: ax.reverse()
        for l in f.loops: p=[l.vert.co[i]*S[i] for i in range(3)]; l[uv].uv=(p[ax[0]]+a*9,p[ax[1]]+b*9)
    for v in bm.verts: v.co=Vector([v.co[i]*S[i] for i in range(3)])
    o=add(bm,m,bev=min(bev,min(S)*.4)); o.location=(x,y,z+h/2); o.rotation_euler=rot; return o
def plane(x0,x1,y0,y1,z,m,n=1,hf=None,wall=None):
    """хоризонтална равнина или стена (wall=y: x0..x1, z от y0 до y1)"""
    bm=bmesh.new(); uv=bm.loops.layers.uv.new('UV0'); V=[[bm.verts.new((x0+(x1-x0)*i/n,wall,y0+(y1-y0)*j/n) if wall is not None else (x0+(x1-x0)*i/n,y0+(y1-y0)*j/n,z+(hf(x0+(x1-x0)*i/n,y0+(y1-y0)*j/n) if hf else 0))) for j in range(n+1)] for i in range(n+1)]
    for i in range(n):
        for j in range(n):
            f=bm.faces.new((V[i][j],V[i+1][j],V[i+1][j+1],V[i][j+1]))
            for l in f.loops: c=l.vert.co; l[uv].uv=(c.x,c.z if wall is not None else c.y)
    return add(bm,m,smooth=n>1)
def lathe(p,m,x,y,z,s=1,seg=48,rot=(0,0,0)):
    bm=bmesh.new(); uv=bm.loops.layers.uv.new('UV0'); V=[[bm.verts.new((r*cos(i*2*pi/seg),r*sin(i*2*pi/seg),h)) for i in range(seg)] for r,h in p]
    for a in range(len(p)-1):
        for i in range(seg):
            f=bm.faces.new((V[a][i],V[a][(i+1)%seg],V[a+1][(i+1)%seg],V[a+1][i]))
            for l,(u,v) in zip(f.loops,((i,a),(i+1,a),(i+1,a+1),(i,a+1))): l[uv].uv=(u/seg*p[v][0]*0+u/seg*6,p[v][1])
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); o=add(bm,m,smooth=True); o.location=(x,y,z); o.scale=(s,)*3; o.rotation_euler=rot; return o
def cyl(x,y,z,r,h,m,rot=(0,0,0),bev=.03): o=lathe([(0,0),(r-bev,0),(r,bev),(r,h-bev),(r-bev,h),(0,h)],m,x,y,z,rot=rot); return o
def tube(P,r,m,cyc=False):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=4; s=c.splines.new('NURBS'); s.points.add(len(P)-1); s.order_u=3; s.use_endpoint_u=True; s.use_cyclic_u=cyc
    for q,p in zip(s.points,P): q.co=(*p,1)
    o=bpy.data.objects.new('t',c); sc.collection.objects.link(o); c.materials.append(m); return o
def cloth(x0,x1,z0,z1,y,m,amp=.35,waves=9,ph=0):   # перде
    n=140; bm=bmesh.new(); uv=bm.loops.layers.uv.new('UV0'); V=[[bm.verts.new((x0+(x1-x0)*i/n,y+amp*sin(i/n*waves*2*pi+ph+.5*sin(j*.35))*(.55+.45*j/14)+.1*sin(i*.9),z1+(z0-z1)*j/14)) for j in range(15)] for i in range(n+1)]
    for i in range(n):
        for j in range(14):
            f=bm.faces.new((V[i][j+1],V[i+1][j+1],V[i+1][j],V[i][j]))
            for l,(a,b) in zip(f.loops,((i,j+1),(i+1,j+1),(i+1,j),(i,j))): l[uv].uv=(a/n*(x1-x0)*1.6,V[a][b].co.z)
    return add(bm,m,smooth=True)
def area(loc,at,e,s,c='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=s; l.color=[(int(c[i:i+2],16)/255)**2.2 for i in(1,3,5)]
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(at)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def sun(rx,rz,e,ang=1.5,c='#fff2dc'):
    l=bpy.data.lights.new('s','SUN'); l.energy=e; l.angle=rad(ang); l.color=[(int(c[i:i+2],16)/255)**2.2 for i in(1,3,5)]; o=bpy.data.objects.new('s',l); sc.collection.objects.link(o); o.rotation_euler=(rad(rx),0,rad(rz)); return o
def point(loc,e,c='#ffd9a0',r=.3):
    l=bpy.data.lights.new('p','POINT'); l.energy=e; l.shadow_soft_size=r; l.color=[(int(c[i:i+2],16)/255)**2.2 for i in(1,3,5)]; o=bpy.data.objects.new('p',l); sc.collection.objects.link(o); o.location=loc; return o
_M={}
def model(k):
    if k not in _M:
        with bpy.data.libraries.load(f'{D}/n/{k}.blend') as (a,b): b.objects=[k]
        _M[k]=b.objects[0].data
    return _M[k]
def dims(k,s=None,r=(0,0,0)):
    """размерите след завъртане: ширина, дълбочина, височина и отместване до дъното и центъра"""
    s=s or KAT[k][2]; b=ROT.get(k,(0,0,0)); e=(Euler([rad(a) for a in r]).to_matrix()@Euler([rad(a) for a in b]).to_matrix()); me=model(k); st=max(1,len(me.vertices)//4000); P=[e@me.vertices[i].co for i in range(0,len(me.vertices),st)]
    lo=[min(p[i] for p in P)*s for i in range(3)]; hi=[max(p[i] for p in P)*s for i in range(3)]; return [hi[i]-lo[i] for i in range(3)],[(hi[i]+lo[i])/2 for i in range(2)]+[lo[2]],e,s
def put(k,x,y,z,s=None,r=(0,0,0),hang=False,track=False):
    """слага модел: центриран в x,y, дъно на z; hang: горният край е на z"""
    d,c,e,s=dims(k,s,r); o=bpy.data.objects.new(k,model(k)); sc.collection.objects.link(o); o.rotation_euler=e.to_euler(); o.scale=(s,)*3
    o.location=(x-c[0],y-c[1],(z-d[2] if hang else z)-c[2])
    if track: objs[k]=o
    return o
def drop(x,y,top,w=.5,dp=.5):
    """най-високата повърхност под точката, гледана от top"""
    dg=bpy.context.evaluated_depsgraph_get(); h=[]
    for a,b in((0,0),(-.33,0),(.33,0),(0,-.33),(0,.33)):
        q=sc.ray_cast(dg,Vector((x+a*w,y+b*dp,top)),Vector((0,0,-1)))
        if q[0]: h.append(q[1].z)
    return max(h) if h else 0
def fall(k,x,y,top,s=None,r=(0,0,0),sink=.01):
    d=dims(k,s,r)[0]; bpy.context.view_layer.update(); return put(k,x,y,drop(x,y,top,d[0],d[1])-sink,s,r)
def spot(x,y,top,w,dp):
    """премества леко предмета, за да стъпи на равно, а не върху декора"""
    dg=bpy.context.evaluated_depsgraph_get(); C=[]
    def z(a,b):
        q=sc.ray_cast(dg,Vector((a,b,top)),Vector((0,0,-1)),distance=60); return q[1].z if q[0] else -9
    for i in range(-5,6):
        for j in range(-5,6):
            a,b=x+i*.22,y+j*.22; Z=[z(a+u*w,b+v*dp) for u in(-.46,-.23,0,.23,.46) for v in(-.42,0,.42)]; C.append((a,b,Z[7],max(Z),math.hypot(i,j)*.22,sum(q<Z[7]-.4 for q in Z)/15))
    near=[c for c in C if c[4]<.8]; lv=max(near,key=lambda c:(sum(abs(c[2]-d[2])<.3 for d in near)-20*(c[2]<-5)))[2]
    b=min(C,key=lambda c:abs(c[2]-lv)*3*(abs(c[2]-lv)>.35)+max(0,c[3]-c[2]-.08)*4+c[5]*2.5+c[4]*.35); return b[0],b[1],b[3],b[3]-b[2]
def place(pool,S,H=(),hangers=(),seed=0,rots={}):
    """S: места (x,y,горе,макс.ширина,макс.височина[,завъртане]); H: места за окачване (x,y,горен край,макс.височина,макс.ширина); hangers: кои може да висят"""
    n0=len(S); S=[s for s in S if seen(s[0],s[1],drop(s[0],s[1],s[2]),s[3]*.8,min(s[4],2.4)*.8)]; H=[h for h in H if seen(h[0],h[1],h[2]-h[3]*.7,h[4]*.6,h[3]*.6)]; print('места',n0,'в кадър',len(S),'предмети',len(pool))
    q=random.Random(500+seed*77+LAY*13); pool=list(pool); bpy.context.view_layer.update(); hs=list(H); q.shuffle(hs); left=[]; hh=[k for k in pool if k in hangers]; q.shuffle(hh)
    hh.sort(key=lambda k:-dims(k,None,rots.get(k,(0,0,0)))[0][2]); done=set()
    for k in hh:
        d=dims(k,None,rots.get(k,(0,0,0)))[0]; c=[h for h in hs if h[3]>=d[2]*.97 and h[4]>=d[0]*.97]
        if not c: continue
        h=min(c,key=lambda h:h[3]+q.random()*1.2); hs.remove(h); put(k,h[0],h[1]-d[1]/2,h[2],None,rots.get(k,(0,0,0)),hang=True,track=True); done.add(k)
    rest=[k for k in pool if k not in done]; q.shuffle(rest); L=lambda k:LIE.get(k,(0,0,0)); D3={k:dims(k,None,L(k))[0] for k in rest}; rest.sort(key=lambda k:-max(D3[k][0],D3[k][2])); free=list(S)
    for k in rest:
        w,dd,h=D3[k]; c=[s for s in free if s[3]>=w*.98 and s[4]>=h*.98]
        if c: lo=min(s[3]*s[4] for s in c); s=q.choice([s for s in c if s[3]*s[4]<=lo*1.9]); f=1
        elif free: s=max(free,key=lambda s:min(s[3]/w,s[4]/h,1)); f=min(s[3]/w,s[4]/h,1)
        else: print('НЯМА МЯСТО',k); continue
        alt=[s]+sorted([t for t in free if t is not s and t[3]>=w*.9 and t[4]>=h*.9],key=lambda t:t[3]*t[4])[:6]; best=None; bpy.context.view_layer.update(); l=L(k); j=q.uniform(-14,14)
        for t in alt:     # първото място, на което стъпва стабилно
            ff=min(t[3]/w,t[4]/h,1) if t is s else 1; sz=KAT[k][2]*ff; r=(l[0],l[1],l[2]+(t[5] if len(t)>5 else 0)+j); dg=dims(k,sz,r)[0]; p=spot(t[0],t[1],t[2],dg[0],dg[1])
            if best is None or p[3]<best[0][3]-.05: best=(p,t,sz,r,ff)
            if p[3]<.4: break
        (x,y,z,g),s,sz,r,f=best; free.remove(s); put(k,x,y,z-.01-min(g,.12)*.6,sz,r,track=True)
        if f<.75: print('смален',k,round(f,2))
        if g>.45: print('виси',k,round(g,2))
    print('места свободни',len(free),'закачени',len(done)); return free
PANO=False
class turned:
    """каквото се направи вътре за стената отпред, се завърта на ъгъл a около центъра на стаята"""
    def __init__(s,a): s.a=a
    def __enter__(s): s.b=set(bpy.data.objects.keys())
    def __exit__(s,*e):
        bpy.context.view_layer.update(); m=Matrix.Rotation(rad(s.a),4,'Z')
        for o in bpy.data.objects:
            if o.name not in s.b: o.matrix_world=m@o.matrix_world
        bpy.context.view_layer.update()
def tslots(L,a): c,s=cos(rad(a)),sin(rad(a)); return [(x*c-y*s,x*s+y*c,t,w,h,a) for x,y,t,w,h in L]
def pano(z):
    global PANO; PANO=True; sc.render.resolution_y=W_//2; c=sc.camera; c.location=(0,0,z); c.rotation_euler=(pi/2,0,0); c.data.dof.use_dof=False; c.data.type='PANO'
    h=c.data if hasattr(c.data,'panorama_type') else c.data.cycles; h.panorama_type='EQUIRECTANGULAR'
def seen(x,y,z,w,h,m=.012):
    if PANO: return True
    from bpy_extras.object_utils import world_to_camera_view as v
    bpy.context.view_layer.update(); P=[v(sc,sc.camera,Vector((x+a*w/2,y,z+b*h))) for a in(-1,1) for b in(0,1)]; return all(m<p.x<1-m and m<p.y<1-m for p in P)
def view(x0,x1,z0,z1,y,hdr,u=.3,v=.42,e=2.6):
    """гледка през прозорец: изрез от снимана панорама"""
    m=bpy.data.materials.new('view'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(f'{D}/hdr/{hdr}_1k.exr'); i.interpolation='Cubic'; k=t.nodes.new('ShaderNodeEmission'); k.inputs[1].default_value=e; o=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(i.outputs[0],k.inputs[0]); t.links.new(k.outputs[0],o.inputs[0])
    p=plane(x0,x1,z0,z1,0,m,wall=y); w=.13
    for l in p.data.uv_layers[0].data: l.uv=(u+(l.uv[0]-x0)/(x1-x0)*w,v+(l.uv[1]-z0)/(z1-z0)*w*2*(z1-z0)/(x1-x0))
    return p
def books(x0,x1,y,z,h,seed=1,cols=('#7a2f2b','#2f4a5c','#8a6a35','#3f5a42','#5a3a58','#b9a98a','#23304a','#9a4f32'),lean=True):
    q=random.Random(seed); x=x0
    while x<x1:
        w=q.uniform(.22,.5); H=h*q.uniform(.72,1); d=q.uniform(1.3,1.7); c=q.choice(cols); a=.12 if lean and q.random()<.08 else 0
        o=box(x+w/2,y,z,w*.94,d,H,T('hessian_230',3,tint=c,val=1.9,sat=.3,rough=.7),.03,rot=(0,a,0),along=2); box(x+w/2,y+.05,z+.05,w*.7,d-.04,H-.06,C('#e9e0c8',.9),0,rot=(0,a,0))
        if q.random()<.6: [box(x+w/2,y-d/2-.004,z+H*t,w*.9,.02,.05,C('#c9a24a',.3,1),0) for t in(.16,.8)]
        x+=w+(.12 if a else 0)
def mess(keys,x0,x1,y0,y1,top,n,avoid=(),gap=.9,seed=3,rz=180,scale=(.9,1.1),lim=None):
    """дребни вещи за фон, без да закриват местата на предметите"""
    q=random.Random(seed); P=[]; i=0; av=[a for a in avoid if abs(a[2]-top)<4]
    for _ in range(n*60):
        if len(P)>=n: break
        k=keys[i%len(keys)]; s=KAT[k][2]*q.uniform(*scale); w=dims(k,s)[0]; r=max(w[0],w[1])/2; x,y=q.uniform(x0,x1),q.uniform(y0,y1)
        if any((x-a)**2+(y-b)**2<(r+c)**2*.8 for a,b,c in P): continue
        if any((x-a[0])**2+(y-a[1])**2<(r+min(a[3],a[4])*.42)**2 for a in av) or any(abs(x-a[0])<r+.5 and 0<a[1]-y<w[2]*1.6 for a in av): continue
        if not seen(x,y,drop(x,y,top),w[0]*.6,w[2]*.6): continue
        if lim and drop(x,y,top,w[0],w[1])>lim(x,y): continue
        P.append((x,y,r)); fall(k,x,y,top,s,(0,0,q.uniform(-rz,rz))); i+=1
def render():
    bpy.context.view_layer.update()
    if IDS:
        c=sc.cycles; c.samples=1; c.use_denoising=False; c.use_adaptive_sampling=False; c.pixel_filter_type='BOX'; c.filter_width=.01; c.max_bounces=0; sc.view_settings.view_transform='Raw'; sc.view_settings.look='None'; sc.view_settings.exposure=0; sc.camera.data.dof.use_dof=False
        def flat(v):
            m=bpy.data.materials.new('f'); m.use_nodes=True; n=m.node_tree.nodes; n.clear(); e=n.new('ShaderNodeEmission'); e.inputs[0].default_value=(*v,1); o=n.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(e.outputs[0],o.inputs[0]); return m
        blk=flat((0,0,0)); own={o.name:flat(((i%8+1)/10,(i//8+1)/10,1)) for i,o in enumerate(objs.values())}
        for o in list(bpy.data.objects):
            if o.type=='LIGHT': bpy.data.objects.remove(o); continue
            if o.type not in('MESH','CURVE') or not o.users_scene: continue
            if o.get('glass'): bpy.data.objects.remove(o); continue
            if o.data.users>1: o.data=o.data.copy()
            m=own.get(o.name,blk); n=len(o.data.materials)
            if not n: o.data.materials.append(m)
            for j in range(n): o.data.materials[j]=m
        t=sc.world.node_tree; t.nodes['Background'].inputs[1].default_value=0; json.dump(list(objs),open(OUT+'.json','w'))
    B=os.environ.get('BORD')      # само част от кадъра: ляво,долу,дясно,горе (дялове)
    if B: r=sc.render; r.use_border=True; r.border_min_x,r.border_min_y,r.border_max_x,r.border_max_y=map(float,B.split(','))
    sc.render.filepath=OUT; bpy.ops.render.render(write_still=True)
