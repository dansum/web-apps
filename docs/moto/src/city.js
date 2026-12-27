// Центърът на Варна: истинските очертания на сградите (bgtracks.js), фасадите са измислени.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { VARNA } from './bgtracks.js';
import { heightAt } from './tracks.js';
import { clamp, rng } from './util.js';
import * as TX from './textures.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), CELL = 8;
const WALLS = ['#f3e3c3', '#ecd2b4', '#e9e4d8', '#d9c7a8', '#e3b99a', '#cfd6d2', '#f1ead9', '#d8a58a', '#c9d3dc', '#efe0b8'];

export class City {
  constructor(world) {
    this.w = world; this.b = []; this.grid = new Map();
    for (const a of VARNA.buildings) {
      const p = []; for (let i = 1; i < a.length; i += 2) p.push([-a[i], a[i + 1]]); p.reverse();   // светът е огледален на картата: x3 = -x
      const b = { f: a[0], p, cx: p.reduce((s, q) => s + q[0], 0) / p.length, cz: p.reduce((s, q) => s + q[1], 0) / p.length }; this.b.push(b);
      const xs = p.map(q => q[0]), zs = p.map(q => q[1]); b.box = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
      for (let i = Math.floor((b.box[0] - 12) / CELL); i <= (b.box[2] + 12) / CELL; i++) for (let j = Math.floor((b.box[1] - 12) / CELL); j <= (b.box[3] + 12) / CELL; j++) { const k = i * 4096 + j; (this.grid.get(k) || this.grid.set(k, []).get(k)).push(b); }
    }
    const s = VARNA.shore.map(([x, y]) => [-x, y]), far = (a, b) => { const l = Math.hypot(a[0] - b[0], a[1] - b[1]); return [a[0] + (a[0] - b[0]) / l * 9000, a[1] + (a[1] - b[1]) / l * 9000]; };
    this.shore = [far(s[0], s[1]), ...s, far(s[s.length - 1], s[s.length - 2])];
  }
  near(x, z) { return this.grid.get(Math.floor(x / CELL) * 4096 + Math.floor(z / CELL)) || []; }
  hit(x, z, r) { return this.near(x, z).some(({ box: q }) => x > q[0] - r && x < q[2] + r && z > q[1] - r && z < q[3] + r); }
  paved(x, z, d) { return d < 30 && this.sea(x, z) < -230 || this.near(x, z).length ? 1 : 0; }
  // Разстояние до брега: положително = навътре в морето
  sea(x, z) {
    let m = 1e18, sg = -1;
    for (let i = 0; i + 1 < this.shore.length; i++) {
      const [ax, az] = this.shore[i], [bx, bz] = this.shore[i + 1], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1), q = (ax + dx * t - x) ** 2 + (az + dz * t - z) ** 2;
      if (q < m) { m = q; sg = dx * (z - az) - dz * (x - ax) > 0 ? 1 : -1; }
    }
    return sg * Math.sqrt(m);
  }
  build(Kit) {
    const { w } = this, r = rng(90), kit = new Kit(), walls = [0, 1, 2, 3, 4].map(() => ({ P: [], U: [], C: [] })), roof = { P: [], C: [] }, c = new THREE.Color();
    const tri = (o, pts, uv) => { for (const p of pts) o.P.push(...p); if (uv) for (const u of uv) o.U.push(...u); for (let i = 0; i < 3; i++) o.C.push(c.r, c.g, c.b); };
    const quad = (o, a, b, y0, y1, u, v0, v1) => { const A = [a[0], y0, a[1]], B = [b[0], y0, b[1]], D = [b[0], y1, b[1]], E = [a[0], y1, a[1]]; tri(o, [A, D, B], [[0, v0], [u, v1], [u, v0]]); tri(o, [A, E, D], [[0, v0], [0, v1], [u, v1]]); };
    for (const b of this.b) {
      const g = w.ground(b.cx, b.cz), n = b.p.length;
      let low = g, high = g; for (const [x, z] of b.p) { const y = w.ground(x, z); low = Math.min(low, y); high = Math.max(high, y); }
      if (b.f === -4) { this.cathedral(kit, b.cx, g, b.cz); continue; }
      if (high < 1.5) continue;
      const area = Math.abs(b.p.reduce((s, p, i) => { const q = b.p[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2, f = b.f, y0 = Math.min(high, low + 2), shop = f > 1 && area > 90, gh = shop ? 3.9 : 0, H = y0 + gh + (f - (shop ? 1 : 0)) * 3.05;
      const kind = f >= 5 ? (area > 900 && r() < 0.3 ? 3 : r() < 0.65 ? 1 : 2) : area > 1500 ? 2 : r() < 0.7 ? 0 : 1, tint = kind === 3 ? '#dfe6ec' : WALLS[r() * WALLS.length | 0], dim = 0.72 + r() * 0.2;
      b.p.forEach((p, i) => {
        const q = b.p[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 0.2) return;
        c.set(tint).multiplyScalar(dim); const u = L < 2.4 ? 0.02 : Math.max(1, Math.round(L / 3.1)) / 2, fl = f - (shop ? 1 : 0);
        quad(walls[kind], q, p, y0 + gh, H, u, 0, fl / 2);
        if (shop) { c.set('#ffffff').multiplyScalar(0.85); quad(walls[4], q, p, y0, y0 + gh, L < 2.4 ? 0.01 : Math.max(1, Math.round(L / 4)) / 6, 0, 1); }
        c.set('#8f8b84'); const A = [p[0], p[1]], B = [q[0], q[1]], o = roof; tri(o, [[B[0], low - 3, B[1]], [A[0], y0, A[1]], [A[0], low - 3, A[1]]]); tri(o, [[B[0], low - 3, B[1]], [B[0], y0, B[1]], [A[0], y0, A[1]]]);
      });
      // покрив: керемиден за ниските изпъкнали сгради, иначе плосък
      let convex = n <= 8; for (let i = 0; i < n && convex; i++) { const p = b.p[i], q = b.p[(i + 1) % n], t = b.p[(i + 2) % n]; if ((q[0] - p[0]) * (t[1] - q[1]) - (q[1] - p[1]) * (t[0] - q[0]) > 1) convex = false; }
      if (convex && f <= 4 && area < 700) {
        c.set(['#9c4a2f', '#a9563a', '#8a4430'][r() * 3 | 0]); const k = 0.72, rise = clamp(Math.sqrt(area) * 0.17, 1.2, 3.4), top = b.p.map(p => [p[0] + (b.cx - p[0]) * k, p[1] + (b.cz - p[1]) * k]), ov = b.p.map(p => { const l = Math.hypot(p[0] - b.cx, p[1] - b.cz) || 1; return [p[0] + (p[0] - b.cx) / l * 0.4, p[1] + (p[1] - b.cz) / l * 0.4]; });
        for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = [ov[i][0], H, ov[i][1]], B = [ov[j][0], H, ov[j][1]], D = [top[j][0], H + rise, top[j][1]], E = [top[i][0], H + rise, top[i][1]]; tri(roof, [B, D, A]); tri(roof, [A, D, E]); if (i > 1) tri(roof, [[top[0][0], H + rise, top[0][1]], D, E].map((v, m) => m === 0 ? v : m === 1 ? E : [top[i - 1][0], H + rise, top[i - 1][1]])); }
      } else {
        c.set(r() < 0.5 ? '#7d7a76' : '#918c84'); const s2 = b.p.map(p => new THREE.Vector2(p[0], p[1]));
        for (const t of THREE.ShapeUtils.triangulateShape(s2, [])) tri(roof, t.map(i => [b.p[i][0], H, b.p[i][1]]));
        c.set(tint).multiplyScalar(dim * 0.9); b.p.forEach((p, i) => { const q = b.p[(i + 1) % n]; tri(roof, [[q[0], H, q[1]], [p[0], H + 0.7, p[1]], [p[0], H, p[1]]]); tri(roof, [[q[0], H, q[1]], [q[0], H + 0.7, q[1]], [p[0], H + 0.7, p[1]]]); });
        if (area > 220 && f > 3) kit.box(3.4, 2.6, 4.2, b.cx, H + 1.2, b.cz, '#a7a29a');
      }
    }
    const mesh = (o, mat) => { if (!o.P.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.C, 3)); if (o.U) g.setAttribute('uv', new THREE.Float32BufferAttribute(o.U, 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; w.group.add(m); };
    walls.forEach((o, i) => mesh(o, new THREE.MeshStandardMaterial({ map: i < 4 ? TX.facadeTexture(i) : TX.shopTexture(), vertexColors: true, roughness: i === 3 ? 0.35 : 0.85, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide })));
    mesh(roof, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide }));
    // улични лампи
    const { T } = w;
    for (let s = 20, side = 1; s < T.len; s += 38, side = -side) { const i = Math.floor(s / T.ds) % T.n, e = side * ((side > 0 ? T.extL : T.extR)[i] - 0.15), M = w.frame(s, e), p = V(0, 0, 0).applyMatrix4(M); if (w.near(p.x, p.z).d < Math.abs(e) - 1.5) continue; kit.tube(V(0, -0.5, 0), V(0, 8.6, 0), 0.08, '#4c5257', M); kit.tube(V(0, 8.6, 0), V(-side * 1.9, 9.1, 0), 0.05, '#4c5257', M); kit.box(0.7, 0.12, 0.28, -side * 2.1, 9.1, 0, '#d9dcd8', M); }
    w.group.add(kit.build(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })));
  }
  // Катедралата „Успение Богородично“, опростена: светъл камък, златни куполи и камбанария на запад
  cathedral(k, x, y, z) {
    const M = new THREE.Matrix4().makeTranslation(x, y, z), st = '#e4d8bf', tr = '#c9b690', au = '#d9a22e';
    const dome = (r, X, Y, Z) => { k.add(new THREE.CylinderGeometry(r * 0.92, r * 0.92, r * 1.5, 16), st, new THREE.Matrix4().makeTranslation(X, Y + r * 0.75, Z).premultiply(M)); for (let a = 0; a < 8; a++) k.box(r * 0.26, r * 0.95, 0.12, 0, Y + r * 0.8, r * 0.92, '#3b4247', M.clone().multiply(new THREE.Matrix4().makeRotationY(a * Math.PI / 4).setPosition(X, 0, Z))); k.add(new THREE.SphereGeometry(r, 20, 10, 0, 6.2832, 0, 1.5708).scale(1, 1.15, 1), au, new THREE.Matrix4().makeTranslation(X, Y + r * 1.5, Z).premultiply(M)); k.box(0.16, r * 0.7, 0.16, X, Y + r * 2.95, Z, au, M); k.box(r * 0.3, 0.16, 0.16, X, Y + r * 3.05, Z, au, M); };
    k.box(34, 18, 20, 0, 6, 0, st, M); k.box(18, 18, 32, 0, 6, 0, st, M); k.box(35, 0.7, 21, 0, 15, 0, tr, M); k.box(19, 0.7, 33, 0, 15, 0, tr, M); k.box(16, 6, 16, 0, 18, 0, st, M); k.box(16.8, 0.6, 16.8, 0, 21, 0, tr, M);
    for (const s of [-1, 1]) { for (let q = -2; q <= 2; q++) k.box(1.5, 6, 0.2, q * 3.2, 7, s * 16.05, '#3b4247', M); for (let q = -2; q <= 2; q++) k.box(0.2, 6, 1.5, s * 17.05, 7, q * 3.4, '#3b4247', M); }
    dome(6, 0, 21, 0); for (const [a, b] of [[11, 11], [-11, 11], [11, -11], [-11, -11]]) dome(2.4, a, 15, b);
    k.box(8, 30, 8, 19, 12, 0, st, M); for (const q of [14, 21]) k.box(8.2, 4, 2, 19, q, 0, '#3b4247', M); for (const q of [14, 21]) k.box(2, 4, 8.2, 19, q, 0, '#3b4247', M); k.box(8.8, 0.6, 8.8, 19, 27, 0, tr, M); dome(3.2, 19, 27, 0);
  }
}
