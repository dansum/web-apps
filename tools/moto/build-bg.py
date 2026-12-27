"""Прави docs/moto/src/bgtracks.js: A1 Motor Park край Самоков и улична писта в центъра на Варна.
   python3 -I tools/moto/build-bg.py <папка>
В папката: a1.json от https://api.openstreetmap.org/api/0.6/map.json?bbox=23.531,42.308,23.545,42.321 и var_seg.json, var_b.json от overture.py.
Данни: © OpenStreetMap contributors (ODbL), Overture Maps. За Варна трябва и osm.json. Височина: AWS Terrain Tiles."""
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
# ── Варна: по осите на избрани улици от OpenStreetMap (osm.json = слети отговори на /api/0.6/map.json за центъра)
pr = Proj(27.916, 43.204); G = collections.defaultdict(dict); E = json.load(open(f'{src}/osm.json')); N = {e['id']: e for e in E if e['type'] == 'node'}; XY = {i: pr((e['lon'], e['lat'])) for i, e in N.items()}
ways = [e for e in E if e['type'] == 'way']; tag = lambda e: e.get('tags', {}); EDGE = {}
ROUTE = ['бул. Приморски', 'бул. Сливница', 'бул. Мария Луиза', 'бул. Съборни', 'бул. Христо Ботев', 'Бачо Киро', 'Козлодуй', 'Дунав', 'Девня']
for e in ways:
    t = tag(e); hw = t.get('highway')
    if hw not in ('primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'pedestrian', 'footway') or t.get('area') == 'yes': continue
    for u, v in zip(e['nodes'], e['nodes'][1:]):
        if u in XY and v in XY: w = math.dist(XY[u], XY[v]) * (1 if t.get('name') in ROUTE else 9 if hw == 'footway' else 4); G[u][v] = G[v][u] = min(w, G[u].get(v, 9e9)); EDGE[u, v] = EDGE[v, u] = e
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
VIA = [(27.9211, 43.2002), (27.9222, 43.2036), (27.9210, 43.2046), (27.9190, 43.2060), (27.9173, 43.2071), (27.9146, 43.2064), (27.9106, 43.2050), (27.9080, 43.2045), (27.9075, 43.2019), (27.9090, 43.2014), (27.9113, 43.2008), (27.9114, 43.1992), (27.9128, 43.1989), (27.9150, 43.1981), (27.9185, 43.19795)]
comp, best = set(), set()
for a in G:   # само най-голямата свързана част от мрежата
    if a in comp: continue
    st, me = [a], {a}
    while st:
        for v in G[st.pop()]:
            if v not in me: me.add(v); st.append(v)
    comp |= me; best = max(best, me, key=len)
named = {u for (u, v), e in EDGE.items() if tag(e).get('name') in ROUTE and tag(e)['highway'] != 'footway'} & best
near = [min(named, key=lambda u: math.dist(XY[u], pr(q))) for q in VIA]; path = []
for i, (a, b) in enumerate(zip(near, near[1:] + near[:1])):
    if i == 1: EDGE[a, b] = {'tags': {'highway': 'pedestrian', 'name': 'бул. Сливница'}}; path.append(a)   # площадът пред Морската градина е начертан само като площ
    else: path += route(a, b)[:-1]
again = True
while again:   # махаме „отиване и връщане“ до избран връх встрани от пътя
    again = False
    for i in range(len(path)):
        if path[i - 1] == path[(i + 1) % len(path)]: k = sorted({i, (i + 1) % len(path)}); path = [v for n_, v in enumerate(path) if n_ not in k]; again = True; break
q = np.array([XY[u] for u in path]); V, L = resample(q, 3)
V, L = resample(np.array(LineString(V).simplify(2.5).coords), 3); V = soften(smooth(V, L, 6), 13.5)
c, var, P = finish('varna', V, pr, np.array(pr((27.92125, 43.2004))), 45, lambda h: 4)
# какво има по пътя: улица, ленти, посока, пешеходни пътеки, светофари (местата са в части от обиколката)
seg = []; ed = [(u, v, EDGE[u, v]) for u, v in zip(path, path[1:] + path[:1])]; EL = [LineString([XY[u], XY[v]]) for u, v, _ in ed]
for i, pt in enumerate(P):
    e = tag(ed[min(range(len(EL)), key=lambda k: EL[k].distance(Point(pt)))][2]); ped = e['highway'] == 'pedestrian'
    two = e.get('oneway') != 'yes'; row = [0 if ped else int(e.get('lanes', 2)) + (10 if two else 0), e.get('name', '')]
    if not seg or seg[-1][1:] != row: seg.append([i] + row)
k = 1
while k < len(seg):   # къси парчета на кръстовищата поемат съседното
    if (seg[k + 1][0] if k + 1 < len(seg) else len(P)) - seg[k][0] < 6 or not seg[k][2] or seg[k][1:] == seg[k - 1][1:]: del seg[k]
    else: k += 1
ring = LinearRing(P); on = {u for u in path}; at = lambda u: ring.project(Point(XY[u])) / ring.length
def pick(kind, gap):
    o = []
    for f in sorted(at(u) for u in N if tag(N[u]).get('highway') == kind and (u in on or ring.distance(Point(XY[u])) < 4)):
        if not o or (f - o[-1]) * ring.length > gap: o.append(round(f, 5))
    return o
print('възли', [(tag(EDGE[u, v]).get('name'), round(N[u]['lon'], 5), round(N[u]['lat'], 5)) for u, v in zip(near, near[1:]) if (u, v) in EDGE])
cross, lights = pick('crossing', 16), pick('traffic_signals', 40)
print('улици:', [(round(a / len(P), 3), b, n) for a, b, n in seg]); print('пътеки', len(cross), 'светофари', len(lights))
road = LinearRing(P); B = []; LM = {}
def place(poly): return affinity.affine_transform(poly, [pr.k[0], 0, 0, pr.k[1], -pr.o[0] * pr.k[0], -pr.o[1] * pr.k[1]])
flat = lambda co: [round(float(v), 1) for p_ in co for v in (p_[0] - c[0], p_[1] - c[1])]
from shapely import Polygon
wp = {e['id']: e for e in ways}; poly = lambda i: Polygon([XY[n] for n in wp[i]['nodes']])
for name, i in (('cathedral', 1177863780), ('obshtina', 983640688), ('hotel', 252604529), ('fkc', 505148375), ('gara', 91327367)): g = poly(i); LM[name] = flat(np.array(g.exterior.coords)[:-1]); print(name, 'до пътя', round(g.distance(road)), 'м, част от обиколката', round(road.project(g.centroid) / road.length, 3))
for b in json.load(open(f'{src}/var_b.json')):
    g = wkt.loads(b['g'])
    for q_ in getattr(g, 'geoms', [g]):
        m = place(q_); d = m.distance(road); n = (b['names'] or {}).get('primary') or ''
        if m.area < 30 or d > 170: continue
        if any(m.intersection(poly(i)).area > .5 * m.area for i in (1177863780, 505148375, 252604529)): continue   # тези са отделни модели
        if d < 11.5:  # улицата е разширена до 14 м: отрязваме предната част на къщата, малките остатъци махаме
            m = m.difference(road.buffer(11.5)); m = max(getattr(m, 'geoms', [m]), key=lambda x: x.area)
            if m.area < 60: continue
        m = m.simplify(.8); e = np.array(m.exterior.coords)[:-1] - c
        if area(e) < 0: e = e[::-1]
        ctr = m.centroid; f = b['num_floors'] or (max(1, round(b['height'] / 3.1)) if b['height'] else 0) or (1 if m.area < 60 else [2, 3, 3, 4, 4, 5][int(abs(ctr.x * 7 + ctr.y * 13)) % 6])
        B.append([int(f)] + [round(float(v), 1) for v in e.ravel()])
# земята: улици [ширина, ленти, точки…], площи [вид, точки…] (1 зелено, 2 плочки, 3 пясък), дървета
ST, AR, TR = [], [], []; W = {'primary': 11, 'secondary': 9, 'tertiary': 8, 'residential': 6.5, 'unclassified': 6.5, 'living_street': 6, 'service': 4, 'pedestrian': 9, 'footway': 2.4, 'steps': 2.4, 'path': 2, 'cycleway': 2.4, 'primary_link': 6, 'secondary_link': 6}
for e in ways:
    t = tag(e); co = [XY[n] for n in e['nodes'] if n in XY]
    if len(co) < 2: continue
    ln = LineString(co)
    if ln.distance(road) > 220: continue
    hw = t.get('highway'); kind = 0
    if t.get('leisure') in ('park', 'garden', 'playground', 'pitch') or t.get('landuse') in ('grass', 'forest', 'flowerbed') or t.get('natural') in ('wood', 'scrub', 'grassland'): kind = 1
    elif t.get('area') == 'yes' and hw or t.get('amenity') == 'parking' or t.get('place') == 'square': kind = 2
    elif t.get('natural') in ('sand', 'beach'): kind = 3
    if kind and co[0] == co[-1] and len(co) > 3: AR.append([kind] + [round(v) for v in flat(ln.simplify(1).coords)])
    elif hw in W and t.get('tunnel') != 'yes': ST.append([max(W[hw], 3.1 * int(t.get('lanes', 0) or 0)), 0 if hw in ('pedestrian', 'footway', 'steps', 'path', 'cycleway', 'service') else int(t.get('lanes', 2))] + [round(v) for v in flat(ln.simplify(1).coords)])
for i, e in N.items():
    if tag(e).get('natural') == 'tree' and 12.5 < road.distance(Point(XY[i])) < 160: TR += [round(v) for v in flat([XY[i]])]
coast = [e['id'] for e in ways if tag(e).get('natural') == 'coastline']; print('бряг', len(coast), 'улици', len(ST), 'площи', len(AR), 'дървета', len(TR) // 2)
shore = [[round(float(v)) for v in np.array(pr(q)) - c] for q in [(27.905, 43.1958), (27.9175, 43.1962), (27.9215, 43.1967), (27.923, 43.1997), (27.9246, 43.2024), (27.9265, 43.2044), (27.9285, 43.2056), (27.934, 43.2085)]]
print('сгради', len(B), 'точки', sum(len(b) // 2 for b in B))
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../docs/moto/src/bgtracks.js'); J = lambda v: json.dumps(v, separators=(',', ':'))
open(dst, 'w', encoding='utf-8').write(f'// Български писти: x, y, височина през около 5 м, и сградите в центъра на Варна: [етажи, x, y, …]. Прави се от tools/moto/build-bg.py. Източници и лицензи: assets/CREDITS.md\nexport const BG = {{\n  samokov: {J(sam)},\n  varna: {J(var)},\n}};\nexport const VARNA = {{ streets: {J(seg)}, n: {len(P)}, cross: {J(cross)}, lights: {J(lights)}, shore: {J(shore)}, marks: {J(LM)}, roads: {J(ST)}, areas: {J(AR)}, trees: {J(TR)}, buildings: {J(B)} }};\n')
im = Image.new('RGB', (1000, 1000), 'white'); from PIL import ImageDraw; dr = ImageDraw.Draw(im); T = lambda x, y: (500 + x * .55, 500 - y * .55)
for b in B: dr.polygon([T(*b[i:i + 2]) for i in range(1, len(b), 2)], fill='#c96')
for v in LM.values(): dr.polygon([T(*v[i:i + 2]) for i in range(0, len(v), 2)], fill='#c0c')
dr.line([T(var[i], var[i + 1]) for i in range(0, len(var), 3)], fill='#d00', width=6); dr.line([T(*s) for s in shore], fill='#06c', width=3); dr.ellipse([T(var[0], var[1])[0] - 7, T(var[0], var[1])[1] - 7, T(var[0], var[1])[0] + 7, T(var[0], var[1])[1] + 7], fill='#0a0')
dr.line([(150 + sam[i] * .25, 850 - sam[i + 1] * .25) for i in range(0, len(sam), 3)], fill='#00f', width=3); dr.ellipse([146 + sam[0] * .25, 846 - sam[1] * .25, 154 + sam[0] * .25, 854 - sam[1] * .25], fill='#0a0'); im.save(f'{src}/bg.png')
