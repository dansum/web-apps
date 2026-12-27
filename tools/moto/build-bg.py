"""Прави docs/moto/src/bgtracks.js: A1 Motor Park край Самоков и улична писта в центъра на Варна.
   python3 -I tools/moto/build-bg.py <папка>
В папката: a1.json от https://api.openstreetmap.org/api/0.6/map.json?bbox=23.531,42.308,23.545,42.321 и var_seg.json, var_b.json от overture.py.
Данни: © OpenStreetMap contributors (ODbL), Overture Maps. Височина: AWS Terrain Tiles."""
import collections, heapq, json, math, os, sys, urllib.request
import numpy as np
from PIL import Image
from shapely import wkt, LineString, LinearRing, Point, affinity
src = sys.argv[1]; Z = 14; tiles = {}
def tile(x, y):
    if (x, y) not in tiles:
        f = f'{src}/{Z}-{x}-{y}.png'
        if not os.path.exists(f): open(f, 'wb').write(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png', timeout=30).read())
        r = np.asarray(Image.open(f).convert('RGB'), float); tiles[x, y] = r[..., 0] * 256 + r[..., 1] + r[..., 2] / 256 - 32768
    return tiles[x, y]
def elev(lon, lat):
    X = (lon + 180) / 360 * 2 ** Z * 256 - .5; Y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * 2 ** Z * 256 - .5; x, y = math.floor(X), math.floor(Y); u, v = X - x, Y - y
    g = lambda i, j: tile(i // 256, j // 256)[j % 256, i % 256]
    return (g(x, y) * (1 - u) + g(x + 1, y) * u) * (1 - v) + (g(x, y + 1) * (1 - u) + g(x + 1, y + 1) * u) * v
class Proj:
    def __init__(s, lon, lat): s.o = (lon, lat); s.k = (111320 * math.cos(math.radians(lat)), 111080)
    def __call__(s, p): return ((p[0] - s.o[0]) * s.k[0], (p[1] - s.o[1]) * s.k[1])
    def inv(s, p): return (p[0] / s.k[0] + s.o[0], p[1] / s.k[1] + s.o[1])
def resample(p, step):
    q = np.vstack([p, p[:1]]); c = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; n = round(c[-1] / step); s = np.linspace(0, c[-1], n, endpoint=False)
    return np.c_[np.interp(s, c, q[:, 0]), np.interp(s, c, q[:, 1])], c[-1]
def gauss(h, L, sig): F = np.fft.rfft(h); return np.fft.irfft(F * np.exp(-(np.arange(len(F)) * 2 * math.pi / L * sig) ** 2 / 2), len(h))
def spline(p, step):  # Катмъл-Ром през възлите: в картата завоите са от къси прави
    n = len(p); out = []
    for i in range(n):
        a, b, c, d = p[i - 1], p[i], p[(i + 1) % n], p[(i + 2) % n]; t = [0]
        for u, v in ((a, b), (b, c), (c, d)): t.append(t[-1] + max(1e-3, math.hypot(*(v - u)) ** .5))
        for T in np.linspace(t[1], t[2], max(2, int(math.hypot(*(c - b)) / step)), endpoint=False):
            f = lambda x, y, k, l: (x * (t[l] - T) + y * (T - t[k])) / (t[l] - t[k])
            A, B, C = f(a, b, 0, 1), f(b, c, 1, 2), f(c, d, 2, 3); D, E = f(A, B, 0, 2), f(B, C, 1, 3); out.append(f(D, E, 1, 2))
    return np.array(out)
def smooth(p, L, sig): return np.c_[gauss(p[:, 0], L, sig), gauss(p[:, 1], L, sig)]
def soften(p, R):  # заглажда само местата, по-остри от радиус R
    for it in range(4000):
        a, b = np.roll(p, 2, 0), np.roll(p, -2, 0); u, v = p - a, b - p; k = np.abs(np.arctan2(u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0], (u * v).sum(1))) / ((np.hypot(*u.T) + np.hypot(*v.T)) / 2)
        m = (k > 1 / R).astype(float)
        if not m.any(): break
        for _ in range(6): m = np.maximum(m, np.maximum(np.roll(m, 1), np.roll(m, -1)) * .8)
        p = p + m[:, None] * .5 * ((np.roll(p, 1, 0) + np.roll(p, -1, 0)) / 2 - p)
    print('заглаждане', it); return p
def area(p): x, y = p.T; return (x * np.roll(y, -1) - y * np.roll(x, -1)).sum() / 2
def finish(name, p, pr, start, hsig, lift):
    P, L = resample(p, 5); i = np.hypot(*(P - start).T).argmin(); P = np.roll(P, -i, 0); h = np.array([elev(*pr.inv(q)) for q in P]); hs = gauss(h, L, hsig)
    c = (P.max(0) + P.min(0)) / 2; off = lift(hs); sl = np.abs(np.diff(hs)).max() / 5
    d = np.roll(P, -1, 0) - P; a = np.unwrap(np.arctan2(d[:, 1], d[:, 0])); k = np.abs(np.roll(a, -1) - a)[:-2] / 5
    ln = LinearRing(P); print(f'{name}: {L:.0f} м, посока {"обратна на" if area(P) > 0 else "по"} часовника, денивелация {np.ptp(hs):.0f} м, наклон {sl * 100:.1f}%, мин. радиус {1 / k.max():.0f} м, просто {ln.is_simple}')
    return c, [round(float(v), 1) for r in np.c_[P - c, hs + off] for v in r], P
# ── Самоков
J = json.load(open(f'{src}/a1.json'))['elements']; N = {e['id']: (e['lon'], e['lat']) for e in J if e['type'] == 'node'}
W = max((e for e in J if e['type'] == 'way' and e.get('tags', {}).get('highway') == 'raceway'), key=lambda e: len(e['nodes'])); g = [N[n] for n in W['nodes'][:-1]]; pr = Proj(*np.mean(g, 0))
p = np.array([pr(q) for q in g]); p = p if area(p) > 0 else p[::-1]; sp = spline(p, 3); sp, L = resample(sp, 3); sp = soften(smooth(sp, L, 5), 15)
i = max(range(len(p)), key=lambda i: math.hypot(*(p[(i + 1) % len(p)] - p[i]))); a, b = p[i], p[(i + 1) % len(p)]; print('права', round(math.hypot(*(b - a))))
_, sam, _ = finish('samokov', sp, pr, a + (b - a) * .45, 45, lambda h: 20 - h.min())
# ── Варна: най-къс път по улиците през избрани кръстовища
pr = Proj(27.916, 43.204); G = collections.defaultdict(dict); XY = {}; OK = ('primary', 'secondary', 'tertiary', 'residential', 'unclassified')
for s in json.load(open(f'{src}/var_seg.json')):
    if s['class'] not in OK: continue
    c = [tuple(np.round(q[:2], 6)) for q in wkt.loads(s['g']).coords]
    for u, v in zip(c, c[1:]):
        if u == v: continue
        XY[u] = pr(u); XY[v] = pr(v); w = math.dist(XY[u], XY[v]) * (1 if s['class'] != 'residential' else 1.6); G[u][v] = G[v][u] = min(w, G[u].get(v, 9e9))
def route(a, b):
    D = {a: 0}; prev = {}; Q = [(0, a)]
    while Q:
        d, u = heapq.heappop(Q)
        if u == b: break
        if d > D[u]: continue
        for v, w in G[u].items():
            if d + w < D.get(v, 9e9): D[v] = d + w; prev[v] = u; heapq.heappush(Q, (d + w, v))
    r = [b]
    while r[-1] != a: r.append(prev[r[-1]])
    return r[::-1]
VIA = [(27.9215, 43.2035), (27.9211, 43.2002), (27.9185, 43.19795), (27.9150, 43.1981), (27.9128, 43.1989), (27.9114, 43.1992), (27.9113, 43.2008), (27.9090, 43.2014), (27.9075, 43.2019), (27.9080, 43.2045), (27.9106, 43.2050), (27.9146, 43.2064), (27.9171, 43.2074), (27.9206, 43.2098), (27.9232, 43.2079), (27.9252, 43.2067)]
near = [min(G, key=lambda u: math.dist(XY[u], pr(q))) for q in VIA]; path = []
for a, b in zip(near, near[1:] + near[:1]): path += route(a, b)[:-1]
q = np.array([XY[u] for u in path]); V, L = resample(q, 3)
# изчистваме връщания по същата улица и закръгляме кръстовищата
ln = LinearRing(V); V, L = resample(np.array(LineString(V).simplify(4).coords), 3); V = soften(smooth(V, L, 11), 18)
c, var, P = finish('varna', V, pr, np.array(pr((27.9236, 43.2048))), 55, lambda h: 4)
print('най-ниска точка', min(var[2::3]))
road = LinearRing(P); B = []; cath = None
for b in json.load(open(f'{src}/var_b.json')):
    g = wkt.loads(b['g'])
    for poly in getattr(g, 'geoms', [g]):
        m = affinity.affine_transform(poly, [pr.k[0], 0, 0, pr.k[1], -pr.o[0] * pr.k[0], -pr.o[1] * pr.k[1]]); d = m.distance(road); n = (b['names'] or {}).get('primary') or ''
        if m.area < 30 or d > 150: continue
        if d < 11.5:  # улицата е разширена до 14 м: отрязваме предната част на къщата, малките остатъци махаме
            m = m.difference(road.buffer(11.5)); m = max(getattr(m, 'geoms', [m]), key=lambda x: x.area)
            if m.area < 60: continue
        m = m.simplify(.8); e = np.array(m.exterior.coords)[:-1] - c
        if area(e) < 0: e = e[::-1]
        ctr = m.centroid; f = b['num_floors'] or (max(1, round(b['height'] / 3.1)) if b['height'] else 0) or (1 if m.area < 60 else [2, 3, 3, 4, 4, 5][int(abs(ctr.x * 7 + ctr.y * 13)) % 6])
        if 'Успение' in n or 'катедрал' in n.lower(): cath = [round(ctr.x - c[0]), round(ctr.y - c[1])]; print('катедрала:', n, cath, round(m.area)); f = -4
        B.append([int(f)] + [round(float(v), 1) for v in e.ravel()])
shore = [[round(float(v)) for v in np.array(pr(q)) - c] for q in [(27.905, 43.1955), (27.9205, 43.1950), (27.9245, 43.1995), (27.9330, 43.2075)]]
print('сгради', len(B), 'точки', sum(len(b) // 2 for b in B))
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../docs/moto/src/bgtracks.js'); J = lambda v: json.dumps(v, separators=(',', ':'))
open(dst, 'w', encoding='utf-8').write(f'// Български писти: x, y, височина през около 5 м, и сградите в центъра на Варна: [етажи, x, y, …]; −4 = Катедралата. Прави се от tools/moto/build-bg.py. Източници и лицензи: assets/CREDITS.md\nexport const BG = {{\n  samokov: {J(sam)},\n  varna: {J(var)},\n}};\nexport const VARNA = {{ shore: {J(shore)}, cathedral: {J(cath)}, buildings: {J(B)} }};\n')
im = Image.new('RGB', (1000, 1000), 'white'); from PIL import ImageDraw; dr = ImageDraw.Draw(im); T = lambda x, y: (500 + x * .55, 500 - y * .55)
for b in B: dr.polygon([T(*b[i:i + 2]) for i in range(1, len(b), 2)], fill='#c96' if b[0] > 0 else '#c0c')
dr.line([T(var[i], var[i + 1]) for i in range(0, len(var), 3)], fill='#d00', width=6); dr.line([T(*s) for s in shore], fill='#06c', width=3); dr.ellipse([T(var[0], var[1])[0] - 7, T(var[0], var[1])[1] - 7, T(var[0], var[1])[0] + 7, T(var[0], var[1])[1] + 7], fill='#0a0')
dr.line([(150 + sam[i] * .25, 850 - sam[i + 1] * .25) for i in range(0, len(sam), 3)], fill='#00f', width=3); dr.ellipse([146 + sam[0] * .25, 846 - sam[1] * .25, 154 + sam[0] * .25, 854 - sam[1] * .25], fill='#0a0'); im.save(f'{src}/bg.png')
