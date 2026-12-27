from lib import *
def reset(w,h,spp):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.samples=spp; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.adaptive_threshold=.03
    c.max_bounces=7; c.transparent_max_bounces=6; c.caustics_reflective=c.caustics_refractive=False; c.sample_clamp_indirect=4; s.render.use_persistent_data=True
    s.render.resolution_x=w; s.render.resolution_y=h; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; return s
def look(o,t): o.rotation_euler=(Vector(t)-Vector(o.location)).to_track_quat('-Z','Y').to_euler()
def camera(loc,t,lens=50):
    d=bpy.data.cameras.new('c'); d.lens=lens; o=bpy.data.objects.new('c',d); bpy.context.scene.collection.objects.link(o); o.location=loc; look(o,t); bpy.context.scene.camera=o; return o
def area(loc,t,p,size,c):
    d=bpy.data.lights.new('a','AREA'); d.energy=p; d.size=size; d.color=hexc(c)[:3]; o=bpy.data.objects.new('a',d); bpy.context.scene.collection.objects.link(o); o.location=loc; look(o,t); return o
def point(loc,p,c,r=.15):
    d=bpy.data.lights.new('p','POINT'); d.energy=p; d.shadow_soft_size=r; d.color=hexc(c)[:3]; o=bpy.data.objects.new('p',d); bpy.context.scene.collection.objects.link(o); o.location=loc; return o
def world(c,s):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=hexc(c); b.inputs[1].default_value=s
def fit(e,size):
    """центрира предмета пред камерата"""
    bpy.context.view_layer.update(); P=[o.matrix_world@Vector(c) for o in kids(e) if o.type!='EMPTY' for c in o.bound_box]
    lo=[min(p[i] for p in P) for i in range(3)]; hi=[max(p[i] for p in P) for i in range(3)]; s=size/max(hi[0]-lo[0],hi[2]-lo[2]); e.scale=(s,)*3; e.location=(-(lo[0]+hi[0])/2*s,0,.5-(lo[2]+hi[2])/2*s)
def kids(e): return [e,*e.children_recursive]
