import bpy,numpy as np,time,pickle,sys
from scene import *
import scipy.sparse as sp
def smooth_(x,F,k):
    if not k: return x
    e=np.array([(a,c) for f in F for a,c in zip(f,f[1:]+f[:1])]); A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(x),len(x))).tocsr(); A=((A+A.T)>0).astype(np.float32); d=np.maximum(np.asarray(A.sum(1)).ravel(),1)[:,None]
    for _ in range(k): x=.5*x+.5*(A@x)/d
    return x
P=parts(); P.sort(key=lambda p:(p['mat']=='skin',p['who'] is None))
for p in P:
    if p['key'] in('r_rug',): p['U1']=p['U']
T0=time.time(); obs=build(P,bake=True); sc=bpy.context.scene; sc.render.bake.margin=6; sc.render.bake.use_clear=True
SK={'glass','pane','street','wick'}; res={}
sc.cycles.samples=320
for p in P:
    if p['mat'] in SK or p['key'] not in obs or p['U1']: continue
    o=obs[p['key']]; me=o.data; a=me.color_attributes.new('L','FLOAT_COLOR','POINT'); me.color_attributes.active_color=a
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
    sc.cycles.samples=160 if p['mat'] in('skin','wax') else 192
    bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},target='VERTEX_COLORS')
    x=np.zeros(len(me.vertices)*4,np.float32); me.color_attributes['L'].data.foreach_get('color',x); res[p['key']]=x.reshape(-1,4)[:,:3]; res[p['key']]=smooth_(res[p['key']],p['F'],2 if p['who'] and p['mat'] not in('hair',) else 1 if p['mat'] in('curtain','seat') else 0); print(p['key'],len(me.vertices),res[p['key']].mean(0).round(3),round(time.time()-T0),flush=True)
pickle.dump(res,open('vbake.pkl','wb'))
# env panorama without people, from above the table
ppl=[obs[p['key']] for p in P if p['who'] and p['key'] in obs]
