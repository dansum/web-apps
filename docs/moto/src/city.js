// Центърът на Варна. Улици, маркировка, сгради, площи и дървета са по карта (bgtracks.js), фасадите са измислени.
// Катедралата, общината, хотел „Черно море“ и ФКЦ са отделни опростени модели на истинските си места.
import * as THREE from 'three';
import { VARNA } from './bgtracks.js';
import { tr } from './lang.js';
import { clamp, mod, rng } from './util.js';
import * as TX from './textures.js';
import { glb } from './bike3d.js';

let CATH = null;
export async function loadCathedral() {   // „Varna Cathedral“ от minty_refresh, CC BY 4.0 (assets/CREDITS.md)
  if (CATH) return;
  try { const at = f => new URL('../assets/' + f, import.meta.url).href, [m, t, n] = await Promise.all([glb(at('cathedral.glb')), ...['cathedral.jpg', 'cathedral-normal.jpg'].map(f => new THREE.TextureLoader().loadAsync(at(f)))]); t.flipY = n.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; CATH = { g: m.g.cathedral, map: t, n }; } catch { /* остава опростеният модел */ }
}

const V = (x, y, z) => new THREE.Vector3(x, y, z), CELL = 8, SHOP = 6, RIB = 4, HOTEL = 5;
const WALLS = ['#f3e3c3', '#ecd2b4', '#e9e4d8', '#d9c7a8', '#e3b99a', '#cfd6d2', '#f1ead9', '#d8a58a', '#c9d3dc', '#efe0b8'];
const pairs = a => { const p = []; for (let i = 0; i < a.length; i += 2) p.push([-a[i], a[i + 1]]); return p; };   // светът е огледален на картата: x3 = -x
const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z); };

// Улицата, по която се кара на място s
export function streetAt(T, s) { const i = mod(s, T.len) / T.len * VARNA.n; let r = VARNA.streets[VARNA.streets.length - 1]; for (const q of VARNA.streets) if (q[0] <= i) r = q; return r[2]; }

