"""Добавя фото картинките към играта: python pack.py <папка с fin/, ids/, ic/, idx.json, oc.jsonl> <docs/nameri>
Прави картинките .webp, иконките по картинка, foto.js и страницата с източниците."""
import sys,json,os,re,html
from PIL import Image,ImageEnhance
src,out=sys.argv[1:3]; here=os.path.dirname(os.path.abspath(__file__)); K=json.load(open(here+'/katalog.json')); SC=['kuhnya','staya','rabotilnitsa','lager','muzei']
NAME={k:v[1] for k,v in K.items()}; NAME.update(knigi='купчина книги',kana='бяла кана',chasha2='зелена чаша',kanche='бяла чаша',sandache='дървено сандъче',pozharogasitel='пожаро\u00adгасител',byust='бюст на царица',vaza='каменна ваза',kniga='отворена книга',konstat='черен кон',svesht='свещи')
SKIP={'koral','peshtera','palatka'}      # трудни за разпознаване от дете
HIDE={('rabotilnitsa','lopata'),('muzei','moai'),('lager','lak')}      # видими са, но се сливат с фона
d=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':')); sp=[]; by=[]; ico=[]; used={}
for s in SC:
    v=[json.load(open(f'{src}/ids/{s}-{l}.json')) for l in(0,1)]
    v=[{k:x for k,x in q.items() if x and x['a']>=8 and k not in SKIP and (s,k) not in HIDE} for q in v]; sp+=v
    ks=[k for k in v[0]|v[1] if any(q.get(k,{'a':0})['a']>=30 for q in v)]; ks+=[k for k in v[0]|v[1] if k not in ks]; assert len(ks)<=64; ico.append(ks); used.update({k:NAME[k] for k in ks})
    A=Image.new('RGBA',(128*8,128*8))
    for i,k in enumerate(ks): A.paste(Image.open(f'{src}/ic/{k}.png').convert('RGBA').resize((128,128),Image.LANCZOS),(i%8*128,i//8*128))
    A.save(f'{out}/ikonki-{s}.webp',quality=86,method=6)
    for l in(0,1):
        p=f'{out}/{s}-{l+1}.webp'; f=f'{src}/fin/{s}-{l}.png'
        if os.path.exists(f): im=ImageEnhance.Contrast(Image.open(f).convert('RGB')).enhance(1.04); im.save(p,quality=82,method=6)
        by.append(os.path.getsize(p))
    print(s,[sum(x['a']>=30 for x in q.values()) for q in v],by[-2:],os.path.getsize(f'{out}/ikonki-{s}.webp'))
    names=[NAME[k] for k in ks]; dup={n for n in names if names.count(n)>1}; assert not dup,dup
rows=lambda s:'{\n'+',\n'.join(f'{k}:{d(v)}' for k,v in s.items())+'\n}'
open(out+'/foto.js','w').write('// фотореалистичните картинки; прави се от tools/nameri/foto/pack.py\n'+f'Object.assign(NAMES,{rows(used)});\nSPOTS.push({",".join(map(rows,sp))});\nBYTES.push(...{by});\n// ред на иконките във всеки ikonki-*.webp\nconst ICONS={d(ico)};\n')
# източници
I={x[0]:x for x in json.load(open(src+'/idx.json'))}; OC={}
for l in open(src+'/oc.jsonl'): o=json.loads(l); OC[o['uid']]=o
t=''.join(open(f'{here}/{s}.py').read() for s in SC); R=[]
for k,(s,*_) in K.items():
    if not re.search(rf'(?<!\w){k}(?!\w)',t): continue
    if s.startswith('gso:'): R.append((s[4:].replace('_',' '),'Google Research','https://research.google/blog/scanned-objects-by-google-research-a-dataset-of-3d-scanned-common-household-items/','by'))
    elif s in I: x=I[s]; R.append((x[1],x[7],x[8],x[6]))
    else: o=OC[s]; assert o['license']=='CC-BY-4.0',o['license']; R.append((o['title'],o['authors'],o['source_url'],'by'))
assert all(r[3] in('by','cc0') for r in R)
R=sorted(set(R),key=lambda r:(r[1].lower(),r[0].lower())); L={'by':('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/deed.bg'),'cc0':('CC0','https://creativecommons.org/publicdomain/zero/1.0/deed.bg')}; e=html.escape
tr='\n'.join(f'<tr><td><a href="{e(u)}">{e(n)}</a></td><td>{e(a)}</td><td><a href="{L[l][1]}">{L[l][0]}</a></td></tr>' for n,a,u,l in R)
open(out+'/iztochnitsi.html','w').write(f'''<!DOCTYPE html>
<html lang="bg"><head><meta charset="utf-8"><title>Намери съкровищата – източници</title><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="../favicon.svg">
<style>@font-face{{font-family:Lato;src:url(fonts/lato-regular.woff2) format("woff2");font-weight:400}}@font-face{{font-family:Lato;src:url(fonts/lato-bold.woff2) format("woff2");font-weight:700}}
body{{margin:0 auto;max-width:900px;padding:20px 16px;font:17px/1.5 Lato,system-ui,sans-serif;background:#fffaf0;color:#2b1810}}h1{{font-size:28px;line-height:1.15}}a{{color:#7a2e12}}table{{width:100%;border-collapse:collapse;font-size:15px}}th,td{{text-align:left;padding:6px 8px;border-bottom:1px solid #e3d5bb;overflow-wrap:anywhere;vertical-align:top}}th{{background:#fff3da}}th:last-child,td:last-child{{white-space:nowrap}}</style></head><body>
<p><a href="./">Към играта</a></p><h1>Източници на снимките и моделите</h1>
<p>Кухнята, детската стая, работилницата, лагерът и музеят са сглобени на компютър от 3D модели, повечето от които са заснети от истински предмети. Моделите са от Objaverse (Sketchfab) и Google Scanned Objects (© 2020 Google LLC). Променили сме размера и положението им, намалили сме детайлите и сме ги осветили наново.</p>
<p>Снимките на материалите и на околната среда са от <a href="https://polyhaven.com">Poly Haven</a>, с лиценз CC0. Авторите на моделите не са свързани с играта и не я препоръчват. Търговските марки върху някои предмети са на техните собственици.</p>
<table><thead><tr><th>Модел</th><th>Автор</th><th>Лиценз</th></tr></thead><tbody>
{tr}
</tbody></table><script src="../consent.js" defer></script></body></html>
'''); print('източници',len(R))
# миниатюри за избора на картинка
M=Image.new('RGB',(4*320,2*200))
for i,s in enumerate(['tavan','ostrov','kosmos']+SC): M.paste(Image.open(f'{out}/{s}-1.webp').convert('RGB').resize((320,200),Image.LANCZOS),(i%4*320,i//4*200))
M.save(out+'/miniatyuri.webp',quality=82,method=6)
