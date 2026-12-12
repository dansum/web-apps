#!/usr/bin/env python3
"""Прави снимките и данните за страниците „10 сгради“, „Подробен пример“ и „Зеленина“.

Пуска се в работна папка, в която има out/data-<град>.json (от build.py) и gl-<град>.json (от greenloss.py):
    python3 showcase.py /път/до/docs/otgore
Изборът на сгради и места е направен на око по снимките (виж BUILDINGS и PLACES).
"""
import sys, os, json, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hires

OUT = sys.argv[1]
WB = {int(k): v['itemTitle'][-11:-1] for k, v in json.load(open('wb.json')).items()}

# 10 сгради с корона върху или плътно до покрива (проверени на око)
BUILDINGS = ['sofia:126', 'varna:20', 'sofia:49', 'sofia:92', 'sofia:17', 'varna:1', 'varna:2', 'sofia:14', 'varna:23', 'varna:15']
# 10 места с изчезнала зеленина: (град, номер в gl-<град>.json)
PLACES = [('sofia', 0), ('sofia', 4), ('sofia', 16), ('sofia', 26), ('sofia', 43), ('sofia', 60),
          ('varna', 1), ('varna', 4), ('varna', 15), ('varna', 12)]


def save(im, path, size=640):
    im = im.copy()
    im.thumbnail((size, size))
    im.save(path, quality=84)
    return im.size


def buildings():
    os.makedirs(os.path.join(OUT, 'img', 'sgradi'), exist_ok=True)
    res = []
    for k in BUILDINGS:
        c, i = k.split(':')
        b = json.load(open(f'out/data-{c}.json'))['buildings'][int(i)]
        rel = hires.LEAFY[c]
        r, img, pts, over, roof = hires.analyse(b['poly'], 19, pad_m=22, release=rel)
        slug = f'{c}-{i}'
        save(img, os.path.join(OUT, 'img', 'sgradi', slug + '.jpg'))
        ov = hires.overlay(img, pts, over, over_col=(40, 170, 225))
        wh = save(ov, os.path.join(OUT, 'img', 'sgradi', slug + '-a.jpg'))
        lat = sum(p[0] for p in b['poly']) / len(b['poly'])
        lon = sum(p[1] for p in b['poly']) / len(b['poly'])
        res.append(dict(id=slug, city=c, name=b['name'], kind=b['kind'], h=b['h'], area=b['area'],
                        lat=round(lat, 5), lon=round(lon, 5), over_m2=float(r['over_m2']), over_pct=float(r['over_pct']),
                        ring3_pct=int(r['ring3_pct']), mpp=r['mpp'], wb=WB[rel], wh=list(wh),
                        trees5=b['trees5'], g18=b['g18'], g25=b['g25']))
        print(k, b['name'], r)
    return res


def places():
    os.makedirs(os.path.join(OUT, 'img', 'zelenina'), exist_ok=True)
    res = []
    for n, (c, j) in enumerate(PLACES, 1):
        x = json.load(open(f'gl-{c}.json'))[j]
        r = max(x['h'], x['w']) / 2 + 30
        dl = r / 111320
        do = r / (111320 * math.cos(math.radians(x['lat'])))
        box = (x['lat'] - dl, x['lon'] - do, x['lat'] + dl, x['lon'] + do)
        old, _ = hires.crop(*box, 19, hires.OLD[c])
        new, _ = hires.crop(*box, 19, hires.LEAFY[c])
        new = new.resize(old.size)
        vo, vn = hires.veg_mask_adaptive(old), hires.veg_mask_adaptive(new)
        loss = vo & ~ndimage.binary_dilation(vn, iterations=6)
        loss = ndimage.binary_opening(loss, iterations=3)
        lab, k = ndimage.label(loss)
        if k:
            sz = ndimage.sum(loss, lab, range(1, k + 1))
            loss = np.isin(lab, np.where(sz * hires.m_per_px(x['lat'], 19) ** 2 >= 20)[0] + 1)
        m2 = round(float(loss.sum()) * hires.m_per_px(x['lat'], 19) ** 2)
        edge = loss & ~ndimage.binary_erosion(loss, iterations=2)
        a = np.asarray(new).copy()
        a[loss] = (0.65 * a[loss] + 0.35 * np.array([179, 38, 30])).astype(np.uint8)
        a[edge] = (179, 38, 30)
        slug = f'{n:02d}-{c}'
        save(old, os.path.join(OUT, 'img', 'zelenina', slug + '-old.jpg'))
        wh = save(Image.fromarray(a), os.path.join(OUT, 'img', 'zelenina', slug + '-new.jpg'))
        save(new, os.path.join(OUT, 'img', 'zelenina', slug + '-new-raw.jpg'))
        res.append(dict(id=slug, city=c, lat=x['lat'], lon=x['lon'], m2=m2,
                        old=WB[hires.OLD[c]], new=WB[hires.LEAFY[c]], wh=list(wh)))
        print(slug, x, m2)
    return res


if __name__ == '__main__':
    data = dict(buildings=buildings(), places=places())
    json.dump(data, open(os.path.join(OUT, 'showcase.json'), 'w'), ensure_ascii=False, indent=1)
