"""Подготвя моделите: един обект, най-дълга страна 1, дъно в нулата, текстури до 1024 px. python prep.py <папка> <i> <n>
<папка>/m/*.glb -> <папка>/n/*.blend и преглед <папка>/o/*.png (камерата гледа отпред и леко отгоре)"""
import bpy,sys,os,math,json
from mathutils import Vector
D,i,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); K=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/katalog.json')); only=sys.argv[4:]
for k in (only or sorted(K)[i::n]):
    out=f'{D}/n/{k}.blend'
    if os.path.exists(out) and not only: continue
    try:
        bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; bpy.ops.import_scene.gltf(filepath=f'{D}/m/{k}.glb'); bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
        N=[]
        for o in list(s.objects):
            if o.type!='MESH' or o.hide_render or o.name.startswith('Icosphere'): continue
            me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg); me.transform(o.matrix_world); 
            if o.matrix_world.determinant()<0: me.flip_normals()
            N.append(bpy.data.objects.new(k,me))
        for o in list(s.objects): bpy.data.objects.remove(o)
        for o in N: s.collection.objects.link(o); o.select_set(True)
        bpy.context.view_layer.objects.active=N[0]
        for o in N:       # общо име на UV слоя, за да не се губи при сливането
            for j,u in enumerate(o.data.uv_layers): u.name=f'UV{j}'
        if len(N)>1: bpy.ops.object.join()
        o=bpy.context.view_layer.objects.active; o.name=k
        for m in o.data.materials:
            if m and m.use_nodes:
                for nd in m.node_tree.nodes:
                    if nd.type=='UVMAP' and nd.uv_map: 
                        q=[c for c in nd.uv_map if c.isdigit()]; nd.uv_map='UV'+(q[-1] if q and int(q[-1])<len(o.data.uv_layers) else '0')
        f=len(o.data.polygons)
        if f>90000: d=o.modifiers.new('d','DECIMATE'); d.ratio=90000/f; bpy.ops.object.modifier_apply(modifier='d')
        P=[v.co for v in o.data.vertices]; a=Vector([min(p[q] for p in P) for q in(0,1,2)]); b=Vector([max(p[q] for p in P) for q in(0,1,2)]); S=1/max(b-a)
        c=Vector(((a.x+b.x)/2,(a.y+b.y)/2,a.z))
        for v in o.data.vertices: v.co=(v.co-c)*S
        for im in bpy.data.images:
            if im.size[0] and max(im.size)>1024: r=1024/max(im.size); im.scale(max(1,int(im.size[0]*r)),max(1,int(im.size[1]*r)))
            if im.size[0]: im.pack()
        bpy.data.libraries.write(out,{o},compress=True)
        s.render.engine='CYCLES'; s.cycles.samples=16; s.cycles.use_denoising=True; s.render.resolution_x=s.render.resolution_y=200; s.render.threads_mode='FIXED'; s.render.threads=1; s.view_settings.view_transform='AgX'
        w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[1].default_value=1.1; w.node_tree.nodes['Background'].inputs[0].default_value=(.85,.9,1,1)
        l=bpy.data.lights.new('s','SUN'); l.energy=3; l.angle=.2; q=bpy.data.objects.new('s',l); s.collection.objects.link(q); q.rotation_euler=(.8,.3,.4)
        cd=bpy.data.cameras.new('c'); cd.type='ORTHO'; cd.ortho_scale=1.5; q=bpy.data.objects.new('c',cd); s.collection.objects.link(q); s.camera=q; q.rotation_euler=(math.radians(72),0,0); z=(b.z-a.z)*S/2; q.location=Vector((0,0,z))+q.rotation_euler.to_matrix()@Vector((0,0,6))
        s.render.filepath=f'{D}/o/{k}.png'; bpy.ops.render.render(write_still=True); print('ОК',k,f,[round(x,2) for x in (b-a)*S],flush=True)
    except Exception as e: print('ГРЕШКА',k,str(e)[:150],flush=True)
