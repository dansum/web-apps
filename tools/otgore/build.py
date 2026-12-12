#!/usr/bin/env python3
"""Прави данните за „Отгоре“ за един град: снимки, зеленина, сгради, дървета.

Пускане (в работна папка, не в хранилището):
    python3 build.py varna   /път/до/docs/otgore
    python3 build.py byala   /път/до/docs/otgore
    python3 build.py sofia   /път/до/docs/otgore

Нужни: rasterio, pyarrow, shapely, pyproj, scipy, numpy, pillow.
Източници: Sentinel-2 L2A (AWS, sentinel-cogs), Overture Maps (AWS, данни от OpenStreetMap).
Записва: <out>/data-<град>.json, <out>/img/<град>-2018.jpg, -2025.jpg, -loss.png
"""
import json, os, re, sys, urllib.parse as up, warnings
import numpy as np
warnings.filterwarnings('ignore')

CITIES = {
    # bbox: запад, юг, изток, север (градуси)
    'varna': dict(name='Варна', mgrs='35/T/NH', bbox=(27.896, 43.198, 27.930, 43.214)),
    'byala': dict(name='Бяла', mgrs='35/T/NH', bbox=(27.876, 42.866, 27.902, 42.882)),
    'sofia': dict(name='София', mgrs='34/T/FN', bbox=(23.304, 42.687, 23.340, 42.704)),
}
YEARS = {'2018': ['2018/7/', '2018/8/'], '2025': ['2025/7/', '2025/8/']}
BUCKET = 'https://sentinel-cogs.s3.us-west-2.amazonaws.com/'
OVERTURE = 'overturemaps-us-west-2/release/2026-11-18.0/'
os.environ.setdefault('CURL_CA_BUNDLE', '/root/.ccr/ca-bundle.crt')

import rasterio
from rasterio.warp import reproject, Resampling, transform_bounds
from rasterio.windows import from_bounds
from rasterio.transform import from_bounds as tfb
from rasterio.features import rasterize
from PIL import Image
from scipy import ndimage
import urllib.request


def list_scenes(prefix):
    url = BUCKET + '?list-type=2&delimiter=/&prefix=' + up.quote(prefix)
    xml = urllib.request.urlopen(url, timeout=60).read().decode()
    return re.findall(r'<Prefix>([^<]+_L2A/)</Prefix>', xml)


def read_window(url, bbox):
    with rasterio.open('/vsicurl/' + url) as d:
        b = transform_bounds('EPSG:4326', d.crs, *bbox)
        return d.read(window=from_bounds(*b, d.transform))


def best_scene(city, year):
    c = CITIES[city]
    best = None
    for m in YEARS[year]:
        for s in list_scenes('sentinel-s2-l2a-cogs/' + c['mgrs'] + '/' + m):
            try:
                a = read_window(BUCKET + s + 'TCI.tif', c['bbox']).astype(float)
            except Exception:
                continue
            if (a.sum(0) == 0).mean() > 0.01:
                continue  # извън ивицата на заснемане
            cloud = ((a.mean(0) > 170) & (a.std(0) < 18)).mean()
            print(' ', s.split('/')[-2], round(cloud, 3), flush=True)
            if best is None or cloud < best[1]:
                best = (s, cloud)
    return best[0]


def grid(bbox, px=2.5):
    mb = transform_bounds('EPSG:4326', 'EPSG:3857', *bbox)
    W, H = int((mb[2] - mb[0]) / px), int((mb[3] - mb[1]) / px)
    return W, H, tfb(*mb, W, H)


def warp(url, bands, W, H, T, rs):
    out = np.zeros((len(bands), H, W), np.uint8)
    with rasterio.open('/vsicurl/' + url) as d:
        for i, b in enumerate(bands):
            reproject(rasterio.band(d, b), out[i], dst_transform=T, dst_crs='EPSG:3857', resampling=rs)
    return out


def veg(a):
    R, G, B = a.astype(float)
    return (G > R * 1.08) & (G > B * 1.12) & ((2 * G - R - B) > 16)


