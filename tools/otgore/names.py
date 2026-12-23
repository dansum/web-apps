#!/usr/bin/env python3
"""Допълва име и адрес на всяка сграда от OpenStreetMap (Nominatim, обратно търсене по координати).
    python3 names.py docs/otgore names-cache.json
Записва в data-<град>.json: name (ако липсва), addr, osm_name. Една заявка на 2 сек. (правилата на Nominatim).
Името се приема само ако видът на обекта в OSM отговаря на вида на сградата."""
import sys, json, os, time, urllib.request, urllib.parse
from shapely.geometry import Polygon

OUT, CACHE = sys.argv[1], sys.argv[2]
C = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
OK = {'kindergarten': {'kindergarten', 'childcare'}, 'school': {'school', 'university', 'college', 'music_school', 'language_school'},
      'hospital': {'hospital', 'clinic', 'doctors'}}


def rev(lat, lon):
    k = f'{lat:.6f},{lon:.6f}'
    if k not in C:
        q = urllib.parse.urlencode(dict(format='jsonv2', lat=f'{lat:.6f}', lon=f'{lon:.6f}', zoom=18, addressdetails=1,
                                        extratags=1, namedetails=1, **{'accept-language': 'bg'}))
        r = urllib.request.Request('https://nominatim.openstreetmap.org/reverse?' + q, headers={'User-Agent': 'otgore-research-script/0.5'})
        C[k] = json.load(urllib.request.urlopen(r, timeout=30))
        json.dump(C, open(CACHE, 'w'), ensure_ascii=False)
        time.sleep(2)
    return C[k]


for city in ('byala', 'varna', 'sofia'):
    p = os.path.join(OUT, f'data-{city}.json')
    d = json.load(open(p))
    n = a = 0
    for b in d['buildings']:
        c = Polygon([(x[1], x[0]) for x in b['poly']]).representative_point()
        r = rev(c.y, c.x)
        ad = r.get('address', {})
        road, no = ad.get('road') or ad.get('pedestrian') or ad.get('square'), ad.get('house_number')
        b['addr'] = ', '.join(x for x in [road, '№ ' + no if road and no else None] if x) or None
        b['quarter'] = ad.get('suburb') or ad.get('quarter') or ad.get('neighbourhood')
        b['osm_name'] = r.get('name') if r.get('type') in OK.get(b['kind'], ()) else None
        if 'без име' in b['name'] and b['osm_name']:
            b['name'] = b['osm_name']; n += 1
        a += bool(b['addr'])
    json.dump(d, open(p, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(city, len(d['buildings']), 'нови имена', n, 'с адрес', a, 'още без име', sum('без име' in b['name'] for b in d['buildings']))
