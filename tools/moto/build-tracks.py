"""Прави docs/moto/src/realtracks.js от измерени данни. Пуска се само при добавяне на писта.
   python3 -I tools/moto/build-tracks.py <racetrack-database> <f1-circuits> <папка за плочки>
Ос: TUMFTM/racetrack-database (LGPL-3.0, по OpenStreetMap). Координати за напасване: bacinger/f1-circuits (MIT).
Височина: AWS Terrain Tiles (Terrarium)."""
import csv, json, math, os, sys, urllib.request
import numpy as np
from PIL import Image
db, geo, cache = sys.argv[1:4]; Z = 14
TR = {'catalunya': ('Catalunya', 'es-1991'), 'spielberg': ('Spielberg', 'at-1969'), 'silverstone': ('Silverstone', 'gb-1948'), 'austin': ('Austin', 'us-2012'), 'sepang': ('Sepang', 'my-1999')}

def resample(p, n):
    q = np.vstack([p, p[:1]]); c = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; s = np.linspace(0, c[-1], n, endpoint=False)
    return np.c_[np.interp(s, c, q[:, 0]), np.interp(s, c, q[:, 1])], c[-1]
def fit(a, b):  # най-доброто завъртане и мащаб a→b при всички начални точки и двете посоки
    best = None; n = len(a); A = (a - a.mean(0)) @ [1, 1j]
    for rev in (0, 1):
        b2 = b[::-1] if rev else b; B0 = (b2 - b2.mean(0)) @ [1, 1j]
        for k in range(n):
            B = np.roll(B0, -k); w = (np.conj(A) @ B) / (np.abs(A) ** 2).sum(); e = np.sqrt((np.abs(A * w - B) ** 2).mean())
            if best is None or e < best[0]: best = (e, w, b2.mean(0) - np.array([(a.mean(0) @ [1, 1j] * w).real, (a.mean(0) @ [1, 1j] * w).imag]), rev, k)
    return best
tiles = {}
def tile(x, y):
    if (x, y) not in tiles:
        f = f'{cache}/{Z}-{x}-{y}.png'
        if not os.path.exists(f): open(f, 'wb').write(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png', timeout=30).read())
        r = np.asarray(Image.open(f).convert('RGB'), float); tiles[x, y] = r[..., 0] * 256 + r[..., 1] + r[..., 2] / 256 - 32768
    return tiles[x, y]
def elev(lon, lat):
    X = (lon + 180) / 360 * 2 ** Z * 256 - .5; Y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * 2 ** Z * 256 - .5; x, y = math.floor(X), math.floor(Y); u, v = X - x, Y - y
    g = lambda i, j: tile(i // 256, j // 256)[j % 256, i % 256]
    return (g(x, y) * (1 - u) + g(x + 1, y) * u) * (1 - v) + (g(x, y + 1) * (1 - u) + g(x + 1, y + 1) * u) * v
out = {}
for id, (f, g) in TR.items():
    p = np.array([[float(c) for c in r[:2]] for r in csv.reader(open(f'{db}/tracks/{f}.csv')) if r and not r[0].startswith('#')])
    J = json.load(open(f'{geo}/circuits/{g}.geojson'))['features'][0]; ll = np.array(J['geometry']['coordinates'])[:, :2]
    if np.allclose(ll[0], ll[-1]): ll = ll[:-1]
    m = ll.mean(0); kx = 111320 * math.cos(math.radians(m[1])); q = (ll - m) * [kx, 110950]
    a, L = resample(p, 700); b, L2 = resample(q, 700); e, w, t, rev, k = fit(a, b)
    P, _ = resample(p, round(L / 5)); W = (P @ [1, 1j]) * w; W = np.c_[W.real, W.imag] + t
    h = np.array([elev(x / kx + m[0], y / 110950 + m[1]) for x, y in W]); n = len(h)
    F = np.fft.rfft(h); fr = np.arange(len(F)); F *= np.exp(-(fr * 2 * math.pi / L * 45) ** 2 / 2); hs = np.fft.irfft(F, n)  # гаус 45 м: маха шума от сателита
    sl = np.abs(np.diff(np.r_[hs, hs[0]])) / (L / n); d = np.diff(np.vstack([P, P[:1]]), axis=0); hd = np.unwrap(np.arctan2(d[:, 1], d[:, 0]))
    st = 0; 
    while abs(hd[(st + 1) % n] - hd[0]) < .1 and st < n - 1: st += 1
    bk = 0
    while abs(np.angle(np.exp(1j * (hd[-bk - 1] - hd[0])))) < .1 and bk < n - 1: bk += 1
    print(f'{id}: {L:.0f} м (географски {L2:.0f}), грешка {e:.1f} м, мащаб {abs(w):.4f}, посока {"обратна" if rev else "същата"}, начало с разлика {min(k, 700 - k) / 700 * L:.0f} м, денивелация {hs.max() - hs.min():.0f} м (сурова {h.max() - h.min():.0f}), макс. наклон {sl.max() * 100:.1f}%, права зад/след старта {bk * L / n:.0f}/{st * L / n:.0f} м, обхват {np.ptp(P[:, 0]):.0f}×{np.ptp(P[:, 1]):.0f}')
    c = (P.max(0) + P.min(0)) / 2; hs = hs - hs.min() + 9
    out[id] = [round(float(v), 1) for r in np.c_[P - c, hs] for v in r]
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../docs/moto/src/realtracks.js')
open(dst, 'w', encoding='utf-8').write('// Измерени трасета: x, y, височина през около 5 м. Прави се от tools/moto/build-tracks.py. Източници и лицензи: assets/CREDITS.md\nexport const REAL = {\n' + ''.join(f'  {k}: {json.dumps(v, separators=(",", ":"))},\n' for k, v in out.items()) + '};\n')
