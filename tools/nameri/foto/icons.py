"""Иконки за списъка от снимани модели: FOTO=<папка> python icons.py <изходна папка> <ключ>…"""
import sys,os
KEYS=sys.argv[2:]; O=os.path.abspath(sys.argv[1]); sys.argv=['i','0','x','160','16']
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from fotolib import *; import fotolib as F
sc=start('studio_small_08' if os.path.exists(D+'/hdr/studio_small_08_1k.exr') else 'white_home_studio',40,.9,(0,-6,1.9),(0,0,.5),30); F.sc=sc
sc.render.resolution_y=160; sc.render.film_transparent=True; sc.render.image_settings.color_mode='RGBA'; sc.camera.data.type='ORTHO'; area((-2.5,-4,4),(0,0,.4),230,3,'#fff1dc'); area((3,-3,2),(0,0,.4),70,3,'#dfe8ff')
UP=dict(LIE); [UP.pop(k,None) for k in list(UP)]; UP.update(moneta=(-10,0,0),kniga=(-10,0,0),vilitsa=(0,60,0),lazhitsa=(0,-60,0),otvertka=(0,60,0),klyuch2=(0,55,0),magnifier=(0,-35,0),metla=(0,30,0),mech=(0,35,0),fenerche=(0,30,0),lopata=(0,30,0),tigan=(40,0,0),kroasan=(25,0,0),pero=(0,30,0),brambar=(50,0,0),kalinka=(35,0,0),peperuda=(40,0,0),zhaba=(15,0,0),svitak=(20,0,0),riba=(0,0,0),nozhitsa=(55,0,0),tikso=(50,0,0),gnezdo=(25,0,0),zvezda=(60,0,0),shapka=(10,0,0),bradva=(0,25,0),lak=(0,20,0),rakavitsi=(70,0,0))
ROT.update(tochilka=(0,60,0),magnifier=(90,0,0))
for k in KEYS:
    d,c,e,s=dims(k,1,UP.get(k,(0,0,0))); o=put(k,0,0,.5-d[2]/2,1,UP.get(k,(0,0,0))); sc.camera.data.ortho_scale=max(d[0],d[2]*.97+d[1]*.25)*1.08; sc.render.filepath=f'{O}/{k}.png'; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(o)
