# Снимките по години за страницата „Строеж“ (пуска се в работна папка с gl-sofia.json; прави и stroezh.json)
import sys,json,math,os;sys.path.insert(0,'/home/user/web-apps/tools/otgore');import hires
from PIL import Image
LEAFY=[(14035,'2017-08'),(18820,'2018-10'),(44710,'2022-06'),(17632,'2023-08'),(52930,'2024-05'),(49999,'2025-07'),(63116,'2026-09')]
gl=json.load(open('gl-sofia.json'))
O='/home/user/web-apps/docs/otgore/img/stroezh';os.makedirs(O,exist_ok=True)
meta={}
for i in [59,40,20]:
    x=gl[i];r=50;dl=r/111320;do=r/(111320*math.cos(math.radians(x['lat'])))
    meta[i]=dict(lat=x['lat'],lon=x['lon'],frames=[])
    for rel,d in LEAFY:
        im,_=hires.crop(x['lat']-dl,x['lon']-do,x['lat']+dl,x['lon']+do,19,rel)
        im=im.resize((300,300));f=f's{i}-{d}.jpg';im.save(f'{O}/{f}',quality=82);meta[i]['frames'].append([d,f])
json.dump(meta,open('stroezh.json','w'),indent=1)
W=Image.new('RGB',(7*302,3*302),'white')
for k,i in enumerate(meta):
    for j,(d,f) in enumerate(meta[i]['frames']):
        W.paste(Image.open(f'{O}/{f}'),(j*302,k*302))
W.save('chk/stroezh.jpg',quality=80)
