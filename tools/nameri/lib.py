"""Малка библиотека за моделиране с bpy: x надясно, z нагоре, камерата гледа от -y."""
import bpy, bmesh, math, random
from math import pi, sin, cos
from mathutils import Vector
REC=[]; _m={}
def hexc(h):
    h=h.lstrip('#'); h=h if len(h)==6 else ''.join(c*2 for c in h); f=lambda v:(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4)
    return tuple(f(int(h[i:i+2],16)/255) for i in(0,2,4))+(1,)
def mat(c,rough=.45,metal=0,trans=0,emit=0,tex=None,coat=0):
    k=(c,rough,metal,trans,emit,tex,coat)
    if k in _m: return _m[k]
    m=bpy.data.materials.new(str(len(_m))); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; col=hexc(c)
    b.inputs['Base Color'].default_value=col; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    b.inputs['Transmission Weight'].default_value=trans; b.inputs['Coat Weight'].default_value=coat
    if emit: b.inputs['Emission Color'].default_value=col; b.inputs['Emission Strength'].default_value=emit
    if tex:
        tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); ns=n.new('ShaderNodeTexNoise'); mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'
        oi=n.new('ShaderNodeObjectInfo'); ad=n.new('ShaderNodeVectorMath'); ad.operation='ADD'; sc=n.new('ShaderNodeVectorMath'); sc.operation='SCALE'; sc.inputs[0].default_value=(31,17,23)
        l.new(oi.outputs['Random'],sc.inputs['Scale']); l.new(tc.outputs['Object'],ad.inputs[0]); l.new(sc.outputs[0],ad.inputs[1]); l.new(ad.outputs[0],mp.inputs[0]); l.new(mp.outputs[0],ns.inputs['Vector'])
        s={'woodx':(.5,7,7),'woodz':(7,7,.5),'woody':(7,.5,7),'cloth':(16,16,16),'sand':(5,5,5),'rock':(.9,.9,1.6),'paint':(2,2,2)}[tex]
        mp.inputs['Scale'].default_value=s; ns.inputs['Detail'].default_value=6; ns.inputs['Distortion'].default_value=.6 if 'wood' in tex else 0
        k1,k2={'cloth':(.7,1.2),'sand':(.86,1.08),'rock':(.55,1.25),'paint':(.8,1.12)}.get(tex,(.42,1.35))
        rp=n.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position=.33; rp.color_ramp.elements[1].position=.68
        rp.color_ramp.elements[0].color=[min(1,v*k1) for v in col[:3]]+[1]; rp.color_ramp.elements[1].color=[min(1,v*k2) for v in col[:3]]+[1]
        l.new(ns.outputs['Fac'],rp.inputs[0])
        hs=n.new('ShaderNodeHueSaturation'); mr=n.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=.72 if 'wood' in tex else .95; mr.inputs['To Max'].default_value=1.2 if 'wood' in tex else 1.05
        l.new(oi.outputs['Random'],mr.inputs['Value']); l.new(mr.outputs[0],hs.inputs['Value']); l.new(rp.outputs[0],hs.inputs['Color']); l.new(hs.outputs[0],b.inputs['Base Color'])
        bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.35; bp.inputs['Distance'].default_value=.03; l.new(ns.outputs['Fac'],bp.inputs['Height']); l.new(bp.outputs[0],b.inputs['Normal'])
        n.remove(mx)
    _m[k]=m; return m
def M(c,**k): return c if isinstance(c,bpy.types.Material) else mat(c,**k)
def gold(c='#f2b632'): return mat(c,.22,1)
def steel(c='#cfd8e0'): return mat(c,.22,1)
def gls(c='#dff4ff'): return mat(c,.03,0,.95)
def wood(c='#8a5530',d='x'): return mat(c,.6,tex='wood'+d)
def _add(o,loc=(0,0,0),rot=(0,0,0),sc=(1,1,1)):
    bpy.context.scene.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; o.scale=sc; REC.append(o); return o
def _mesh(bm,m,smooth=True,**k):
    me=bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free()
    if smooth: me.shade_smooth()
    for x in(m if isinstance(m,(list,tuple)) else [m]): me.materials.append(M(x))
    return _add(bpy.data.objects.new('o',me),**k)
def box(x,y,z,sx,sy,sz,m,bev=.04,rot=(0,0,0)):
    """център x,y; z е долният край"""
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=(sx,sy,sz),verts=bm.verts)
    b=min(bev,min(sx,sy,sz)*.45)
    if b>0: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=b,segments=2,profile=.5,affect='EDGES')
    return _mesh(bm,m,False,loc=(x,y,z+sz/2),rot=rot)
