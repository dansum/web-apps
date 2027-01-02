import pickle,sys,numpy as np,bpy,time
from geo import *
from prev import reset
for n in sys.argv[1:] or ['hamilton','jefferson','madison']:
    o,m=pickle.load(open(f'c_{n}.pkl','rb')); D={x['name']:x for x in o}; c=D['coat']; t0=time.time()
    reset(); sc=bpy.context.scene
    def mk(nm,V,F):
        me=bpy.data.meshes.new(nm); me.from_pydata([(v[0],-v[2],v[1]) for v in V],[],[list(f) for f in F]); ob=bpy.data.objects.new(nm,me); sc.collection.objects.link(ob); return ob
    S,Q,_=cc([list(f) for f in c['F']],len(c['V'])); V=S@c['V']; W=S@c['W']; pin=np.clip(S@c['pin'],0,1); U=ccuv(c['U'])
    col=mk('col',D['collider']['V'],D['collider']['F']); bpy.context.view_layer.objects.active=col; col.modifiers.new('c','COLLISION'); col.collision.thickness_outer=.002; col.collision.cloth_friction=8
    ob=mk('coat',V,Q); g=ob.vertex_groups.new(name='p')
    for i,p in enumerate(pin):
        if p>0: g.add([i],float(p),'REPLACE')
    md=ob.modifiers.new('cl','CLOTH'); s=md.settings; s.quality=7; s.mass=.25; s.tension_stiffness=18; s.compression_stiffness=18; s.shear_stiffness=6; s.bending_stiffness=2.2; s.vertex_group_mass='p'; s.pin_stiffness=1; s.shrink_min=-.03; s.air_damping=2
    md.collision_settings.distance_min=.002; md.collision_settings.use_self_collision=False; md.point_cache.frame_end=32
    for f in range(1,33): sc.frame_set(f)
    dg=bpy.context.evaluated_depsgraph_get(); e=ob.evaluated_get(dg).data; X=np.zeros(len(e.vertices)*3); e.vertices.foreach_get('co',X); X=X.reshape(-1,3); X=np.stack([X[:,0],X[:,2],-X[:,1]],1)
    d=np.linalg.norm(X-V,axis=1); print(n,len(X),'moved mean %.4f max %.4f'%(d.mean(),d.max()),round(time.time()-t0,1))
    X=np.where((d>.06)[:,None],V,X)
    import scipy.sparse as sp
    e_=np.array([(a,b_) for f in Q for a,b_ in zip(f,f[1:]+f[:1])]); A_=sp.coo_matrix((np.ones(len(e_)),(e_[:,0],e_[:,1])),(len(X),len(X))).tocsr(); A_=((A_+A_.T)>0).astype(float); dg_=np.asarray(A_.sum(1)).ravel()[:,None]; bd=np.zeros(len(X),bool); bd[[v for l in boundary(Q) for v in l]]=1
    for it in range(4): X=np.where(bd[:,None],X,.45*X+.55*(A_@X)/dg_)
    c.update(V=X,F=Q,U=U,W=W); pickle.dump((o,m),open(f'd_{n}.pkl','wb'))