def overture(kind, theme, cols, bbox):
    import pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.compute as pc
    p = up.urlparse(os.environ['HTTPS_PROXY'])
    s3 = fs.S3FileSystem(anonymous=True, region='us-west-2', proxy_options=f'{p.scheme}://{p.hostname}:{p.port}',
                         tls_ca_file_path=os.environ['CURL_CA_BUNDLE'])
    d = ds.dataset(OVERTURE + f'theme={theme}/type={kind}/', filesystem=s3, format='parquet')
    f = (pc.field('bbox', 'xmin') < bbox[2]) & (pc.field('bbox', 'xmax') > bbox[0]) & \
        (pc.field('bbox', 'ymin') < bbox[3]) & (pc.field('bbox', 'ymax') > bbox[1])
    return d.to_table(filter=f, columns=cols).to_pylist()


# Видове сгради: как ги познаваме в Overture (OpenStreetMap)
def building_type(r, name):
    cl, st, n = r['class'], r['subtype'], (name or '')
    if cl == 'university' or re.search(r'(?i)университет', n):
        return None
    if cl == 'kindergarten' or re.search(r'(?i)(\bДГ\b|ЦДГ|градина|ясла)', n):
        return 'kindergarten'
    if cl == 'school' or (st == 'education' and cl is None):
        return 'school'
    if cl in ('hospital', 'clinic') or st == 'medical':
        return 'hospital'
    if st == 'civic' or cl in ('civic', 'government', 'public', 'townhall', 'fire_station', 'post_office', 'library'):
        return 'public'
    return None


PLACE_RX = {
    'kindergarten': (r'(?i)(ДГ|градина|ясла)', ('preschool', 'day_care_preschool', 'child_care_and_day_care', 'elementary_school')),
    'school': (r'(?i)(училищ|гимназ|\bСУ\b|\bОУ\b|СОУ|ПМГ|\bПГ|school|колеж)', ('elementary_school', 'high_school', 'place_of_learning', 'school', 'middle_school')),
    'hospital': (r'(?i)(болниц|МБАЛ|УМБАЛ|СБАЛ|ДКЦ|МЦ|медицин|hospital|клиник|поликлин)', ('hospital', 'medical_center', 'clinic', 'health_and_medical', 'emergency_room')),
    'public': (r'.', ('town_hall', 'government_office', 'city_hall', 'public_service_and_government', 'library', 'post_office', 'courthouse', 'police_station', 'fire_station', 'community_center', 'civic_center')),
}
BAD_NAME = r'(?i)(автошкола|шофьор|езиков|dance|music|pole|art\b|школа|курс|academy|академ|клуб|club|занимал|center|uroci|уроци|випуск|faculty|ltd|аптек|pharm|дентал|dental|зъбо|стомат|speedy|еконт|econt|офис)'


