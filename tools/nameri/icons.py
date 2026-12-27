"""Иконки на предметите за списъка: python icons.py <папка> [размер] [проби]"""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0] or '.')
from lib import *; import items, setup
out=sys.argv[1]; res=int(sys.argv[2]); spp=int(sys.argv[3])
sc=setup.reset(res,res,spp); sc.render.film_transparent=True
cam=setup.camera((0,-6,1.35),(0,0,.5)); cam.data.type='ORTHO'; cam.data.ortho_scale=1.24
setup.area((-2.5,-4,4),(0,0,.4),260,3,'#fff1dc'); setup.area((3,-3,2),(0,0,.4),90,3,'#cfe0ff'); setup.area((1,3,3),(0,0,.5),120,2,'#ffffff'); setup.world('#8f8a96',.9)
for k in items.ITEMS:
    e,obs=group(getattr(items,k),rot=(0,0,-.12))
    setup.fit(e,1.08); sc.render.filepath=f'{out}/{k}.png'; bpy.ops.render.render(write_still=True)
    for o in list(bpy.data.objects):
        if o.type in('MESH','CURVE','EMPTY'): bpy.data.objects.remove(o)
    REC.clear()