def sph(x,y,z,r,m,sc=(1,1,1),rot=(0,0,0),seg=32):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=seg//2,radius=r); return _mesh(bm,m,loc=(x,y,z),sc=sc,rot=rot)
def lathe(prof,m,loc=(0,0,0),rot=(0,0,0),sc=(1,1,1),seg=40,gores=None,sm=False):
    """prof=[(r,z)...]; sm=изглажда профила; gores=списък материали за вертикални ивици"""
    if sm:
        P=[prof[0],*prof,prof[-1]]; q=[]
        for i in range(1,len(P)-2):
            for t in(0,.25,.5,.75): q.append(tuple(max(0,.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)) for a,b,c,d in zip(*P[i-1:i+3])))
        prof=q+[prof[-1]]
    bm=bmesh.new(); rows=[]
    for r,z in prof: rows.append([bm.verts.new((max(r,1e-4)*cos(2*pi*i/seg),max(r,1e-4)*sin(2*pi*i/seg),z)) for i in range(seg)])
    for a,b in zip(rows,rows[1:]):
        for i in range(seg):
            f=bm.faces.new((a[i],a[(i+1)%seg],b[(i+1)%seg],b[i]))
            if gores: f.material_index=int(i*gores/seg)%2
    o=_mesh(bm,m,loc=loc,rot=rot,sc=sc)
    md=o.modifiers.new('e','EDGE_SPLIT'); md.split_angle=math.radians(50); return o
def cyl(x,y,z,r,h,m,rot=(0,0,0),r2=None,bev=.02,seg=40):
    r2=r if r2 is None else r2; b=min(bev,h*.4,r*.4)
    return lathe([(0,0),(r-b,0),(r,b),(r2,h-b),(max(r2-b,0),h),(0,h)],m,(x,y,z),rot,seg=seg)
def torus(x,y,z,R,r,m,rot=(pi/2,0,0),sc=(1,1,1),arc=1,a0=0):
    n=48; return tube([(R*cos(a0+2*pi*arc*i/n),R*sin(a0+2*pi*arc*i/n),0) for i in range(n+(arc<1))],r,m,(x,y,z),rot,sc,cyc=arc>=1,smooth=False)
def tube(pts,r,m,loc=(0,0,0),rot=(0,0,0),sc=(1,1,1),cyc=False,smooth=True,taper=None):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; c.use_fill_caps=True; c.resolution_u=10
    s=c.splines.new('BEZIER' if smooth else 'POLY')
    P=s.bezier_points if smooth else s.points; P.add(len(pts)-1)
    for i,(p,q) in enumerate(zip(P,pts)):
        if smooth: p.co=q; p.handle_left_type=p.handle_right_type='AUTO'
        else: p.co=(*q,1)
        if taper: p.radius=taper[i]
    s.use_cyclic_u=cyc; s.use_smooth=True; c.materials.append(M(m)); return _add(bpy.data.objects.new('t',c),loc,rot,sc)
def ext(pts,d,m,y=0,bev=.03,smooth=False,loc=(0,0,0),rot=(0,0,0),holes=(),sc=(1,1,1)):
    """контур в равнината x-z, дебелина d, лице към камерата"""
    c=bpy.data.curves.new('e','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=max(d/2-bev,.001) if bev else d/2; c.bevel_depth=bev; c.bevel_resolution=3; c.resolution_u=10
    for q in [pts,*holes]:
        s=c.splines.new('BEZIER' if smooth else 'POLY'); P=s.bezier_points if smooth else s.points; P.add(len(q)-1)
        for p,(a,b) in zip(P,q):
            if smooth: p.co=(a,b,0); p.handle_left_type=p.handle_right_type='AUTO'
            else: p.co=(a,b,0,1)
        s.use_cyclic_u=True
    c.materials.append(M(m)); e=_add(bpy.data.objects.new('e',c)); e.rotation_euler=(pi/2,0,0); e.location=(0,y,0)
    if any(loc) or any(rot) or sc!=(1,1,1):
        p=_add(bpy.data.objects.new('p',None),loc,rot,sc); e.parent=p
    return e
def disc(x,y,z,r,h,m,**k): return cyl(x,y,z,r,h,m,rot=(pi/2,0,0),**k)   # кръг с лице към камерата, расте към -y
def group(f,loc=(0,0,0),rot=(0,0,0),s=1,flat=None):
    """изпълнява f() и връзва всичко създадено към един празен обект"""
    n=len(REC); f(); new=REC[n:]
    e=bpy.data.objects.new('g',None); bpy.context.scene.collection.objects.link(e)
    for o in new:
        if o.parent is None: o.parent=e
    e.location=loc; e.rotation_euler=rot; e.scale=(s,)*3; del REC[n:]; REC.append(e); return e,new
