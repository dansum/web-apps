# Олекотява изрязания сканиран модел на Катедралата (cut-cathedral.py) и пече нова текстура от цветовете му.
#   python3 -I build-cathedral.py <изрязан.npz: от cut-cathedral.py> <папка за cathedral.glb и двете текстури> <папка с node_modules: meshoptimizer>
# pip: numpy scipy pillow. Източник и лиценз: docs/moto/assets/CREDITS.md
import sys, json, struct, subprocess, tempfile, os
import numpy as np, scipy.sparse as sp
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
from PIL import Image
src, out, mods = sys.argv[1:4]; R = np.load(src); V, F, C = R['V'], R['F'], R['C']; N, S = 42000, 2048
with tempfile.TemporaryDirectory() as t:
    V.astype('<f4').tofile(t + '/v'); F.astype('<u4').tofile(t + '/f')
    js = "const {readFileSync:r,writeFileSync:w}=await import('node:fs'),[,m,t,n]=process.argv,{MeshoptSimplifier:S}=await import(m);await S.ready;const g=n=>{const b=r(t+n);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};const [i]=S.simplify(new Uint32Array(g('/f')),new Float32Array(g('/v')),3,n*3,.05,['Prune','Permissive']);w(t+'/s',Buffer.from(i.buffer,i.byteOffset,i.byteLength))"
    subprocess.run(['node', '--input-type=module', '-e', js, os.path.abspath(mods) + '/node_modules/meshoptimizer/index.js', t, str(N)], check=True); f = np.fromfile(t + '/s', '<u4').reshape(-1, 3).astype(np.int64)
u, f = np.unique(f, return_inverse=True); f = f.reshape(-1, 3); v = V[u]
n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); L = np.linalg.norm(n, axis=1); ok = L > 1e-6; f, n, L = f[ok], n[ok], L[ok]
vn = np.zeros_like(v); [np.add.at(vn, f[:, i], n) for i in range(3)]; vn /= np.linalg.norm(vn, axis=1)[:, None] + 1e-9
# разгъване: всеки триъгълник по най-близката от 6 посоки, изгладено по съседите; свързаните парчета се редят на рафтове
K = len(f); E = np.sort(np.r_[f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]], axis=1); e = E[:, 0] * len(v) + E[:, 1]; o = np.argsort(e, kind='stable'); fc = np.tile(np.arange(K), 3)[o]; eq = e[o][1:] == e[o][:-1]; a, b = fc[:-1][eq], fc[1:][eq]
D = np.vstack([np.eye(3), -np.eye(3)]); un = n / L[:, None]; score = un @ D.T; adj = sp.coo_matrix((np.ones(len(a) * 2), (np.r_[a, b], np.r_[b, a])), (K, K)).tocsr(); lab = score.argmax(1)
for _ in range(8): lab = (score * 1.6 + (adj @ np.eye(6)[lab]) * .5 - 9 * (score < .25)).argmax(1)
s_ = lab[a] == lab[b]; nc, ch = connected_components(sp.coo_matrix((np.ones(s_.sum()), (a[s_], b[s_])), (K, K)), False)
AX = np.array([[1, 2], [0, 2], [0, 1]])[lab % 3]; q = np.stack([np.take_along_axis(v[f[:, i]], AX, 1) for i in range(3)], 1)
lo = np.full((nc, 2), 1e9); hi = -lo; np.minimum.at(lo, ch, q.min(1)); np.maximum.at(hi, ch, q.max(1)); sz = hi - lo; order = np.argsort(-sz[:, 1])
def pack(k):
    at, x, y, h = np.zeros((nc, 2)), 0, 0, 0
    for c in order:
        w, t = np.ceil(sz[c] * k) + 4
        if x + w > S: x, y, h = 0, y + h, 0
        at[c] = x + 2, y + 2; x += w; h = max(h, t)
    return at, y + h
k0, k1 = 4., 60.
for _ in range(14):
    k = (k0 + k1) / 2; k0, k1 = (k, k1) if pack(k)[1] <= S else (k0, k)
