import bpy,numpy as np,time
from scene import *
P=parts()
for p in P:
    if p['key']=='r_rug': p['U1']=p['U']
T0=time.time(); obs=build(P,bake=True); sc=bpy.context.scene; sc.render.bake.margin=8
for nm,keys,res,spp in(('table',['r_tabletop'],896,72),('rug',['r_rug'],512,64),('shell',['r_floor','r_wall','r_ceiling'],1408,48)):
    im=bpy.data.images.new(nm,res,res,float_buffer=True,alpha=False); im.colorspace_settings.name='Non-Color'; sc.cycles.samples=spp
    bpy.ops.object.select_all(action='DESELECT'); first=True
    for k in keys:
        o=obs[k]; o.data.uv_layers.active=o.data.uv_layers['lm']; nt=o.data.materials[0].node_tree; n=nt.nodes.new('ShaderNodeTexImage'); n.image=im; nt.nodes.active=n
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; sc.render.bake.use_clear=first; first=False
        bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},target='IMAGE_TEXTURES')
    a=np.zeros(res*res*4,np.float32); im.pixels.foreach_get(a); np.save(f'lm_{nm}.npy',a.reshape(res,res,4)[:,:,:3]); print(nm,round(time.time()-T0),flush=True)
