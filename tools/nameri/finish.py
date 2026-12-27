"""Подреждане на предметите по местата им и рендер. Общо за всички сцени."""
from lib import *
import json,items,setup
objs={}
hangs=['kite','balloon','umbrella','butterfly','bell','key','horseshoe','feather','sock','mitten','scissors','magnifier']
def place(S,H,seed,top):
    """S: места (x,y,z,мащаб,завъртане,наклон); H: висящи (x,y,z,мащаб); top(x,y): къде е вързан конецът; None: предметът лети"""
    lr=random.Random(seed); hs=lr.sample(hangs,len(H)); rest=[k for k in items.ITEMS if k not in hs]; lr.shuffle(rest)
    THIN={k:1.35 for k in 'key spoon brush pencil candle comb feather ring hammer carrot scissors trumpet guitar cherry glasses compass'.split()}
    for (x,y,z,s),k in zip(H,hs):
        e,_=group(getattr(items,k),(x,y,z),(0,0,lr.uniform(-.25,.25)),s*(1.2 if k in THIN else 1)); objs[k]=e; top and tube([(x,y,z+s*(1.14 if k in THIN else .95)),top(x,y)],.013,'#d9c9a0',smooth=False)
    for (x,y,z,s,r,t),k in zip(S,rest):
        e,_=group(getattr(items,k),(x,y,z),(t,lr.uniform(-.09,.09),r+lr.uniform(-.1,.1)),s*(THIN.get(k,1) if z<12 else 1)); objs[k]=e
def render(sc,OUT,IDS):
    """IDS=True прави кадър с плоски цветове за vis.py"""
    bpy.context.view_layer.update()
    if IDS:
        sc.cycles.samples=1; sc.cycles.use_denoising=False; sc.cycles.use_adaptive_sampling=False; sc.cycles.pixel_filter_type='BOX'; sc.cycles.filter_width=.01; sc.view_settings.view_transform='Raw'; sc.view_settings.look='None'; sc.view_settings.exposure=0; sc.cycles.max_bounces=0
        def flat(c):
            m=bpy.data.materials.new('f'); m.use_nodes=True; n=m.node_tree.nodes; n.clear(); e=n.new('ShaderNodeEmission'); e.inputs[0].default_value=(*c,1); o=n.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(e.outputs[0],o.inputs[0]); return m
        own={}
        for i,(k,e) in enumerate(objs.items()):
            m=flat(((i%8+1)/10,(i//8+1)/10,1))
            for o in setup.kids(e): own[o.name]=m
        blk=flat((0,0,0))
        for o in list(bpy.data.objects):
            if o.type=='LIGHT': bpy.data.objects.remove(o); continue
            if o.type in('MESH','CURVE'):
                if o.data.users>1: o.data=o.data.copy()
                n=max(1,len(o.data.materials))
                for j in range(n):
                    if j<len(o.data.materials): o.data.materials[j]=own.get(o.name,blk)
                    else: o.data.materials.append(own.get(o.name,blk))
        sc.world.node_tree.nodes['Background'].inputs[1].default_value=0
        json.dump(list(objs),open(OUT+'.json','w'))
    sc.render.filepath=OUT; bpy.ops.render.render(write_still=True)