at = pack(k0)[0]; T3 = (q - lo[ch][:, None]) * k0 + at[ch][:, None]
key = np.stack([f.ravel(), np.repeat(ch, 3)], 1); kk, first, ix = np.unique(key, axis=0, return_index=True, return_inverse=True); ix = ix.reshape(-1, 3); vm = kk[:, 0]; T = T3.reshape(-1, 2)[first]; uv = T / S
print('триъгълници', K, 'върхове', len(vm), 'парчета', nc, 'пиксела на метър', round(k0, 1))
# позиция на всеки пиксел от текстурата, после цвят от най-близките точки на скана
pos = np.zeros((S, S, 3), 'f4'); m = np.zeros((S, S), bool); pv = v[vm]
for t in ix:
    a, b, c = T[t]; x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int)
    d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
    if abs(d) < 1e-9: continue
    X, Y = np.meshgrid(np.arange(max(x0 - 1, 0), min(x1 + 1, S)), np.arange(max(y0 - 1, 0), min(y1 + 1, S))); px, py = X + .5, Y + .5
    w1 = ((px - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (py - a[1])) / d; w2 = ((b[0] - a[0]) * (py - a[1]) - (px - a[0]) * (b[1] - a[1])) / d; e = -.02; k = (w1 >= e) & (w2 >= e) & (w1 + w2 <= 1 - e)
    pos[Y[k], X[k]] = pv[t[0]] + w1[k][:, None] * (pv[t[1]] - pv[t[0]]) + w2[k][:, None] * (pv[t[2]] - pv[t[0]]); m[Y[k], X[k]] = True
pts = pos[m]; ds, i = cKDTree(R['Q']).query(pts, k=24, workers=-1); w = R['W'][i] / (ds + .2) ** 2; col = (C[i] * w[..., None]).sum(1) / w.sum(1)[:, None]
# релеф от пълния скан: посока на стената и вдлъбнатини (по-тъмни)
ds, i = cKDTree(V).query(pts, k=24, workers=-1); w = 1 / (ds + .12) ** 2; nr = (R['N'][i] * w[..., None]).sum(1); nr /= np.linalg.norm(nr, axis=1)[:, None] + 1e-9
cell = np.unique(np.floor(V / .12).astype(int), axis=0, return_index=True)[1]; sm = V[cell]; tr = cKDTree(sm); _, i = tr.query(sm, k=40, workers=-1); nn = R['N'][cell]; cav = np.einsum('ij,ij->i', sm[i].mean(1) - sm, nn); cav = cav[tr.query(pts, k=3, workers=-1)[1]].mean(1)
col = 255 * (col / 255) ** .72 * 1.1 * np.clip(1 - cav * 2.2, .7, 1.08)[:, None]
# златото на куполите се е смесило с камъка в смалената текстура: връщаме го по мястото им (изток, север, от, до, радиус)
for x, y, a, b, r in R['D']:
    k = (np.hypot(pts[:, 0] - x, pts[:, 1] - y) < r) & (pts[:, 2] > a) & (pts[:, 2] < b); l = col[k].mean(1)[:, None]; col[k] = (.35 + .65 * l / max(l.mean(), 1)) * [206, 168, 96]
from scipy.ndimage import distance_transform_edt
j = distance_transform_edt(~m, return_distances=False, return_indices=True)
def save(val, name, q): img = np.zeros((S, S, 3)); img[m] = val; Image.fromarray(img[j[0], j[1]].clip(0, 255).astype('u1')).save(out + name, quality=q, optimize=True)
save(col, '/cathedral.jpg', 84); save((np.c_[-nr[:, 0], nr[:, 2], nr[:, 1]] * .5 + .5) * 255, '/cathedral-normal.jpg', 84)
# в света на играта: x = -изток, y = височина, z = север
g = lambda q: np.c_[-q[:, 0], q[:, 2], q[:, 1]].astype('<f4')
P, Nn, UV, I = g(pv), g(vn[vm]), uv.astype('<f4'), ix.astype('<u2' if len(vm) < 65535 else '<u4').ravel()
blob, views = b'', []
for a, t in ((P, 34962), (Nn, 34962), (UV, 34962), (I, 34963)):
    b = a.tobytes(); views.append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(b), 'target': t}); blob += b + b'\0' * (-len(b) % 4)
A = lambda i, c, n, t, **k: {'bufferView': i, 'componentType': c, 'count': n, 'type': t, **k}
j = {'asset': {'version': '2.0', 'generator': 'moto-duel', 'extras': {'title': 'Varna Cathedral', 'author': 'minty_refresh', 'license': 'CC-BY-4.0', 'source': 'https://sketchfab.com/3d-models/varna-cathedral-828e7afa124243f6b96b5ac1f4b9656d', 'changes': 'cropped, scaled, simplified, re-textured'}},
     'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'name': 'cathedral', 'mesh': 0}], 'meshes': [{'name': 'cathedral', 'primitives': [{'attributes': {'POSITION': 0, 'NORMAL': 1, 'TEXCOORD_0': 2}, 'indices': 3}]}],
     'accessors': [A(0, 5126, len(P), 'VEC3', min=P.min(0).tolist(), max=P.max(0).tolist()), A(1, 5126, len(P), 'VEC3'), A(2, 5126, len(P), 'VEC2'), A(3, 5123 if I.dtype == '<u2' else 5125, len(I), 'SCALAR')], 'bufferViews': views, 'buffers': [{'byteLength': len(blob)}]}
h = json.dumps(j).encode(); h += b' ' * (-len(h) % 4)
open(out + '/cathedral.glb', 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(h) + len(blob)) + struct.pack('<I4s', len(h), b'JSON') + h + struct.pack('<I4s', len(blob), b'BIN\0') + blob)
