import warnings;warnings.filterwarnings('ignore')
import pyarrow.parquet as pq, shapely, numpy as np, json, re
from shapely.ops import transform
from pyproj import Transformer
from rasterio.features import rasterize
from rasterio.transform import from_bounds as tfb
from rasterio.warp import transform_bounds
B=(27.896,43.198,27.930,43.214); mb=transform_bounds('EPSG:4326','EPSG:3857',*B); W,H=1513,977; T=tfb(*mb,W,H)
to_m=Transformer.from_crs(4326,32635,always_xy=True).transform
to_w=Transformer.from_crs(4326,3857,always_xy=True).transform
v18,v25,loss=[np.load(f's2/{n}.npy') for n in ['v18','v25','loss']]
bld=pq.read_table('ov-building.parquet').to_pylist()
pl=pq.read_table('ov-place.parquet').to_pylist()
land=pq.read_table('ov-land.parquet').to_pylist()
inside=lambda g: B[0]<g.centroid.x<B[2] and B[1]<g.centroid.y<B[3]
edu_pl=[]
for r in pl:
  c=(r['basic_category'] or '')
  if c in ('preschool','day_care_preschool','elementary_school','high_school','place_of_learning','school') and r['names']:
    n=r['names']['primary']
    if re.search(r'(?i)(училищ|гимназ|СУ|ОУ|ДГ|ЦДГ|градина|ясла|ПМГ|ПГ|school|СОУ|колеж)',n) and not re.search(r'(?i)(автошкола|шофьор|езиков|dance|music|pole|art|школа|курс|academy|академ|clubs?|клуб|занимал|center|център|uroci|уроци|випуск|faculty|ltd|بلغاريا)',n):
      edu_pl.append((shapely.from_wkb(r['geometry']),n,c))
trees=[];rows=[]
for r in land:
  g=shapely.from_wkb(r['geometry'])
  if r['class']=='tree': trees.append(g)
  elif r['class']=='tree_row': rows.append(g)
trees_m=[transform(to_m,g) for g in trees]; rows_m=[transform(to_m,g) for g in rows]
out=[]
for r in bld:
  if r['subtype']!='education' and r['class'] not in ('school','kindergarten'): continue
  if r['class']=='university': continue
  g=shapely.from_wkb(r['geometry'])
  if not inside(g): continue
  gm=transform(to_m,g)
  name=r['names']['primary'] if r['names'] else None
  if not name:
    best=None
    kg=r['class']=='kindergarten'
    for p,n,c in edu_pl:
      if kg!=bool(re.search(r'(?i)(ДГ|градина|ясла)',n)): continue
      d=transform(to_m,p).distance(gm)
      if d<80 and (best is None or d<best[0]): best=(d,n)
    name=best[1] if best else None
  kind='kindergarten' if (r['class']=='kindergarten' or (name and re.search(r'(?i)(ДГ|градина|ясла)',name))) else 'school'
  if not name: name='Детска градина (без име в картата)' if kind=='kindergarten' else 'Училище (без име в картата)'
  name=name.replace('"СОУ "','СОУ "').replace('""','"')
  if name and re.search(r'(?i)университет',name): continue
  h=r['height'] or (r['num_floors']*3.2 if r['num_floors'] else None)
  dists=sorted(t.distance(gm.exterior) if not gm.contains(t) else 0 for t in trees_m)
  near=[(i,t.distance(gm)) for i,t in enumerate(trees_m) if t.distance(gm)<=5]
  rown=sum(1 for t in rows_m if t.distance(gm)<=5)
  ring=transform(to_w,g).buffer(12).difference(transform(to_w,g))
  m=rasterize([ring],out_shape=(H,W),transform=T).astype(bool)
  n=m.sum()
  gr18=float(v18[m].mean()) if n else 0; gr25=float(v25[m].mean()) if n else 0; ls=float(loss[m].mean()) if n else 0
  out.append(dict(name=name, kind=kind, h=h, floors=r['num_floors'], osm=r['id'],
    poly=[[round(y,6),round(x,6)] for x,y in g.exterior.coords] if g.geom_type=='Polygon' else [[round(y,6),round(x,6)] for x,y in max(g.geoms,key=lambda q:q.area).exterior.coords],
    trees5=len(near), lat=round(g.centroid.y,6), lon=round(g.centroid.x,6), near=round(dists[0],1) if dists else None, rows5=rown, area=round(gm.area),
    g18=round(gr18*100), g25=round(gr25*100), lost=round(ls*100)))
for o in sorted(out,key=lambda o:-o['trees5']): print(o['kind'][:4],o['name'],o['h'],o['trees5'],o['near'],o['rows5'],o['g18'],o['g25'],o['lost'],o['area'])
tr=[[round(t.y,6),round(t.x,6)] for t in trees]
rw=[[[round(y,6),round(x,6)] for x,y in g.coords] for g in rows if g.geom_type=='LineString']
json.dump(dict(bounds=[[B[1],B[0]],[B[3],B[2]]],buildings=out,trees=tr,rows=rw),open('s2/data.json','w'),ensure_ascii=False,separators=(',',':'))