def main(city, out):
    c = CITIES[city]
    B = c['bbox']
    W, H, T = grid(B)
    os.makedirs(os.path.join(out, 'img'), exist_ok=True)
    scenes = {}
    V = {}
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif'):
        for y in YEARS:
            print(city, y, 'избор на снимка', flush=True)
            s = best_scene(city, y)
            scenes[y] = s.split('/')[-2]
            a = warp(BUCKET + s + 'TCI.tif', [1, 2, 3], W, H, T, Resampling.bilinear)
            V[y] = veg(a)
            img = np.clip((a.transpose(1, 2, 0) / 255.0) ** 0.8 * 255 * 1.15, 0, 255).astype(np.uint8)
            Image.fromarray(img).save(os.path.join(out, 'img', f'{city}-{y}.jpg'), quality=86)
            if y == '2025':
                scl = warp(BUCKET + s + 'SCL.tif', [1], W, H, T, Resampling.nearest)[0]
    water = ndimage.binary_dilation(scl == 6, iterations=8)
    loss = V['2018'] & ~V['2025'] & ~water
    lab, k = ndimage.label(ndimage.binary_opening(loss, iterations=1))
    sz = ndimage.sum(np.ones_like(lab), lab, range(1, k + 1))
    loss = np.isin(lab, np.where(sz >= 20)[0] + 1)
    o = np.zeros(loss.shape + (4,), np.uint8)
    o[loss] = (179, 38, 30, 220)
    Image.fromarray(o).save(os.path.join(out, 'img', f'{city}-loss.png'), optimize=True)

    import shapely
    from shapely.ops import transform
    from pyproj import Transformer
    to_m = Transformer.from_crs(4326, 32635 if c['mgrs'].startswith('35') else 32634, always_xy=True).transform
    to_w = Transformer.from_crs(4326, 3857, always_xy=True).transform
    print(city, 'Overture', flush=True)
    bld = overture('building', 'buildings', ['id', 'geometry', 'names', 'subtype', 'class', 'height', 'num_floors', 'bbox'], B)
    pl = overture('place', 'places', ['id', 'geometry', 'names', 'basic_category', 'bbox'], B)
    land = overture('land', 'base', ['id', 'geometry', 'subtype', 'class', 'bbox'], B)

    places = []
    for r in pl:
        if not r['names'] or not r['names']['primary']:
            continue
        n = r['names']['primary']
        if re.search(BAD_NAME, n):
            continue
        for t, (rx, cats) in PLACE_RX.items():
            if (r['basic_category'] or '') in cats and re.search(rx, n):
                places.append((transform(to_m, shapely.from_wkb(r['geometry'])), n, t))
    trees, rows = [], []
    for r in land:
        g = shapely.from_wkb(r['geometry'])
        if r['class'] == 'tree':
            trees.append(g)
        elif r['class'] == 'tree_row' and g.geom_type == 'LineString':
            rows.append(g)
    trees_m = [transform(to_m, g) for g in trees]
    rows_m = [transform(to_m, g) for g in rows]

    res = []
    for r in bld:
        g = shapely.from_wkb(r['geometry'])
        if not (B[0] < g.centroid.x < B[2] and B[1] < g.centroid.y < B[3]):
            continue
        name = r['names']['primary'] if r['names'] else None
        t = building_type(r, name)
        if t is None:
            continue
        gm = transform(to_m, g)
        if gm.area < 60:
            continue
        if not name:
            best = None
            for pm, n, pt in places:
                if pt != t:
                    continue
                d = pm.distance(gm)
                if d < 60 and (best is None or d < best[0]):
                    best = (d, n)
            name = best[1] if best else None
        if not name:
            name = {'school': 'Училище', 'kindergarten': 'Детска градина', 'hospital': 'Болница или клиника', 'public': 'Обществена сграда'}[t] + ' (без име в картата)'
        name = re.sub(r'^"(.*)"$', r'\1', name).replace('""', '"')
        h = r['height'] or (r['num_floors'] * 3.2 if r['num_floors'] else None)
        near = [d for d in (tm.distance(gm) for tm in trees_m)]
        ring = transform(to_w, g).buffer(12).difference(transform(to_w, g))
        m = rasterize([ring], out_shape=(H, W), transform=T).astype(bool)
        n = m.sum()
        poly = g if g.geom_type == 'Polygon' else max(g.geoms, key=lambda q: q.area)
        res.append(dict(name=name, kind=t, h=round(h, 1) if h else None, area=round(gm.area),
                        poly=[[round(y, 6), round(x, 6)] for x, y in poly.exterior.coords],
                        trees5=sum(1 for d in near if d <= 5), near=round(min(near), 1) if near else None,
                        rows5=sum(1 for rm in rows_m if rm.distance(gm) <= 5),
                        g18=round(float(V['2018'][m].mean()) * 100) if n else 0,
                        g25=round(float(V['2025'][m].mean()) * 100) if n else 0,
                        lost=round(float(loss[m].mean()) * 100) if n else 0))
    data = dict(city=city, name=c['name'], bounds=[[B[1], B[0]], [B[3], B[2]]], scenes=scenes,
                size_km=[round((transform(to_m, shapely.box(*B)).bounds[2] - transform(to_m, shapely.box(*B)).bounds[0]) / 1000, 1),
                         round((transform(to_m, shapely.box(*B)).bounds[3] - transform(to_m, shapely.box(*B)).bounds[1]) / 1000, 1)],
                img=[W, H], buildings=res,
                trees=[[round(t.y, 6), round(t.x, 6)] for t in trees],
                rows=[[[round(y, 6), round(x, 6)] for x, y in g.coords] for g in rows])
    with open(os.path.join(out, f'data-{city}.json'), 'w') as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
    from collections import Counter
    print(city, scenes, Counter(b['kind'] for b in res), len(trees), 'дървета', flush=True)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
