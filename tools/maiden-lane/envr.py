import bpy,numpy as np,time
from scene import *
P=[p for p in parts() if not p['who']]; obs=build(P); sc=bpy.context.scene
c=bpy.data.cameras.new('p'); c.type='PANO'; c.panorama_type='EQUIRECTANGULAR'; o=bpy.data.objects.new('p',c); o.location=(0,0,1.32); o.rotation_euler=(np.pi/2,0,0); sc.collection.objects.link(o); sc.camera=o
sc.render.resolution_x,sc.render.resolution_y=1024,512; sc.cycles.samples=96; sc.cycles.use_denoising=True; sc.render.image_settings.file_format='OPEN_EXR'; sc.render.filepath='/home/claude/work/env.exr'; bpy.ops.render.render(write_still=True)
im=bpy.data.images.load('/home/claude/work/env.exr'); a=np.zeros(1024*512*4,np.float32); im.pixels.foreach_get(a); np.save('env.npy',a.reshape(512,1024,4)[...,:3]); print('env ok')
