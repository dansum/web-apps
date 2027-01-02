import bpy,numpy as np,pickle
from scene import *
P=parts()
for p in P:
    if p['mat']=='hair': p['md']=dict(c=(.3,.25,.2),r=.6)
obs=build(P,bake=True); sc=bpy.context.scene; sc.cycles.samples=72; r={}
for p in P:
    if p['mat']!='hair': continue
    o=obs[p['key']]; me=o.data; a=me.color_attributes.new('L','FLOAT_COLOR','POINT'); me.color_attributes.active_color=a; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
    bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},target='VERTEX_COLORS'); x=np.zeros(len(me.vertices)*4,np.float32); me.color_attributes['L'].data.foreach_get('color',x); r[p['key']]=x.reshape(-1,4)[:,:3]; print(p['key'],r[p['key']].mean(0),flush=True)
pickle.dump(r,open('vhair.pkl','wb'))
