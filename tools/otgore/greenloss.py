#!/usr/bin/env python3
"""Изчезнала зеленина по подробни снимки: старо и ново лятно издание на Esri Wayback.

python3 greenloss.py sofia data-sofia.json out.json
Записва петната (поне 40 м²), подредени по площ, с координати и мерки.
"""
import sys, json, math
import numpy as np
from scipy import ndimage
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import hires

def run(city, data, z=17):
    d = json.load(open(data))
    (s, w), (n, e) = d['bounds']
    old, _ = hires.crop(s, w, n, e, z, hires.OLD[city])
    new, to_px = hires.crop(s, w, n, e, z, hires.LEAFY[city])
    a_old, a_new = np.asarray(old).astype(float) / 255, np.asarray(new).astype(float) / 255
    v_old, v_new = hires.veg_mask_adaptive(old), hires.veg_mask_adaptive(new)
    v_new_wide = ndimage.binary_dilation(v_new, iterations=3)   # допуск за изместване ~3 px
    bright_new = a_new.max(-1) > 0.22                               # не е сянка на новата снимка
    # корона, не трева: неравна текстура на старата снимка
    lum = a_old.mean(-1)
    mu = ndimage.uniform_filter(lum, 7); sd = np.sqrt(np.maximum(ndimage.uniform_filter(lum * lum, 7) - mu * mu, 0))
    tree_old = v_old & (sd > 0.045)
    # новото не е мед или вода (синьо-зелено)
    R, G, B = a_new[..., 0], a_new[..., 1], a_new[..., 2]
    teal = (B > R * 1.05) & (G > R * 1.05)
    loss = tree_old & ~v_new_wide & bright_new & ~teal
    loss = ndimage.binary_opening(loss, iterations=2)
    lab, k = ndimage.label(loss)
    mpp = hires.m_per_px((s + n) / 2, z)
    sz = ndimage.sum(loss, lab, range(1, k + 1)) * mpp * mpp
    objs = ndimage.find_objects(lab)
    H, W = loss.shape
    out = []
    for i, (area, sl) in enumerate(zip(sz, objs)):
        if area < 60:
            continue
        cy, cx = (sl[0].start + sl[0].stop) / 2, (sl[1].start + sl[1].stop) / 2
        lat = n - (n - s) * cy / H
        lon = w + (e - w) * cx / W
        out.append(dict(lat=round(lat, 6), lon=round(lon, 6), m2=round(float(area)),
                        h=round((sl[0].stop - sl[0].start) * mpp), w=round((sl[1].stop - sl[1].start) * mpp)))
    out.sort(key=lambda o: -o['m2'])
    return out, v_old.mean(), v_new.mean()

if __name__ == '__main__':
    out, o, n = run(sys.argv[1], sys.argv[2])
    json.dump(out, open(sys.argv[3], 'w'))
    print(sys.argv[1], 'зеленина стара', round(o * 100, 1), '% нова', round(n * 100, 1), '% петна', len(out))
