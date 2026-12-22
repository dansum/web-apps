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

# 10 сгради с корона над покрива (проверени на око след подравняване на очертанието)
BUILDINGS = ['sofia:126', 'sofia:49', 'sofia:17', 'varna:1', 'varna:23', 'varna:16', 'sofia:58', 'sofia:108', 'varna:2', 'sofia:14']
# Очертанието от картата е изместено спрямо снимката: колко метра на изток и на юг го местим, за да легне върху видимия покрив
SHIFT = {'varna:2': (0, 2.4), 'sofia:14': (0, 2.6)}
# Сигурност на измерването, преценена на око
SURE = {'sofia:126': 'средна', 'sofia:49': 'висока', 'sofia:17': 'висока', 'varna:1': 'висока', 'varna:23': 'висока', 'varna:16': 'средна',
        'sofia:58': 'висока', 'sofia:108': 'висока', 'varna:2': 'средна', 'sofia:14': 'ниска'}
# Правило за сигнала: площ над покрива (40+ м² = 2, 20–39 м² = 1) + 1, ако сградата е за деца или болни. 3 = Висок, 2 = Среден, 0–1 = Нисък
def level(m2, kind):
    return (2 if m2 >= 40 else 1 if m2 >= 20 else 0) + (kind != 'public')
# Къде на снимката гледаме за изчезнала зеленина (дял от ширината и височината): x0, y0, x1, y1. Извън тях има грешни петна по пътища и покриви
KEEP = {1: [(.3, .28, .76, .78)], 2: [(.3, .28, .61, .68)], 3: [(.4, .31, .77, .76)], 4: [(.35, .36, .64, .66)], 5: [(.16, .29, .7, .6)],
        6: [(.25, .44, .51, .57)], 7: [(.14, 0, .78, .66)], 8: [(.36, .36, .66, .6), (0, .08, .18, .3)], 9: [(.39, .35, .62, .62), (.4, .7, .55, .87)], 10: [(.26, .4, .64, .62)]}
# 10 места с изчезнала зеленина: (град, номер в gl-<град>.json)
PLACES = [('sofia', 0), ('sofia', 4), ('sofia', 16), ('sofia', 26), ('sofia', 43), ('sofia', 60),
          ('varna', 1), ('varna', 4), ('varna', 15), ('varna', 12)]


def save(im, path, size=640):
    im = im.copy()
    im.thumbnail((size, size))
    im.save(path, quality=84)
    return im.size


def near_info(c, poly):
    """Почистеното име и адрес от docs/otgore/data-<град>.json (по същото очертание)."""
    return next(x for x in json.load(open(os.path.join(OUT, f'data-{c}.json')))['buildings'] if x['poly'] == poly)


def shifted(poly, e, s):
    return [[a - s / 111320, o + e / (111320 * math.cos(math.radians(a)))] for a, o in poly]


def crowns(over, roof, mpp):
    """Отделните петна корона над покрива (близките до 2 м са едно): площ, колко навътре стигат и от коя страна са."""
    lab, n = ndimage.label(ndimage.binary_dilation(over, iterations=round(1 / mpp)))
    dist = ndimage.distance_transform_edt(roof) * mpp
    cy, cx = ndimage.center_of_mass(roof)
    res = []
    for i in range(1, n + 1):
        m = over & (lab == i)
        y, x = ndimage.center_of_mass(m)
        a = math.degrees(math.atan2(x - cx, cy - y)) % 360
        side = ['север', 'североизток', 'изток', 'югоизток', 'юг', 'югозапад', 'запад', 'северозапад'][int((a + 22.5) // 45) % 8]
        res.append(dict(m2=round(float(m.sum()) * mpp * mpp), deep=round(float(dist[m].max()), 1), side=side, px=(x, y)))
    return sorted(res, key=lambda q: -q['m2'])


def buildings():
    os.makedirs(os.path.join(OUT, 'img', 'sgradi'), exist_ok=True)
    res = []
    for k in BUILDINGS:
        c, i = k.split(':')
        b = json.load(open(f'out/data-{c}.json'))['buildings'][int(i)]
        rel = hires.LEAFY[c]
        info = near_info(c, b['poly'])
        poly = shifted(b['poly'], *SHIFT.get(k, (0, 0)))
        r, img, pts, over, roof = hires.analyse(poly, 19, pad_m=22, release=rel)
        slug = f'{c}-{i}'
        save(img, os.path.join(OUT, 'img', 'sgradi', slug + '.jpg'))
        ov = hires.overlay(img, pts, over, over_col=(40, 170, 225))
        spots = crowns(over, roof, r['mpp'])
        if k == 'sofia:126':   # „Подробен пример“: двете корони с номера
            d = ImageDraw.Draw(ov)
            for n, sp in enumerate(spots, 1):
                x, y = sp['px'][0] - 27, sp['px'][1]; d.ellipse((x - 11, y - 11, x + 11, y + 11), fill=(10, 42, 102), outline='white'); d.text((x - 3, y - 6), str(n), fill='white')
            save(img, os.path.join(OUT, 'img', 'sgradi', slug + '-big.jpg')); save(ov, os.path.join(OUT, 'img', 'sgradi', slug + '-full.jpg'))
        wh = save(ov, os.path.join(OUT, 'img', 'sgradi', slug + '-a.jpg'))
        lat = sum(p[0] for p in b['poly']) / len(b['poly'])
        lon = sum(p[1] for p in b['poly']) / len(b['poly'])
        res.append(dict(id=slug, city=c, name=info['name'], addr=info['addr'], noname=info.get('noname', 0), kind=b['kind'], h=b['h'], area=b['area'],
                        lat=round(lat, 5), lon=round(lon, 5), over_m2=float(r['over_m2']), over_pct=float(r['over_pct']),
                        ring3_pct=int(r['ring3_pct']), mpp=r['mpp'], wb=WB[rel], wh=list(wh), spots=[dict(m2=x['m2'], deep=x['deep'], side=x['side']) for x in spots], sure=SURE[k], lvl=level(float(r['over_m2']), b['kind']),
                        trees5=b['trees5'], g18=b['g18'], g25=b['g25']))
        print(k, info['name'], r, res[-1]['spots'])
    res.sort(key=lambda x: (-x['lvl'], -x['over_m2']))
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
        ok = np.zeros_like(loss); hh, ww = loss.shape
        for x0, y0, x1, y1 in KEEP[n]: ok[int(y0 * hh):int(y1 * hh), int(x0 * ww):int(x1 * ww)] = True
        loss &= ok
        m2 = round(float(loss.sum()) * hires.m_per_px(x['lat'], 19) ** 2)
        edge = loss & ~ndimage.binary_erosion(loss, iterations=2)
        a = np.asarray(new).copy()
        a[loss] = (0.65 * a[loss] + 0.35 * np.array([179, 38, 30])).astype(np.uint8)
        a[edge] = (179, 38, 30)
        slug = f'{n:02d}-{c}'
        save(old, os.path.join(OUT, 'img', 'zelenina', slug + '-old.jpg'))
        wh = save(Image.fromarray(a), os.path.join(OUT, 'img', 'zelenina', slug + '-new.jpg'))
        res.append(dict(id=slug, city=c, lat=x['lat'], lon=x['lon'], m2=m2,
                        old=WB[hires.OLD[c]], new=WB[hires.LEAFY[c]], wh=list(wh)))
        print(slug, x, m2)
    return res


if __name__ == '__main__':
    data = dict(buildings=buildings(), places=places())
    json.dump(data, open(os.path.join(OUT, 'showcase.json'), 'w'), ensure_ascii=False, indent=1)
