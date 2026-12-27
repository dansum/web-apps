"""Събира всичко за играта: python pack.py <папка с рендерите> <изходна папка>"""
import sys,json,os,ast
from PIL import Image
src,out=sys.argv[1:3]; here=os.path.dirname(os.path.abspath(__file__))
t=open(here+'/items.py').read(); names={k.arg:k.value.value for k in ast.parse(t[t.index('ITEMS=dict('):]).body[0].value.keywords}
A=Image.new('RGBA',(160*8,160*8))
for i,k in enumerate(names): A.paste(Image.open(f'{src}/ic/{k}.png').convert('RGBA').resize((160,160),Image.LANCZOS),(i%8*160,i//8*160))
A.save(out+'/ikonki.webp',quality=88,method=6)
sp=[json.load(open(f'{src}/{v}.json')) for v in('v0','v1','ov0','ov1','kv0','kv1')]   # таван 1-2, остров 1-2, космос 1-2
by=[os.path.getsize(f'{out}/{f}.webp') for f in('tavan-1','tavan-2','ostrov-1','ostrov-2','kosmos-1','kosmos-2')]
d=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
rows=lambda s:'{\n'+',\n'.join(f'{k}:{d(v)}' for k,v in s.items())+'\n}'
open(out+'/predmeti.js','w').write('// имена на предметите; SPOTS: a=видима площ, c=център, b=рамка (дялове от картинката)\n'+f'const NAMES={rows(names)};\nconst SPOTS=[{",".join(map(rows,sp))}];\nconst BYTES={by};\n')
print(by,os.path.getsize(out+'/ikonki.webp'),[sum(v is not None and v['a']>=30 for v in s.values()) for s in sp])