export class City {
  constructor(world) {
    this.w = world; this.b = []; this.grid = new Map(); this.trees = [];
    this.marks = Object.fromEntries(Object.entries(VARNA.marks).map(([k, a]) => [k, pairs(a)]));
    for (const a of VARNA.buildings) this.b.push(this.solid(pairs(a.slice(1)).reverse(), a[0]));
    for (const k of ['cathedral', 'hotel', 'fkc']) this.solid(this.marks[k], 0);
    const s = VARNA.shore.map(([x, y]) => [-x, y]), far = (a, b) => { const l = Math.hypot(a[0] - b[0], a[1] - b[1]); return [a[0] + (a[0] - b[0]) / l * 9000, a[1] + (a[1] - b[1]) / l * 9000]; };
    this.shore = [far(s[0], s[1]), ...s, far(s[s.length - 1], s[s.length - 2])];
    this.paint();
  }
  solid(p, f) {
    const b = { f, p, cx: p.reduce((s, q) => s + q[0], 0) / p.length, cz: p.reduce((s, q) => s + q[1], 0) / p.length }, xs = p.map(q => q[0]), zs = p.map(q => q[1]);
    for (let i = Math.floor((Math.min(...xs) - 12) / CELL); i <= (Math.max(...xs) + 12) / CELL; i++) for (let j = Math.floor((Math.min(...zs) - 12) / CELL); j <= (Math.max(...zs) + 12) / CELL; j++) { const k = i * 4096 + j; (this.grid.get(k) || this.grid.set(k, []).get(k)).push(b); }
    return b;
  }
  near(x, z) { return this.grid.get(Math.floor(x / CELL) * 4096 + Math.floor(z / CELL)) || []; }
  hit(x, z, r) { return this.near(x, z).some(({ p }) => inside(p, x, z) || p.some((q, i) => segD(x, z, q, p[(i + 1) % p.length]) < r)); }
  // Разстояние до брега: положително = навътре в морето
  sea(x, z) {
    let m = 1e18, sg = -1;
    for (let i = 0; i + 1 < this.shore.length; i++) { const a = this.shore[i], b = this.shore[i + 1], d = segD(x, z, a, b); if (d < m) { m = d; sg = (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]) > 0 ? 1 : -1; } }
    return sg * m;
  }
  // Земята между сградите като снимка отгоре; прозрачното е трева
  paint() {
    const { T } = this.w, S = this.w.q.shadow >= 2048 ? 4096 : 2048, xs = [...T.x], zs = [...T.z], x0 = Math.min(...xs) - 230, z0 = Math.min(...zs) - 230, span = Math.max(Math.max(...xs) - x0, Math.max(...zs) - z0) + 230, k = S / span, [c, g] = TX.canvas(S, S);
    const line = p => { g.beginPath(); p.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo']((x - x0) * k, S - (z - z0) * k)); }, pen = (col, w, dash = []) => { g.strokeStyle = col; g.lineWidth = w * k; g.setLineDash(dash.map(d => d * k)); g.stroke(); };
    g.lineJoin = g.lineCap = 'round';
    for (const b of this.b) { line(b.p); g.closePath(); g.fillStyle = '#918b80'; g.fill(); pen('#918b80', 13); }
    for (const m of ['cathedral', 'hotel', 'fkc']) { line(this.marks[m]); g.closePath(); g.fillStyle = '#b3a792'; g.fill(); pen('#b3a792', 22); }
    const A = VARNA.areas.map(a => [a[0], pairs(a.slice(1))]);
    for (const [t, p] of A) if (t !== 1) { line(p); g.closePath(); g.fillStyle = t === 2 ? '#a89c89' : '#d9c79c'; g.fill(); }
    g.globalCompositeOperation = 'destination-out'; for (const [t, p] of A) if (t === 1) { line(p); g.closePath(); g.fillStyle = '#000'; g.fill(); } g.globalCompositeOperation = 'source-over';
    const R = VARNA.roads.map(a => [a[0], a[1], pairs(a.slice(2))]), foot = R.filter(r => !r[1]), car = R.filter(r => r[1]);
    for (const [w, , p] of foot) { line(p); pen('#aa9d8b', w); }
    for (const [w, , p] of car) { line(p); pen('#a29b90', w + 5); }
    g.lineCap = 'butt'; for (const [w, , p] of car) { line(p); pen('#4b4d50', w); }
    for (const [w, n, p] of car) { if (n < 2 || w < 8) continue; for (let q = 1; q < n; q++) { const d = (q - n / 2) * w / n, o = p.map((a, i) => { const b = p[Math.min(i + 1, p.length - 1)], e = p[Math.max(i - 1, 0)], l = Math.hypot(b[0] - e[0], b[1] - e[1]) || 1; return [a[0] + (b[1] - e[1]) / l * d, a[1] - (b[0] - e[0]) / l * d]; }); line(o); pen('#d8d8d4', 0.35, [3, 5]); } }
    const m = 512, [, h] = TX.canvas(m, m); h.drawImage(c, 0, 0, m, m); this.mask = h.getImageData(0, 0, m, m).data;
    this.view = [x0, z0, 1 / span]; this.tex = TX.tex(c, { repeat: false });
  }
  green(x, z) { const [x0, z0, k] = this.view, u = Math.floor((x - x0) * k * 512), v = 511 - Math.floor((z - z0) * k * 512); return u < 0 || v < 0 || u > 511 || v > 511 ? true : this.mask[(v * 512 + u) * 4 + 3] < 40; }
  // За шейдъра на пътя: [разстояние до пешеходна пътека, ленти (+10 = двупосочна, 0 = пешеходна улица), разстояние до стрелки] за всяка стъпка от оста
  roadData() {
    const { T } = this.w, D = new Float32Array(T.n * 4), at = VARNA.cross.map(f => f * T.len), ar = VARNA.lights.map(f => f * T.len - 26), dist = (s, L) => { let b = 1e3; for (const q of L) { let d = mod(s - q + T.len / 2, T.len) - T.len / 2; if (Math.abs(d) < Math.abs(b)) b = d; } return b; };
    for (let i = 0; i < T.n; i++) { const s = i * T.ds, r = VARNA.streets.findLast(q => q[0] <= i / T.n * VARNA.n); D.set([dist(s, at), r[1], dist(s, ar), 0], i * 4); }
    const t = new THREE.DataTexture(D, T.n, 1, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t;
  }

  build(Kit) {
    const { w } = this, { T } = w, r = rng(90), kit = new Kit(), walls = Array.from({ length: 7 }, () => ({ P: [], U: [], C: [] })), roof = { P: [], C: [] }, c = new THREE.Color();
    const tri = (o, pts, uv) => { for (const p of pts) o.P.push(...p); if (uv) for (const u of uv) o.U.push(...u); for (let i = 0; i < 3; i++) o.C.push(c.r, c.g, c.b); };
    const quad = (o, a, b, y0, y1, u, v0, v1) => { const A = [a[0], y0, a[1]], B = [b[0], y0, b[1]], D = [b[0], y1, b[1]], E = [a[0], y1, a[1]]; tri(o, [A, D, B], [[0, v0], [u, v1], [u, v0]]); tri(o, [A, E, D], [[0, v0], [0, v1], [u, v1]]); };
    const flat = (p, y) => { for (const t of THREE.ShapeUtils.triangulateShape(p.map(q => new THREE.Vector2(q[0], q[1])), [])) tri(roof, t.map(i => [p[i][0], y, p[i][1]])); };
    const base = p => { let low = 1e9, high = -1e9; for (const [x, z] of p) { const y = w.ground(x, z); low = Math.min(low, y); high = Math.max(high, y); } return [low, high]; };
    // стена около очертание p: вид фасада, цвят, височини; bay = ширина на един прозорец
    const block = (p, kind, tint, y0, H, fl, bay = 3.1) => { c.set(tint); p.forEach((a, i) => { const b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L > 0.2) quad(walls[kind], b, a, y0, H, L < bay * 0.7 ? 0.02 : Math.max(1, Math.round(L / bay)) / 2, 0, fl / 2); }); };
    for (const b of this.b) {
      const n = b.p.length, [low, high] = base(b.p); if (high < 1.5) continue;
      const area = Math.abs(b.p.reduce((s, p, i) => { const q = b.p[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2, f = b.f, y0 = Math.min(high, low + 2), shop = f > 1 && area > 90, gh = shop ? 3.9 : 0, H = y0 + gh + (f - (shop ? 1 : 0)) * 3.05;
      const kind = f >= 5 ? (area > 900 && r() < 0.3 ? 3 : r() < 0.65 ? 1 : 2) : area > 1500 ? 2 : r() < 0.7 ? 0 : 1, tint = kind === 3 ? '#dfe6ec' : WALLS[r() * WALLS.length | 0], dim = 0.72 + r() * 0.2, shade = new THREE.Color(tint).multiplyScalar(dim);
      block(b.p, kind, shade, y0 + gh, H, f - (shop ? 1 : 0)); if (shop) { c.set('#ffffff').multiplyScalar(0.85); b.p.forEach((p, i) => { const q = b.p[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L > 0.2) quad(walls[SHOP], q, p, y0, y0 + gh, L < 2.4 ? 0.01 : Math.max(1, Math.round(L / 4)) / 6, 0, 1); }); }
      b.p.forEach((A, i) => { const B = b.p[(i + 1) % n]; c.set('#8f8b84'); tri(roof, [[B[0], low - 3, B[1]], [A[0], y0, A[1]], [A[0], low - 3, A[1]]]); tri(roof, [[B[0], low - 3, B[1]], [B[0], y0, B[1]], [A[0], y0, A[1]]]); });
      // покрив: керемиден за ниските изпъкнали сгради, иначе плосък
      let convex = n <= 8; for (let i = 0; i < n && convex; i++) { const p = b.p[i], q = b.p[(i + 1) % n], t = b.p[(i + 2) % n]; if ((q[0] - p[0]) * (t[1] - q[1]) - (q[1] - p[1]) * (t[0] - q[0]) > 1) convex = false; }
      if (convex && f <= 4 && area < 700) {
        c.set(['#9c4a2f', '#a9563a', '#8a4430'][r() * 3 | 0]); const k = 0.72, rise = clamp(Math.sqrt(area) * 0.17, 1.2, 3.4), top = b.p.map(p => [p[0] + (b.cx - p[0]) * k, p[1] + (b.cz - p[1]) * k]), ov = b.p.map(p => { const l = Math.hypot(p[0] - b.cx, p[1] - b.cz) || 1; return [p[0] + (p[0] - b.cx) / l * 0.4, p[1] + (p[1] - b.cz) / l * 0.4]; });
        for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = [ov[i][0], H, ov[i][1]], B = [ov[j][0], H, ov[j][1]], D = [top[j][0], H + rise, top[j][1]], E = [top[i][0], H + rise, top[i][1]]; tri(roof, [B, D, A]); tri(roof, [A, D, E]); } flat(top, H + rise);
      } else {
        c.set(r() < 0.5 ? '#7d7a76' : '#918c84'); flat(b.p, H);
        c.copy(shade).multiplyScalar(0.9); b.p.forEach((p, i) => { const q = b.p[(i + 1) % n]; tri(roof, [[q[0], H, q[1]], [p[0], H + 0.7, p[1]], [p[0], H, p[1]]]); tri(roof, [[q[0], H, q[1]], [q[0], H + 0.7, q[1]], [p[0], H + 0.7, p[1]]]); });
        if (area > 220 && f > 3) kit.box(3.4, 2.6, 4.2, b.cx, H + 1.2, b.cz, '#a7a29a');
      }
    }
    // Община Варна: 15 етажа, 45 м
    { const p = this.marks.obshtina, [, g] = base(p), H = g + 45; block(p, RIB, '#e6e0d2', g, H, 15, 1.9); c.set('#8d8f90'); flat(p, H); const x = p.reduce((s, q) => s + q[0], 0) / p.length, z = p.reduce((s, q) => s + q[1], 0) / p.length; kit.box(11, 3.4, 9, x, H + 1.7, z, '#cfcabd'); this.sign(tr('ОБЩИНА ВАРНА'), x, H + 2.4, z, 20, 3, '#17315c', 8); }
    // Хотел „Черно море“: нисък корпус по очертанието и кула от 22 етажа, 72 м
    { const p = this.marks.hotel, [low, g] = base(p), H = g + 8; c.set('#8f8b84'); block(p, 3, '#d8cdb8', low - 2, H, 2, 3.4); c.set('#98958d'); flat(p, H); const a = Math.atan2(-24.8, 26.3), cx = p[0][0] - 9, cz = p[0][1] - 35, ux = -Math.cos(a), uz = Math.sin(a), q = [[-22, -8], [22, -8], [22, 8], [-22, 8]].map(([l, s]) => [cx + ux * l - uz * s, cz + uz * l + ux * s]), top = g + 70;
      block(q, HOTEL, '#ece2cf', H - 0.5, top, 20, 3.4); c.set('#8b8a86'); flat(q, top); const M = new THREE.Matrix4().makeRotationY(Math.atan2(-uz, ux)).setPosition(cx, 0, cz); kit.box(16, 4, 9, 0, top + 1.6, 0, '#d9d0bd', M); kit.box(44.6, 1.1, 16.6, 0, top + 0.2, 0, '#e9e1d0', M); kit.box(1.2, top - H, 16.8, -22, (top + H) / 2, 0, '#e3d8c2', M); kit.box(1.2, top - H, 16.8, 22, (top + H) / 2, 0, '#e3d8c2', M);
      const n = Math.atan2(-uz, ux); for (const f of [0, Math.PI]) this.plate(tr('ХОТЕЛ ЧЕРНО МОРЕ'), V(0, top + 3.4, 8.6).applyAxisAngle(V(0, 1, 0), n + f).add(V(cx, 0, cz)), n + f, 30, 3.6, '#103a6e', null); }
    // Фестивален и конгресен център: кафяв нисък корпус и кръгла зала със зелен покрив
    { const p = this.marks.fkc, [low, g] = base(p), H = g + 8.5; block(p, 3, '#8a6a52', low - 2, H, 2, 4); c.set('#8c8a78'); flat(p, H); const x = p[0][0] - 13.4, z = p[0][1] + 4.7, at = y => new THREE.Matrix4().makeTranslation(x, y, z); kit.add(new THREE.CylinderGeometry(19, 19, 15, 40, 1, true), '#6b4f3d', at(g + 7)); kit.add(new THREE.CylinderGeometry(19.6, 19.6, 1, 40), '#54685f', at(g + 14.4)); kit.add(new THREE.ConeGeometry(19.2, 3.2, 40), '#79ab9b', at(g + 16.4)); for (let i = 0; i < 40; i++) kit.box(0.35, 14, 0.5, 0, g + 7, 19.1, '#8a6a52', new THREE.Matrix4().makeRotationY(i * Math.PI / 20).setPosition(x, 0, z)); }
    { // сканираният модел; ако не се е заредил, остава опростеният
      const p = this.marks.cathedral; let A = 0, X = 0, Z = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], q = a[0] * b[1] - b[0] * a[1]; A += q; X += (a[0] + b[0]) * q; Z += (a[1] + b[1]) * q; }); X /= 3 * A; Z /= 3 * A;
      if (CATH) { const m = new THREE.Mesh(CATH.g, new THREE.MeshStandardMaterial({ map: CATH.map, normalMap: CATH.n, normalMapType: THREE.ObjectSpaceNormalMap, roughness: 0.85 })); m.position.set(X, w.ground(X, Z) + 0.05, Z); m.castShadow = m.receiveShadow = true; w.group.add(m);
        // плътна основа зад местата, които дърветата са закрили при сканирането
        const n = p.length, sg = A > 0 ? 1 : -1, y = w.ground(X, Z), dir = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l * sg, (b[0] - a[0]) / l * sg]; }, core = p.map((a, i) => { const u = dir(p[(i + n - 1) % n], a), v = dir(a, p[(i + 1) % n]), l = Math.hypot(u[0] + v[0], u[1] + v[1]) || 1; return [a[0] + (u[0] + v[0]) / l * 1.9, a[1] + (u[1] + v[1]) / l * 1.9]; });
        c.set('#b5a68e'); core.forEach((a, i) => { const b = core[(i + 1) % n]; tri(roof, [[a[0], y - 2, a[1]], [b[0], y + 12.5, b[1]], [b[0], y - 2, b[1]]]); tri(roof, [[a[0], y - 2, a[1]], [a[0], y + 12.5, a[1]], [b[0], y + 12.5, b[1]]]); }); c.set('#6d6a66'); flat(core, y + 12.5); }
      else { const xs = p.map(q => q[0]); this.cathedral(kit, Math.min(...xs) + 22.7, w.ground(X, Z), Z); }
    }

    const mesh = (o, mat) => { if (!o.P.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.C, 3)); if (o.U) g.setAttribute('uv', new THREE.Float32BufferAttribute(o.U, 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; w.group.add(m); };
    walls.forEach((o, i) => mesh(o, new THREE.MeshStandardMaterial({ map: i < SHOP ? TX.facadeTexture(i) : TX.shopTexture(), vertexColors: true, roughness: i === 3 ? 0.35 : 0.85, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide })));
    mesh(roof, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide }));

    // Улични лампи, светофари на истинските места, табели с имената на улиците и дървета покрай пътя
    const edge = (s, side, o) => { const i = Math.floor(mod(s, T.len) / T.ds) % T.n, e = side * ((side > 0 ? T.extL : T.extR)[i] + o), M = w.frame(s, e), p = V(0, 0, 0).applyMatrix4(M); return w.near(p.x, p.z).d < Math.abs(e) - 1.5 ? null : [M, p]; };
    for (let s = 20, side = 1; s < T.len; s += 38, side = -side) { const q = edge(s, side, -0.15); if (!q) continue; const [M] = q; kit.tube(V(0, -0.5, 0), V(0, 8.6, 0), 0.08, '#4c5257', M); kit.tube(V(0, 8.6, 0), V(-side * 1.9, 9.1, 0), 0.05, '#4c5257', M); kit.box(0.7, 0.12, 0.28, -side * 2.1, 9.1, 0, '#d9dcd8', M); }
    for (const f of VARNA.lights) for (const side of [1, -1]) { const q = edge(f * T.len - 4, side, -0.2); if (!q) continue; const [M] = q; kit.tube(V(0, -0.5, 0), V(0, 5.6, 0), 0.09, '#3f4549', M); kit.tube(V(0, 5.6, 0), V(-side * 3.6, 5.9, 0), 0.06, '#3f4549', M); for (const [x, y] of [[-side * 3.6, 5.5], [-side * 0.3, 3.1]]) { kit.box(0.36, 1.05, 0.26, x, y, 0, '#17191b', M); ['#4a1512', '#4d3c10', '#25d06a'].forEach((k, j) => kit.box(0.2, 0.2, 0.05, x, y + 0.32 - j * 0.32, -0.15, k, M)); } }
    let last = ''; for (const [i, , name] of VARNA.streets) { if (name === last || !name) continue; last = name; for (const side of [1, -1]) { const q = edge(i / VARNA.n * T.len + 14, side, -0.25); if (!q) continue; const [M] = q, L = 1.1 + name.length * 0.13; kit.tube(V(0, -0.5, 0), V(0, 3.1, 0), 0.05, '#5a6066', M); const e = V(0, 0, 0).applyMatrix4(M), h = T.h[Math.floor((i / VARNA.n * T.len + 14) / T.ds) % T.n]; this.plate(tr(name), V(-side * L * 0.4, 2.85, -0.08).applyMatrix4(M), h + Math.PI, L, 0.5, '#fff', '#1b4c9c'); } }
    const tree = (x, z) => { if (w.near(x, z).d > 12.6 && !this.hit(x, z, 2.2)) this.trees.push([x, z]); };
    pairs(VARNA.trees).forEach(p => tree(...p));
    for (const side of [1, -1]) for (let s = 0; s < T.len; s += 10.5) { const n = streetAt(T, s); if (!/Сливница|Приморски|Мария/.test(n)) continue; const i = Math.floor(s / T.ds) % T.n, d = side * 14.2; tree(T.x[i] + T.tz[i] * d + (r() - 0.5), T.z[i] - T.tx[i] * d + (r() - 0.5)); }
    w.group.add(kit.build(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })));
  }
  // Надпис: ъгъл h = накъде гледа лицето
  plate(text, pos, h, W, H, fg, bg) {
    const [c, g] = TX.canvas(1024, Math.max(64, Math.round(1024 * H / W))); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = fg; g.lineWidth = c.height * 0.05; g.strokeRect(c.height * 0.07, c.height * 0.07, c.width - c.height * 0.14, c.height * 0.86); }
    g.fillStyle = fg; g.font = `800 ${c.height * (bg ? 0.62 : 0.9)}px "Sofia Sans Extra Condensed", "Arial Narrow", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 512, c.height * 0.54, 980);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: TX.tex(c, { repeat: false }), transparent: !bg, alphaTest: bg ? 0 : 0.3, roughness: 0.6 })); m.position.copy(pos); m.rotation.y = h; this.w.group.add(m);
  }
  // Надпис на покрив, обърнат към най-близкото място от пистата
  sign(text, x, y, z, W, H, fg, off) { const p = this.w.near(x, z).p, h = Math.atan2(p[0] - x, p[1] - z); this.plate(text, V(x + Math.sin(h) * off, y, z + Math.cos(h) * off), h, W, H, fg, '#e9e4d6'); }

  // Катедралата „Успение Богородично“: светъл камък на ивици, златни куполи, камбанария на запад и три апсиди на изток
  cathedral(k, x, y, z) {
    const M = new THREE.Matrix4().makeRotationY(0.1).setPosition(x, y, z), at = (X, Y, Z) => new THREE.Matrix4().makeTranslation(X, Y, Z).premultiply(M), st = '#e6dac2', dk = '#d3b492', tr = '#cdbb98', au = '#dba62c', gl = '#333a40', rf = '#6d6a66';
    // тяло с редуващи се каменни ивици
    const body = (W, H, D, X, Y, Z, n = Math.round(H / 1.5)) => { for (let i = 0; i < n; i++) k.box(W + (i % 2) * 0.05, H / n, D + (i % 2) * 0.05, X, Y + (i + 0.5) * H / n, Z, i % 2 ? dk : st, M); };
    const win = (X, Y, Z, w, h, side) => { const f = side ? [0.3, h, w] : [w, h, 0.3], g = new THREE.CylinderGeometry(w / 2, w / 2, 0.3, 14); side ? g.rotateZ(Math.PI / 2) : g.rotateX(Math.PI / 2); const F = side ? [0.24, h + 0.4, w + 0.7] : [w + 0.7, h + 0.4, 0.24], q = new THREE.CylinderGeometry(w / 2 + 0.35, w / 2 + 0.35, 0.24, 14); side ? q.rotateZ(Math.PI / 2) : q.rotateX(Math.PI / 2); k.box(...F, X, Y - 0.1, Z, tr, M); k.add(q, tr, at(X, Y + h / 2, Z)); k.box(...f, X, Y, Z, gl, M); k.add(g, gl, at(X, Y + h / 2, Z)); };
    const drum = (r, X, Y, Z, h = 1.6) => { k.add(new THREE.CylinderGeometry(r * 0.92, r * 0.92, r * h, 20), st, at(X, Y + r * h / 2, Z)); for (let a = 0; a < 8; a++) k.box(r * 0.26, r * 0.95, 0.12, 0, Y + r * h * 0.52, r * 0.92, gl, M.clone().multiply(new THREE.Matrix4().makeRotationY(a * Math.PI / 4).setPosition(X, 0, Z))); k.add(new THREE.CylinderGeometry(r * 1.03, r * 1.03, 0.35, 20), tr, at(X, Y + r * h, Z));
      const prof = [[1, 0], [1.06, 0.25], [1.0, 0.55], [0.78, 0.88], [0.45, 1.12], [0.16, 1.3], [0.06, 1.5], [0, 1.52]].map(([a, b]) => new THREE.Vector2(a * r, b * r)); k.add(new THREE.LatheGeometry(prof, 24), au, at(X, Y + r * h, Z)); const t = Y + r * (h + 1.5); k.box(0.16, r * 0.62, 0.16, X, t + r * 0.3, Z, au, M); k.box(0.16, 0.16, r * 0.34, X, t + r * 0.36, Z, au, M); };
    body(33, 17, 21, 0, -2, 0); body(17, 17, 31, 0, -2, 0); k.box(34, 0.6, 22, 0, 15.2, 0, tr, M); k.box(18, 0.6, 32, 0, 15.2, 0, tr, M); k.box(31, 1.4, 19, 0, 16, 0, rf, M); k.box(15, 1.4, 29, 0, 16, 0, rf, M); body(14, 5, 14, 0, 16, 0, 4); k.box(15, 0.6, 15, 0, 21.2, 0, tr, M);
    for (const s of [-1, 1]) { for (const q of [-5.4, 0, 5.4]) win(q, 7.6, s * 15.55, q ? 1.6 : 2.6, 5, false); for (const q of [-12.5, 12.5]) win(q, 7.6, s * 10.55, 1.6, 5, false); for (const q of [-12.5, -5.4, 0, 5.4, 12.5]) win(q, 2, s * (Math.abs(q) > 9 ? 10.55 : 15.55), 1.1, 1.8, false); }
    for (const q of [-6.6, 6.6]) win(16.55, 7.6, q, 1.6, 5, true);
    for (const [Z, r] of [[0, 4.4], [-7, 2.9], [7, 2.9]]) { k.add(new THREE.CylinderGeometry(r, r, 13, 18), st, at(-16.5, 4.5, Z)); k.add(new THREE.CylinderGeometry(r + 0.3, r + 0.3, 0.5, 18), tr, at(-16.5, 11, Z)); k.add(new THREE.SphereGeometry(r, 18, 8, 0, 6.2832, 0, 1.5708).scale(1, 0.55, 1), rf, at(-16.5, 11.2, Z)); }
    drum(5.6, 0, 21.4, 0); for (const [a, b] of [[10.5, 8.2], [-10.5, 8.2], [10.5, -8.2], [-10.5, -8.2]]) drum(2.5, a, 16.4, b);
    body(8, 27, 8, 18.7, -2, 0); for (const Y of [15, 21.5]) { for (const q of [-1.7, 1.7]) { win(18.7 + q, Y, 4.05, 1.5, 2.8, false); win(18.7 + q, Y, -4.05, 1.5, 2.8, false); win(22.75, Y, q, 1.5, 2.8, true); } k.box(8.7, 0.45, 8.7, 18.7, Y - 2.6, 0, tr, M); } k.box(8.9, 0.6, 8.9, 18.7, 25.2, 0, tr, M); win(22.75, 2.4, 0, 2.6, 4.4, true); drum(3.1, 18.7, 25.4, 0, 1.3);
    for (let i = 0; i < 5; i++) k.box(5 - i * 0.7, 0.3, 11 - i, 24.2, -0.9 + i * 0.3, 0, '#c9c1b0', M);
  }
}
