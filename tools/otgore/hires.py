#!/usr/bin/env python3
"""Подробни снимки (Esri World Imagery и архивът Wayback) около сгради и мерене на зеленината.

Функции:
  crop(lat0, lon0, lat1, lon1, z, release=None) -> (PIL.Image, to_px)
  veg_mask(img) -> bool масив „зелена корона“
  analyse(poly_latlon, z) -> мерки за една сграда
Плочките се пазят в кеш (папка tiles/ в текущата папка).
"""
import io, math, os, hashlib, json, urllib.request, urllib.error
import numpy as np
from PIL import Image, ImageDraw

LIVE = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
WAYBACK = 'https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/{r}/{z}/{y}/{x}'
CACHE = 'tiles'
# Летни издания на архива Esri Wayback (с листа), избрани на око за всеки град
LEAFY = {'sofia': 63116, 'varna': 56102, 'byala': 52304}
OLD = {'sofia': 14035, 'varna': 4756}
UA = {'User-Agent': 'otgore-research/1.0'}


def tile_xy(lat, lon, z):
    n = 2 ** z
    x = (lon + 180) / 360 * n
    y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
    return x, y


def get_tile(z, x, y, release=None):
    url = (WAYBACK.format(r=release, z=z, y=y, x=x) if release else LIVE.format(z=z, y=y, x=x))
    key = hashlib.md5(url.encode()).hexdigest()
    p = os.path.join(CACHE, key + '.jpg')
    if os.path.exists(p):
        return open(p, 'rb').read()
    os.makedirs(CACHE, exist_ok=True)
    for i in range(3):
        try:
            b = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read()
            open(p, 'wb').write(b)
            return b
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return b''  # няма плочка в това издание
            err = e
        except Exception as e:
            err = e
    raise err


def crop(lat0, lon0, lat1, lon1, z, release=None):
    """lat0/lon0 = юг/запад, lat1/lon1 = север/изток."""
    x0, y1 = tile_xy(lat0, lon0, z)
    x1, y0 = tile_xy(lat1, lon1, z)
    tx0, tx1, ty0, ty1 = int(x0), int(x1), int(y0), int(y1)
    W, H = (tx1 - tx0 + 1) * 256, (ty1 - ty0 + 1) * 256
    big = Image.new('RGB', (W, H))
    for tx in range(tx0, tx1 + 1):
        for ty in range(ty0, ty1 + 1):
            b = get_tile(z, tx, ty, release)
            try:
                im = Image.open(io.BytesIO(b)).convert('RGB')
            except Exception:
                im = Image.new('RGB', (256, 256))
            big.paste(im, ((tx - tx0) * 256, (ty - ty0) * 256))
    ox, oy = (x0 - tx0) * 256, (y0 - ty0) * 256
    box = (round(ox), round(oy), round((x1 - tx0) * 256), round((y1 - ty0) * 256))
    img = big.crop(box)

    def to_px(lat, lon):
        x, y = tile_xy(lat, lon, z)
        return (x - tx0) * 256 - box[0], (y - ty0) * 256 - box[1]
    return img, to_px


def m_per_px(lat, z):
    return 156543.034 * math.cos(math.radians(lat)) / 2 ** z


def veg_mask(img):
    """Зелена корона: зелен тон, ясна наситеност. Сиви покриви с лек оттенък не минават."""
    a = np.asarray(img).astype(float) / 255
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    mx, mn = a.max(-1), a.min(-1)
    sat = (mx - mn) / np.maximum(mx, 1e-6)
    exg = 2 * G - R - B
    return (G >= R) & (G >= B * 1.12) & (sat > 0.25) & (exg > 0.08) & (mx > 0.18)


def veg_mask_adaptive(img):
    """Зеленина с праг по метода на Оцу за всяка снимка поотделно (за снимки с различен цветови баланс)."""
    a = np.asarray(img).astype(float) / 255
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    tot = R + G + B + 1e-6
    exg = (2 * G - R - B) / tot
    ok = a.max(-1) > 0.08
    vals = exg[ok]
    hist, edges = np.histogram(vals, bins=256, range=(-0.5, 0.8))
    w = np.cumsum(hist); m = np.cumsum(hist * (edges[:-1] + edges[1:]) / 2)
    wt, mt = w[-1], m[-1]
    between = (mt * w - m * wt) ** 2 / np.maximum(w * (wt - w), 1)
    t = max(edges[np.argmax(between)], 0.04)
    return ok & (exg > t) & (G >= B)


def poly_mask(size, pts):
    m = Image.new('L', size, 0)
    ImageDraw.Draw(m).polygon(pts, fill=1)
    return np.asarray(m).astype(bool)


def analyse(poly, z=19, pad_m=18, release=None):
    """poly: [[lat, lon], ...]. Връща мерки и изрязаната снимка."""
    lats = [p[0] for p in poly]; lons = [p[1] for p in poly]
    lat_c = (min(lats) + max(lats)) / 2
    dlat = pad_m / 111320
    dlon = pad_m / (111320 * math.cos(math.radians(lat_c)))
    img, to_px = crop(min(lats) - dlat, min(lons) - dlon, max(lats) + dlat, max(lons) + dlon, z, release)
    pts = [to_px(la, lo) for la, lo in poly]
    mpp = m_per_px(lat_c, z)
    roof = poly_mask(img.size, pts)
    from scipy import ndimage
    r3 = ndimage.binary_dilation(roof, iterations=max(1, round(3 / mpp))) & ~roof
    v = veg_mask(img)
    v = ndimage.binary_opening(v, iterations=1)
    # корона над покрива = зелено вътре в очертанието, свързано със зелено извън него (клони, не градина на покрива)
    lab, n = ndimage.label(v)
    outside = set(np.unique(lab[v & ~roof])) - {0}
    edge = roof & ~ndimage.binary_erosion(roof, iterations=max(1, round(5 / mpp)))  # до 5 м от ръба
    over = v & edge & np.isin(lab, list(outside))
    lab2, n2 = ndimage.label(over)
    if n2:
        sz = ndimage.sum(over, lab2, range(1, n2 + 1))
        over = np.isin(lab2, np.where(sz * mpp * mpp >= 3)[0] + 1)  # петна поне 3 м²
    px_area = mpp * mpp
    res = dict(roof_m2=round(roof.sum() * px_area), over_m2=round(over.sum() * px_area, 1),
               over_pct=round(100 * over.sum() / max(roof.sum(), 1), 1),
               ring3_pct=round(100 * (v & r3).sum() / max(r3.sum(), 1)), mpp=round(mpp, 3))
    return res, img, pts, over, roof


def overlay(img, pts, over, color=(250, 150, 30), over_col=(179, 38, 30)):
    a = np.asarray(img).copy()
    a[over] = (0.45 * a[over] + 0.55 * np.array(over_col)).astype(np.uint8)
    out = Image.fromarray(a)
    d = ImageDraw.Draw(out)
    d.line(pts + [pts[0]], fill=color, width=3)
    return out
