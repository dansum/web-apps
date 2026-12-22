#!/usr/bin/env python3
"""Дървета от ЕдноДърво до 25 м от училище или детска градина в центъра на София -> deca.json
    python3 deca.py docs/otgore near-ids.json
near-ids.json: публичният слой ednodarvo:points + височината от страницата на дървото. Лиценз CC BY-SA 4.0."""
import sys, json, math, os, re
from shapely.geometry import Polygon, Point
OUT = sys.argv[1]
T = json.load(open(sys.argv[2]))
B = json.load(open(os.path.join(OUT, 'data-sofia.json')))['buildings']
k = math.cos(math.radians(42.695)) * 111320
xy = lambda lo, la: ((lo - 23.32) * k, (la - 42.695) * 111320)
G = [(i, b, Polygon([xy(p[1], p[0]) for p in b['poly']])) for i, b in enumerate(B) if b['kind'] in ('school', 'kindergarten')]
res = []
for u, v in T.items():
    q = Point(xy(float(v['lon']), float(v['lat'])))
    d, i, b = min(((g.distance(q), i, b) for i, b, g in G), key=lambda t: t[0])
    if d > 25: continue
    h = float(v['h'].replace(',', '.')) if v['h'] else None
    cr = v['p']['biometry_crown_diameter'] if h else None   # без височина короната е 1 м по подразбиране
    lvl = 'nodata' if not h else 'crown' if cr / 2 >= d else 'fall' if h >= d else 'far'
    res.append(dict(id=u, lat=float(v['lat']), lon=float(v['lon']), sp=v['sp'] or ((re.search(r'род: (.+?) \(', v['txt']) or [None, None])[1]), h=h, crown=cr, dist=round(d, 1), lvl=lvl,
                    health=v['p']['has_characteristics'] == 1, b=i, name=b['name'], addr=b.get('addr'), kind=b['kind']))
O = dict(crown=0, fall=1, far=2, nodata=3)
res.sort(key=lambda r: (O[r['lvl']], -(r['h'] or 0)))
json.dump(res, open(os.path.join(OUT, 'deca.json'), 'w'), ensure_ascii=False, indent=1)
for r in res: print(r['lvl'], r['h'], r['crown'], r['dist'], r['sp'], r['health'], '|', r['name'], r['addr'])

# Сигналите от подробните снимки (10 сгради) и от ЕдноДърво влизат и в картата на началната страница
SC = json.load(open(os.path.join(OUT, 'showcase.json')))['buildings']
for c in ('sofia', 'varna', 'byala'):
    p = os.path.join(OUT, f'data-{c}.json'); d = json.load(open(p))
    for b in d['buildings']: b.pop('hi', None); b.pop('ed', None)
    for x in SC:
        if x['id'].startswith(c + '-'): d['buildings'][int(x['id'].split('-')[1])]['hi'] = round(x['over_m2'])
    if c == 'sofia':
        for r in res:
            if r['lvl'] in ('crown', 'fall'): d['buildings'][r['b']]['ed'] = d['buildings'][r['b']].get('ed', 0) + 1
    json.dump(d, open(p, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(c, 'за оглед', sum(bool(b.get('hi') or b.get('ed') or b['trees5'] or b['rows5'] or b['lost'] >= 5) for b in d['buildings']))
