// Предмети за масата в опростените сцени (lowfi.js): корони, венци, карти, оръжия, свещи, кръстове,
// икони, сечива, документи, дребни предмети, шапки и знаци. Всеки модел връща група, а действието му
// е в userData.act(p, ctx) — p върви от 0 до 1, а в края предметът е пак на мястото си.
// Всички модели са опростени възстановки с малко полигони. Текстурите са нарисувани в canvas.
import { THREE } from '../../kit.js';
import { col } from './city.js';
import { rider } from './bulgar.js';
import { animal } from './thrace.js';

// ---------- общи помощници ----------
export const ease = (x) => x * x * (3 - 2 * x);
export const seg = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
export const bump = (p, a = 0.1, b = 0.9) => Math.sin(Math.PI * seg(p, a, b));   // 0 → 1 → 0
const GEO = new Map();
export const G = (key, make) => { if (!GEO.has(key)) GEO.set(key, make()); return GEO.get(key); };
export const box = (w, h, d, m) => new THREE.Mesh(G(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), m);
export const cyl = (rt, rb, h, m, s = 14) => new THREE.Mesh(G(`c${rt},${rb},${h},${s}`, () => new THREE.CylinderGeometry(rt, rb, h, s)), m);
export const sph = (r, m, ws = 14, hs = 10) => new THREE.Mesh(G(`s${r},${ws},${hs}`, () => new THREE.SphereGeometry(r, ws, hs)), m);
export const tor = (r, t, m, arc = Math.PI * 2, rs = 8, ts = 24) => new THREE.Mesh(G(`t${r},${t},${arc},${rs},${ts}`, () => new THREE.TorusGeometry(r, t, rs, ts, arc)), m);
export const lathe = (pts, m, s = 18) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), s), m);
export function at(g, o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; }
export function shapeMesh(pts, depth, m, bevel = 0.004) {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1 });
  geo.translate(0, 0, -depth / 2);
  return new THREE.Mesh(geo, m);
}
// Материал с рисунка от canvas. draw(x, w, h) рисува; redraw(fn) рисува наново (за действия).
export function paint(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: o.rough ?? 0.85, side: o.side ?? THREE.FrontSide, transparent: !!o.transparent });
  const redraw = (fn) => { x.clearRect(0, 0, w, h); fn(x, w, h); tex.needsUpdate = true; };
  redraw(draw);
  m.userData.redraw = redraw;
  return m;
}
export const GOLD = () => col(0xd4af37, { metal: 0.85, rough: 0.28 });
export const SILVER = () => col(0xc9ccd1, { metal: 0.85, rough: 0.3 });
export const BRONZE = () => col(0xa8743a, { metal: 0.7, rough: 0.4 });
export const IRON = () => col(0x5b5f66, { metal: 0.7, rough: 0.45 });
export const WOOD = () => col(0x7a5233, { rough: 0.85 });
export const DARKWOOD = () => col(0x4e3420, { rough: 0.85 });
export const STONE = () => col(0x9c9588, { rough: 0.95 });
const glowMat = (hex) => new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 0, roughness: 0.5 });
const flameMat = () => new THREE.MeshBasicMaterial({ color: 0xffb030, transparent: true, opacity: 0.95 });
function flame(g, x, y, z, s = 1) {
  const f = new THREE.Group(); f.position.set(x, y, z); f.scale.setScalar(s); g.add(f);
  const outer = new THREE.Mesh(G('flameO', () => new THREE.ConeGeometry(0.03, 0.1, 8).translate(0, 0.05, 0)), flameMat()); f.add(outer);
  const inner = new THREE.Mesh(G('flameI', () => new THREE.ConeGeometry(0.016, 0.06, 8).translate(0, 0.03, 0)), new THREE.MeshBasicMaterial({ color: 0xfff1b0 })); f.add(inner);
  return f;
}
// Пламъкът трепти и свети, докато on > 0.
function burn(f, light, on, t) {
  f.visible = on > 0.02;
  f.scale.set(on * (1 + Math.sin(t * 37) * 0.08), on * (1 + Math.sin(t * 53) * 0.15), on * (1 + Math.sin(t * 41) * 0.08));
  if (light) light.intensity = on * 1.6;
}
function lightAt(g, x, y, z, color = 0xffc070, d = 2.5) { const l = new THREE.PointLight(color, 0, d); l.position.set(x, y, z); g.add(l); return l; }
// Възглавничка за корони, венци, скиптри.
function cushion(g, w = 0.36, color = 0x8e1b24) {
  const m = col(color, { rough: 0.9 });
  const c = box(w, 0.07, w, m); c.position.y = 0.035; c.scale.set(1, 1, 1); g.add(c);
  const top = new THREE.Mesh(G(`cushTop${w}`, () => new THREE.SphereGeometry(w * 0.55, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2)), m);
  top.scale.set(1, 0.12, 1); top.position.y = 0.07; g.add(top);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) at(g, sph(0.018, GOLD(), 8, 6), sx * w / 2, 0.035, sz * w / 2);
  return 0.09;   // височина на горната част
}
// Поставка: кръгла основа и колонка (за шлемове, шапки, знаци).
function stand(g, h = 0.3, r = 0.12, m = DARKWOOD()) {
  at(g, cyl(r, r * 1.1, 0.04, m, 18), 0, 0.02, 0);
  at(g, cyl(0.02, 0.025, h, m, 8), 0, 0.04 + h / 2, 0);
  return 0.04 + h;
}
// Подвижна част: вдига се, завърта се и пак ляга на мястото си.
function liftTurn(part, p, h = 0.12) {
  const y0 = part.userData.y0 ?? (part.userData.y0 = part.position.y);
  part.position.y = y0 + h * bump(p, 0.05, 0.95);
  part.rotation.y = Math.PI * 2 * ease(seg(p, 0.15, 0.85));
}
const spinY = (part, p) => { part.rotation.y = Math.PI * 2 * ease(seg(p, 0.05, 0.95)); };

// ---------- корони и венци ----------
// kind: medieval (средновековна, с висулки), western (западна, с лилии), imperial (на Карл Велики),
// royal (царска/кралска от XIX–XX в.), pharaoh (двойната корона на фараона), fallen (свалена корона).
export function crown(kind = 'royal') {
  const g = new THREE.Group();
  const top = cushion(g);
  const c = new THREE.Group(); c.position.y = top; g.add(c);
  const gold = GOLD(), red = col(0xb3122e, { rough: 0.3, metal: 0.2 }), blue = col(0x1f4fa8, { rough: 0.3, metal: 0.2 }), pearl = col(0xf4f0e6, { rough: 0.35 });
  const band = (r, h) => { const b = new THREE.Mesh(G(`band${r},${h}`, () => new THREE.CylinderGeometry(r, r, h, 24, 1, true)), new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.85, roughness: 0.28, side: THREE.DoubleSide })); b.position.y = h / 2; c.add(b); return b; };
  if (kind === 'pharaoh') {
    const white = col(0xf2eee4, { rough: 0.7 }), redC = col(0xb42a22, { rough: 0.7 });
    at(c, lathe([[0, 0], [0.13, 0], [0.13, 0.1], [0.06, 0.12], [0.06, 0.24], [0.0, 0.26]], redC), 0, 0, 0);
    at(c, lathe([[0, 0.08], [0.085, 0.08], [0.07, 0.25], [0.04, 0.36], [0.03, 0.38], [0, 0.39]], white), 0, 0, -0.01);
    const curl = tor(0.035, 0.007, gold, Math.PI * 1.4); at(c, curl, 0, 0.16, 0.12, 0, 0, 0.6);
    const cobra = cyl(0.008, 0.012, 0.08, gold, 6); at(c, cobra, 0, 0.12, 0.13, 0.2);
  } else if (kind === 'imperial') {
    // Осем плочи с камъни, кръст отпред и дъга отгоре.
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2, h = i % 2 ? 0.13 : 0.17;
      const plate = box(0.1, h, 0.012, gold); at(c, plate, Math.sin(a) * 0.12, h / 2, Math.cos(a) * 0.12, 0, a);
      for (let k = 0; k < 3; k++) at(c, sph(0.012, [red, blue, pearl][(i + k) % 3], 8, 6), Math.sin(a) * 0.128, 0.03 + k * h * 0.3, Math.cos(a) * 0.128);
    }
    const arch = tor(0.12, 0.01, gold, Math.PI); at(c, arch, 0, 0.17, 0, 0, Math.PI / 2, 0);
    at(c, box(0.012, 0.08, 0.012, gold), 0, 0.2, 0.12); at(c, box(0.05, 0.012, 0.012, gold), 0, 0.22, 0.12);
  } else {
    const fallen = kind === 'fallen';
    const r = 0.12;
    band(r, 0.06);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; at(c, sph(0.009, i % 2 ? red : blue, 6, 4), Math.sin(a) * (r + 0.004), 0.03, Math.cos(a) * (r + 0.004)); }
    if (kind === 'medieval' || kind === 'western') {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const pt = kind === 'western'
          ? shapeMesh([[-0.03, 0], [0.03, 0], [0.02, 0.03], [0.035, 0.055], [0, 0.085], [-0.035, 0.055], [-0.02, 0.03]], 0.008, gold, 0.002)
          : shapeMesh([[-0.035, 0], [0.035, 0], [0, 0.07]], 0.008, gold, 0.002);
        at(c, pt, Math.sin(a) * r, 0.06, Math.cos(a) * r, 0, a);
        if (kind === 'medieval') at(c, sph(0.012, pearl, 8, 6), Math.sin(a) * r, 0.135, Math.cos(a) * r);
      }
      if (kind === 'medieval') for (const s of [-1, 1]) {   // висулки (препендулии) отстрани
        for (let k = 0; k < 4; k++) at(c, sph(0.009, k % 2 ? pearl : red, 6, 4), s * (r + 0.01), -0.01 - k * 0.025, 0);
      }
    } else {
      // royal / fallen: кадифена шапка, четири дъги, кълбо с кръст и хермелин.
      at(c, tor(r, 0.016, col(0xf3f0ea, { rough: 0.9 }), Math.PI * 2, 6, 24), 0, 0.005, 0, Math.PI / 2);
      const cap = new THREE.Mesh(G('crCap', () => new THREE.SphereGeometry(r * 0.95, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2)), col(0x8e1b24, { rough: 0.85 }));
      cap.scale.y = 0.95; cap.position.y = 0.06; c.add(cap);
      for (let i = 0; i < 4; i++) at(c, tor(r, 0.008, gold, Math.PI), 0, 0.06, 0, 0, (i * Math.PI) / 4);
      at(c, sph(0.022, gold, 10, 8), 0, 0.06 + r + 0.02, 0);
      at(c, box(0.01, 0.05, 0.01, gold), 0, 0.06 + r + 0.06, 0); at(c, box(0.035, 0.01, 0.01, gold), 0, 0.06 + r + 0.065, 0);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; at(c, sph(0.012, pearl, 6, 4), Math.sin(a) * r, 0.07, Math.cos(a) * r); }
    }
    if (fallen) {   // корона, паднала на масата до възглавничката
      c.rotation.z = 1.25; c.position.set(0.3, 0.13, 0.02);
      g.userData.act = (p) => { c.rotation.z = 1.25 + Math.sin(p * Math.PI * 6) * 0.12 * (1 - p); };
      return g;
    }
  }
  g.userData.act = (p) => liftTurn(c, p, 0.14);
  return g;
}
// Венец: laurel (лавров), olive (маслинов), flowers (цветя за 24 май).
export function wreath(kind = 'laurel') {
  const g = new THREE.Group();
  const top = kind === 'flowers' ? 0 : cushion(g, 0.4, 0x284a78);
  const w = new THREE.Group(); w.position.y = top + 0.02; g.add(w);
  const leaf = col(kind === 'olive' ? 0x8a9a6a : 0x3f6e2f, { rough: 0.7 });
  const r = kind === 'flowers' ? 0.2 : 0.14;
  at(w, tor(r, 0.008, col(0x5a4428), Math.PI * 2, 6, 32), 0, 0, 0, Math.PI / 2);
  const n = 26;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    for (const s of [-1, 1]) {
      const l = sph(0.022, leaf, 6, 4); l.scale.set(0.45, 0.25, 1.1);
      at(w, l, Math.sin(a) * (r + s * 0.018), 0.01, Math.cos(a) * (r + s * 0.018), 0, a + s * 0.5);
    }
    if (kind === 'flowers' && i % 2 === 0) at(w, sph(0.022, col([0xd8282b, 0xf5f2ea, 0xf3c13a, 0x3a6fc4][(i / 2) % 4], { rough: 0.6 }), 8, 6), Math.sin(a) * r, 0.03, Math.cos(a) * r);
    if (kind === 'olive' && i % 3 === 0) at(w, sph(0.01, col(0x2f3a22), 6, 4), Math.sin(a) * (r + 0.02), 0.02, Math.cos(a) * (r + 0.02));
  }
  if (kind === 'flowers') {   // венецът е на стойка и има лента в цветовете на знамето
    const st = new THREE.Group(); g.add(st);
    for (const s of [-1, 1]) at(st, cyl(0.008, 0.008, 0.55, DARKWOOD(), 6), s * 0.12, 0.25, -0.05, 0.12 * s, 0, 0.25 * s);
    at(st, cyl(0.008, 0.008, 0.5, DARKWOOD(), 6), 0, 0.24, 0.1, -0.4);
    w.position.set(0, 0.5, 0); w.rotation.x = Math.PI / 2 - 0.15;
    for (const [i, c] of [0xffffff, 0x00966e, 0xd62612].entries()) at(w, box(0.03, 0.002, 0.16, col(c)), -0.03 + i * 0.03, 0.012, -0.24);
    g.userData.act = (p) => { w.rotation.z = Math.sin(p * Math.PI * 4) * 0.06 * (1 - p); w.scale.setScalar(1 + 0.08 * bump(p)); };
    return g;
  }
  g.userData.act = (p) => liftTurn(w, p, 0.12);
  return g;
}
// Скиптър на възглавничка.
export function scepter() {
  const g = new THREE.Group();
  const top = cushion(g, 0.42);
  const s = new THREE.Group(); s.position.y = top + 0.02; g.add(s);
  at(s, cyl(0.012, 0.012, 0.5, GOLD(), 10), 0, 0, 0, 0, 0, Math.PI / 2);
  at(s, sph(0.035, GOLD(), 12, 10), 0.27, 0, 0);
  at(s, sph(0.018, col(0xb3122e, { rough: 0.3 }), 8, 6), 0.3, 0.025, 0);
  for (const x of [-0.1, 0, 0.1]) at(s, tor(0.016, 0.004, GOLD()), x, 0, 0, 0, Math.PI / 2);
  g.userData.act = (p) => liftTurn(s, p, 0.12);
  return g;
}

// ---------- карти ----------
// Приблизителни очертания (дължина, ширина). Само за картинка — не са точни граници.
const LAND = {
  europe: [[-9, 37], [-9, 43], [-2, 43.5], [-1.5, 46], [-4.5, 48.5], [-1.5, 49.5], [2, 51], [4, 52], [5, 53.4], [8.5, 53.7], [8.5, 55.5], [8, 57], [10.5, 57.7], [10.5, 55], [12.5, 54.4], [14, 54], [18.5, 54.8], [21, 55], [21, 57], [24, 57.5], [24, 59.5], [28, 60], [30, 60], [30, 62], [45, 62], [45, 45], [40, 47], [38, 47], [35, 45.5], [33.5, 44.5], [33, 46], [31, 46.5], [30, 45.5], [29, 44], [28, 42], [29, 41.2], [26, 40.5], [26, 41], [24, 40.8], [23, 40], [24, 38], [22, 36.5], [21.5, 37], [21, 38.5], [19.5, 40.5], [19.5, 42], [16, 43.5], [13.7, 45.5], [12.3, 45.3], [12.5, 44], [14, 42], [16, 41], [18.5, 40], [17, 39], [16.5, 38], [15.7, 38], [16, 39.5], [15, 40.2], [12.5, 41.5], [10.5, 43], [9, 44.3], [7.5, 43.8], [5, 43.3], [3, 43.3], [3.2, 42], [0.5, 40.5], [-0.3, 39.5], [0, 38.7], [-0.8, 37.6], [-2, 36.8], [-4.5, 36.7], [-6, 36.2], [-7, 37.2]],
  scandinavia: [[5, 58], [5.5, 62], [10, 64], [14, 67], [18, 69.5], [25, 71], [30, 70], [29, 66], [25.5, 65.5], [21.5, 63], [17.5, 61], [19, 59.5], [16.5, 57], [14.5, 56], [13, 55.5], [12.5, 56.5], [11, 58.8], [8, 58]],
  britain: [[-5.5, 50], [1.5, 51], [1.7, 52.7], [0, 53.5], [-1.5, 55], [-2, 57.5], [-3, 58.6], [-5, 58.6], [-5.5, 56.5], [-4.8, 55], [-3, 54.5], [-3, 53.3], [-4.5, 53], [-4.5, 51.6]],
  ireland: [[-6, 52], [-6, 54], [-7.5, 55.2], [-10, 54], [-10, 51.5]],
  sicily: [[12.4, 38], [15.6, 38.2], [15, 36.7], [12.4, 37.7]],
  sardinia: [[8.4, 39], [9.6, 39], [9.8, 41], [8.2, 41]],
  corsica: [[8.6, 41.4], [9.5, 41.4], [9.4, 43], [8.6, 42.4]],
  crete: [[23.5, 35.3], [26.3, 35.1], [26, 35.3], [24, 35.6]],
  cyprus: [[32.3, 34.7], [34, 35], [34.6, 35.7], [33, 35.4]],
  africa: [[-17, 21], [-16, 24], [-13, 27.5], [-10, 29.5], [-9.5, 32], [-6.5, 34], [-5.8, 35.8], [-2, 35.1], [3, 36.8], [10, 37.3], [11, 36.5], [10.2, 34], [11.5, 33], [15, 32.4], [19, 30.5], [20, 31], [20, 32.5], [23, 32.6], [25, 31.7], [29, 30.9], [32, 31.2], [32.5, 29.9], [34, 27.5], [35, 24], [37, 21], [38.5, 18], [43, 12.5], [51, 11.8], [51, 10.5], [48, 5], [40, -3], [39.5, -7], [40.5, -11], [40.5, -15], [35, -20], [35.5, -24], [32.5, -26], [32, -29], [28, -33], [25, -34], [20, -34.8], [18, -33], [17, -29], [15, -26], [14.5, -22], [11.8, -17], [13.5, -11], [12, -5], [9.5, -1], [9.8, 3], [8.5, 4.5], [5.5, 4.3], [1, 6], [-4, 5.2], [-7.5, 4.4], [-11, 6.8], [-13.5, 9.5], [-15, 11], [-17, 14.7], [-16.2, 19]],
  madagascar: [[44, -25], [47, -25], [50.5, -15], [49.5, -12], [44, -17]],
  asiaWest: [[26, 40], [26.5, 41], [29, 41.2], [31, 41.1], [35, 42], [38, 41], [41.5, 41.5], [41.5, 43], [37, 45], [40, 47], [45, 45], [45, 62], [60, 62], [60, 22], [57, 23.5], [56, 26.5], [54, 24], [51.5, 24.5], [50, 26.5], [48, 29.5], [50, 30.5], [51, 28], [54.5, 26.8], [56.5, 27], [57, 25.5], [58.8, 22.3], [59.8, 22.5], [57, 19], [52, 16], [45, 13], [43, 13], [42.5, 15.5], [39, 21.5], [35, 28], [34.5, 29.5], [32.6, 29.9], [34, 31.3], [35, 33], [36, 34.6], [36, 36.5], [32, 36.2], [30.5, 36.5], [28, 36.7], [27.3, 37.5], [26.5, 38.5]],
  asiaEast: [[60, 22], [60, 70], [70, 73], [80, 73], [100, 77], [115, 74], [130, 72], [140, 72.5], [160, 70], [180, 69], [180, 65], [170, 60], [163, 56], [156, 51], [155, 58], [143, 59], [137, 54], [141, 49], [142, 46], [135, 43], [130, 42.5], [129, 35], [126.5, 34.5], [126, 38], [124.5, 40], [121, 41], [122, 37], [119.5, 35], [121.5, 31], [122, 29], [119, 25], [114, 22.5], [110, 21], [108, 21.5], [106, 19], [109, 12], [107, 10.5], [104.5, 8.7], [103, 10.5], [100.5, 13.5], [100, 9], [103.5, 1.5], [101, 3], [98.5, 8], [98, 15], [94.5, 16.5], [92, 21], [89, 22], [86.5, 20], [80.3, 15.8], [80, 10], [77.5, 8], [76, 10], [72.8, 19], [72.5, 21.8], [70, 22.5], [67, 25], [61.6, 25.2]],
  japan: [[130, 31], [132, 34], [135, 34], [140, 35], [141, 38], [142, 41], [140.5, 41.5], [139.5, 38.5], [137, 37], [133, 35.5], [130, 33.5]],
  sumatra: [[95, 5.5], [98, 4], [104, -2], [106, -6], [101, -3], [96.5, 3]],
  borneo: [[109, 1.5], [110, -3], [116, -4], [118, 1], [117, 7], [115, 5], [111, 2]],
  newGuinea: [[131, -1], [141, -2.5], [150.5, -10.5], [143, -9], [138, -8], [132, -4]],
  australia: [[114, -22], [114, -34], [118, -35], [124, -33.5], [131, -31.5], [135, -34.8], [138, -35.5], [140, -38], [146, -39], [150, -37.5], [153, -32], [153, -25], [146, -19], [145, -15], [142.5, -10.7], [141.5, -17], [139, -17], [136, -12], [132, -11.3], [129, -15], [125, -14], [122, -17.5]],
  northAmerica: [[-168, 66], [-160, 70], [-140, 70], [-125, 70], [-95, 72], [-80, 73], [-62, 66], [-55, 52], [-66, 45], [-70, 42], [-74, 40], [-76, 35], [-81, 31], [-80, 25], [-82, 27], [-84, 30], [-89, 30], [-94, 29.5], [-97, 26], [-97.5, 22], [-95, 18.5], [-91, 19], [-90, 21], [-87, 21.5], [-88, 16], [-83.5, 15], [-83.5, 11], [-79.5, 9], [-77.5, 8], [-80, 7.5], [-85, 10], [-87, 13], [-92, 14.5], [-96, 15.7], [-105, 20], [-106, 23], [-109, 24], [-112.5, 30.5], [-110, 24], [-115, 30], [-118, 34], [-121, 35], [-124, 40], [-124, 48], [-130, 55], [-138, 59], [-145, 60], [-152, 59], [-158, 57], [-165, 54.5], [-160, 59], [-165, 61]],
  greenland: [[-45, 60], [-42, 62], [-22, 70], [-18, 77], [-30, 83], [-60, 82], [-72, 78], [-55, 70], [-50, 64]],
  southAmerica: [[-77.5, 8], [-75, 11], [-72, 12], [-63, 10.5], [-60, 8.5], [-52, 5], [-50, 0], [-44, -2.5], [-35, -5], [-35, -9], [-39, -13], [-41, -22], [-48, -26], [-53, -34], [-58, -38], [-62, -39], [-65, -42], [-67, -46], [-69, -51], [-68.5, -55], [-74, -52], [-75, -47], [-73.5, -40], [-71.5, -30], [-70.5, -18], [-76, -14], [-81, -6], [-80, -2], [-80, 1], [-78.5, 3]],
};
const WATER = { caspian: [[47, 45], [51, 47], [53, 45], [52, 41], [54, 37], [50, 37], [49, 40], [47, 43]] };
const BULGARIA = [[22.4, 44.2], [23, 43.8], [25.5, 43.6], [27, 44.1], [28.6, 43.7], [27.9, 42], [26.4, 41.8], [25, 41.3], [23, 41.4], [22.4, 42.3], [22.7, 43.2]];
const BIG_BG = [[22.3, 44.2], [28.6, 43.7], [28, 42], [26.5, 41.7], [24.5, 41], [22.5, 40.6], [20.5, 41], [20.7, 42.2], [22, 43]];
// Княжество България и Източна Румелия след 1878 г. (приблизително).
const PRINC = [[22.4, 44.2], [23, 43.85], [25, 43.65], [27, 44.1], [28, 43.75], [28.6, 43.4], [27.9, 42.7], [26, 42.75], [24.5, 42.7], [23.5, 42.4], [22.9, 42.2], [22.4, 42.4], [22.6, 43.2]];
const RUMELIA = [[23.5, 42.4], [24.5, 42.7], [26, 42.75], [27.9, 42.7], [27.4, 42.0], [26.4, 41.8], [25.6, 41.95], [24.4, 41.95], [23.9, 42.1]];
const VIEWS = {
  world: [-170, 180, -56, 80], europe: [-12, 50, 26, 60], balkans: [12, 34, 35, 48.5], africa: [-20, 55, -37, 38],
  central: [5, 32, 45, 56], med: [-10, 55, 20, 50], bulgaria: [21.5, 29.5, 40.6, 44.6],
};
// Какво показва всяка карта: изглед, области (poly), точки (pins), пътища (routes).
const MAPS = {
  europe: { view: 'europe', pins: [[6, 50.8, '#3a62b8'], [28.9, 41, '#7a3aa8'], [26.9, 43.3, '#2f8a4a'], [-4.8, 37.9, '#c7802a']] },
  migrations: { view: 'balkans', poly: [[BULGARIA, '#d9e8c8']], routes: [[[31, 39], [28, 41.5], [26.5, 42.5]], [[27.5, 39], [25.5, 41.5]], [[23, 43.3], [21.5, 45.5]], [[25, 43.8], [25.5, 46]]] },
  diocese: { view: 'balkans', poly: [[BIG_BG, 'rgba(200,60,40,0.35)']] },
  world: { view: 'world', routes: [[[-6, 37], [-30, 28], [-60, 22], [-75, 24]], [[-9, 38.7], [-20, 15], [5, -30], [20, -36], [40, -15], [55, 5], [72, 18]]] },
  rigas: { view: 'balkans', poly: [[[[13.5, 45.5], [22, 44.8], [28.6, 44.2], [29, 41.2], [26, 40], [24, 37.5], [22, 36.5], [19.5, 40.5], [16, 43.5]], 'rgba(40,110,200,0.3)']] },
  balkans: { view: 'balkans', pins: [[23.7, 38, '#2a62c8'], [20.5, 44.8, '#c83a2a'], [26.1, 44.4, '#d9a400'], [18.9, 42.4, '#8a2a2a'], [23.3, 42.7, '#2f8a4a']] },
  africa: { view: 'africa', split: true },
  sudeten: { view: 'central', poly: [[[[12.1, 50.3], [14.8, 51], [16.9, 50.4], [18.8, 49.6], [22.5, 49.1], [22, 48.4], [18.8, 47.8], [17, 48], [15, 48.8], [13.5, 48.6]], 'rgba(60,120,200,0.35)']], line: [[13.5, 48.6], [12.1, 50.3], [14.8, 51], [16.9, 50.4], [17.5, 49.6]] },
  poland: { view: 'central', poly: [[[[14.2, 53.9], [18.5, 54.8], [23.5, 54.2], [24, 50.5], [22.6, 49.1], [19, 49.4], [15, 50.8], [14.6, 52.6]], 'rgba(200,60,60,0.3)']], routes: [[[9, 52.5], [17, 52.2]], [[18, 47.5], [19.5, 50.5]], [[31, 53], [23.8, 52.5]]] },
  thrace: { view: 'balkans', poly: [[[[22, 47], [27, 48], [30, 45], [29, 41.2], [26, 40.5], [23, 40.6], [21.5, 42.5]], 'rgba(180,110,40,0.35)']] },
  empire: { view: 'med', poly: [[[[16, 45], [22, 46.5], [28, 47], [34, 45], [42, 41.5], [48, 30], [44, 25], [39, 21.5], [36, 28], [33, 30], [25, 31.5], [20, 31], [10, 33], [8, 37], [11, 37.2], [20, 33], [30, 31.5], [34, 33], [36, 36], [30, 36.5], [26, 40], [23, 37], [19.5, 40.5], [15.5, 43.5]], 'rgba(40,140,90,0.38)']] },
  banat: { view: 'balkans', pins: [[22.9, 43.4, '#2f8a4a'], [21.2, 45.7, '#c83a2a']], routes: [[[22.9, 43.4], [22, 44.6], [21.2, 45.7]]] },
  principality: { view: 'bulgaria', poly: [[PRINC, 'rgba(40,140,90,0.5)'], [RUMELIA, 'rgba(200,140,40,0.18)']], pins: [[23.3, 42.7, '#2f8a4a']] },
  rumelia: { view: 'bulgaria', poly: [[PRINC, 'rgba(40,140,90,0.18)'], [RUMELIA, 'rgba(200,140,40,0.55)']], pins: [[24.75, 42.15, '#c7802a']] },
  borders: { view: 'balkans', poly: [[BIG_BG, 'rgba(200,60,40,0.18)'], [BULGARIA, 'rgba(40,140,90,0.45)']] },
};
// Рисува карта с изглед view в canvas. prog (0..1) показва колко от отбелязаното се вижда.
function drawMap(x, w, h, kind, prog = 1, { frame = true } = {}) {
  const spec = MAPS[kind] || MAPS.europe;
  const [l0, l1, b0, b1] = VIEWS[spec.view];
  const P = ([lon, lat]) => [((lon - l0) / (l1 - l0)) * w, ((b1 - lat) / (b1 - b0)) * h];
  const poly = (pts) => { x.beginPath(); pts.forEach((q, i) => { const [a, b] = P(q); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.closePath(); };
  x.fillStyle = '#9fc6dc'; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(255,255,255,0.35)'; x.lineWidth = 1;   // мрежа от паралели и меридиани
  for (let i = 1; i < 8; i++) { x.beginPath(); x.moveTo((i * w) / 8, 0); x.lineTo((i * w) / 8, h); x.stroke(); x.beginPath(); x.moveTo(0, (i * h) / 6); x.lineTo(w, (i * h) / 6); x.stroke(); }
  x.fillStyle = '#ead9ad'; x.strokeStyle = '#8a7650'; x.lineWidth = 2;
  for (const pts of Object.values(LAND)) { poly(pts); x.fill(); x.stroke(); }
  x.fillStyle = '#9fc6dc'; for (const pts of Object.values(WATER)) { poly(pts); x.fill(); x.stroke(); }
  if (spec.split) {   // Африка, поделена на цветни области
    const cols = ['#e2a46a', '#9cc79a', '#c9a3d6', '#e6d36a', '#9ab8e0', '#e48f8f', '#b7d47a', '#d9b48a'];
    x.save(); poly(LAND.africa); x.clip();
    const n = Math.ceil(cols.length * prog);
    for (let i = 0; i < n; i++) { const c = i % 4, r = Math.floor(i / 4); const [a0, bb0] = P([-20 + c * 19, 38 - r * 37]); const [a1, bb1] = P([-1 + c * 19, 1 - r * 37]); x.fillStyle = cols[i]; x.fillRect(a0, bb0, a1 - a0, bb1 - bb0); }
    x.strokeStyle = '#6a5a3a'; x.lineWidth = 2; x.stroke(); x.restore();
    x.strokeStyle = '#8a7650'; poly(LAND.africa); x.stroke();
  }
  for (const [pts, c] of spec.poly || []) { x.globalAlpha = prog; x.fillStyle = c; poly(pts); x.fill(); x.globalAlpha = 1; }
  if (spec.line) { x.strokeStyle = '#c0281e'; x.lineWidth = 6; x.globalAlpha = prog; x.beginPath(); spec.line.forEach((q, i) => { const [a, b] = P(q); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.stroke(); x.globalAlpha = 1; }
  for (const r of spec.routes || []) {   // пътят се рисува постепенно, със стрелка накрая
    const pts = r.map(P); let len = 0; const L = [0];
    for (let i = 1; i < pts.length; i++) { len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(len); }
    const upTo = len * prog; x.strokeStyle = '#c0281e'; x.lineWidth = 4; x.setLineDash([10, 6]); x.beginPath(); x.moveTo(...pts[0]);
    let end = pts[0], dir = [1, 0];
    for (let i = 1; i < pts.length; i++) {
      if (L[i] <= upTo) { x.lineTo(...pts[i]); end = pts[i]; dir = [pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]]; continue; }
      const k = (upTo - L[i - 1]) / (L[i] - L[i - 1]); end = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
      dir = [pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]]; x.lineTo(...end); break;
    }
    x.stroke(); x.setLineDash([]);
    if (prog > 0.02) { const a = Math.atan2(dir[1], dir[0]); x.fillStyle = '#c0281e'; x.beginPath(); x.moveTo(end[0] + Math.cos(a) * 12, end[1] + Math.sin(a) * 12); x.lineTo(end[0] + Math.cos(a + 2.4) * 12, end[1] + Math.sin(a + 2.4) * 12); x.lineTo(end[0] + Math.cos(a - 2.4) * 12, end[1] + Math.sin(a - 2.4) * 12); x.fill(); }
  }
  (spec.pins || []).forEach(([lon, lat, c], i) => {
    const s = seg(prog, i / (spec.pins.length + 1), (i + 1.5) / (spec.pins.length + 1)); if (s <= 0) return;
    const [a, b] = P([lon, lat]); x.fillStyle = c; x.strokeStyle = '#fff'; x.lineWidth = 3;
    x.beginPath(); x.arc(a, b, 11 * s, 0, 7); x.fill(); x.stroke();
  });
  if (frame) { x.strokeStyle = '#6b4a2a'; x.lineWidth = 10; x.strokeRect(0, 0, w, h); }
  // роза на ветровете
  const rx = w - 34, ry = h - 34; x.fillStyle = '#6b4a2a';
  x.beginPath(); x.moveTo(rx, ry - 22); x.lineTo(rx + 6, ry); x.lineTo(rx, ry + 22); x.lineTo(rx - 6, ry); x.fill();
  x.font = 'bold 14px Arial'; x.textAlign = 'center'; x.fillText('N', rx, ry - 26);
}
// Карта на поставка, леко наклонена към зрителя. При клик отбелязаното се рисува наново.
export function map(kind = 'europe') {
  const g = new THREE.Group();
  const [l0, l1, b0, b1] = VIEWS[(MAPS[kind] || MAPS.europe).view];
  const aspect = Math.min(2.4, Math.max(0.9, ((l1 - l0) * Math.cos((((b0 + b1) / 2) * Math.PI) / 180)) / (b1 - b0)));
  const W = 0.8, H = W / aspect, PX = 512;
  const m = paint(PX, Math.round(PX / aspect), (x, w, h) => drawMap(x, w, h, kind), { side: THREE.DoubleSide });
  // Дъската е наклонена: задният край е по-високо, за да се вижда картата отпред.
  const T = 0.5, y0 = Math.sin(T) * (H / 2 + 0.02) + 0.03;
  const board = new THREE.Group(); board.position.set(0, y0, 0); board.rotation.x = T; g.add(board);
  at(board, box(W + 0.04, 0.02, H + 0.04, DARKWOOD()), 0, -0.012, 0);
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(W, H), m); sheet.rotation.x = -Math.PI / 2; board.add(sheet);
  at(g, box(0.06, y0 * 2, 0.04, DARKWOOD()), 0, y0, -Math.cos(T) * H / 2 + 0.02);
  at(g, box(W * 0.9, 0.03, 0.04, DARKWOOD()), 0, 0.015, Math.cos(T) * H / 2);
  g.userData.act = (p) => m.userData.redraw((x, w, h) => drawMap(x, w, h, kind, p < 0.98 ? ease(seg(p, 0.05, 0.85)) : 1));
  return g;
}
export function worldTexture(w = 1024, h = 512) {
  return paint(w, h, (x) => {
    const [l0, l1, b0, b1] = [-180, 180, -90, 90];
    const P = ([lon, lat]) => [((lon - l0) / (l1 - l0)) * w, ((b1 - lat) / (b1 - b0)) * h];
    x.fillStyle = '#5f9fcf'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#d8c690'; x.strokeStyle = '#7a6a4a'; x.lineWidth = 1.5;
    for (const pts of Object.values(LAND)) { x.beginPath(); pts.forEach((q, i) => { const [a, b] = P(q); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.closePath(); x.fill(); x.stroke(); }
    x.fillStyle = '#f2f2f2'; x.fillRect(0, h - 22, w, 22);
  }, { rough: 0.6 });
}
export function globe() {
  const g = new THREE.Group();
  at(g, cyl(0.1, 0.13, 0.04, DARKWOOD(), 18), 0, 0.02, 0);
  at(g, cyl(0.015, 0.02, 0.12, DARKWOOD(), 8), 0, 0.1, 0);
  const tilt = new THREE.Group(); tilt.position.y = 0.36; tilt.rotation.z = 0.41; g.add(tilt);
  at(tilt, tor(0.22, 0.008, BRONZE(), Math.PI * 1.2), 0, 0, 0, 0, 0, -Math.PI * 0.1);
  const earth = sph(0.2, worldTexture(), 32, 20); tilt.add(earth);
  g.userData.act = (p) => { earth.rotation.y = Math.PI * 2 * ease(p); };
  return g;
}

// ---------- оръжия ----------
// Меч на поставка. kind: knight (рицарски), gladius (римски, къс), bulgar (средновековен, леко извит).
export function sword(kind = 'knight') {
  const g = new THREE.Group();
  for (const x of [-0.22, 0.2]) { at(g, box(0.04, 0.1, 0.1, DARKWOOD()), x, 0.05, 0); }
  const s = new THREE.Group(); s.position.y = 0.11; g.add(s);
  const L = kind === 'gladius' ? 0.36 : 0.56, steel = col(0xd5dae0, { metal: 0.9, rough: 0.2 });
  const blade = shapeMesh(kind === 'bulgar'
    ? [[0, -0.022], [L * 0.9, -0.012], [L, 0.02], [L * 0.9, 0.012], [0, 0.022]]
    : kind === 'gladius' ? [[0, -0.024], [L * 0.8, -0.024], [L, 0], [L * 0.8, 0.024], [0, 0.024]]
      : [[0, -0.02], [L * 0.92, -0.012], [L, 0], [L * 0.92, 0.012], [0, 0.02]], 0.008, steel, 0.002);
  blade.rotation.x = Math.PI / 2; s.add(blade);
  const hilt = kind === 'gladius' ? WOOD() : kind === 'knight' ? IRON() : GOLD();
  at(s, box(0.025, 0.02, kind === 'gladius' ? 0.08 : 0.16, hilt), 0, 0, 0);
  at(s, cyl(0.014, 0.014, 0.11, col(0x3a2616), 8), -0.06, 0, 0, 0, 0, Math.PI / 2);
  at(s, sph(0.022, hilt, 10, 8), -0.125, 0, 0);
  s.position.x = -(L - 0.12) / 2 + 0.06;
  const shine = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.05), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
  shine.rotation.x = -Math.PI / 2; shine.position.y = 0.006; s.add(shine);
  g.userData.act = (p) => {
    const k = bump(p, 0.05, 0.95);
    s.position.y = 0.11 + 0.16 * k; s.rotation.z = 0.5 * k;   // вдига се и се накланя като за поздрав
    shine.material.opacity = seg(p, 0.25, 0.4) * (1 - seg(p, 0.7, 0.8));
    shine.position.x = 0.04 + (L - 0.08) * seg(p, 0.25, 0.75);
  };
  return g;
}
// Щит на поставка. kind: round (кръгъл, с умбон), crusader (бял с червен кръст), templar (бял с червен кръст, тесен).
export function shield(kind = 'round') {
  const g = new THREE.Group();
  at(g, box(0.36, 0.03, 0.14, DARKWOOD()), 0, 0.015, 0);
  at(g, box(0.03, 0.34, 0.03, DARKWOOD()), 0, 0.17, -0.05, -0.15);
  const s = new THREE.Group(); s.position.set(0, 0.25, 0.02); s.rotation.x = -0.15; g.add(s);
  if (kind === 'round') {
    const face = paint(256, 256, (x, w) => {
      x.fillStyle = '#8a3a22'; x.fillRect(0, 0, w, w);
      x.strokeStyle = '#d4af37'; x.lineWidth = 10;
      for (const r of [118, 80]) { x.beginPath(); x.arc(128, 128, r, 0, 7); x.stroke(); }
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; x.beginPath(); x.moveTo(128 + Math.cos(a) * 30, 128 + Math.sin(a) * 30); x.lineTo(128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80); x.stroke(); }
    });
    const disk = cyl(0.22, 0.22, 0.03, [col(0x5a3a22), face, col(0x5a3a22)], 28); disk.rotation.x = Math.PI / 2; s.add(disk);
    at(s, sph(0.05, BRONZE(), 12, 8), 0, 0, 0.015).scale.z = 0.6;
  } else {
    const narrow = kind === 'templar';
    const pts = [[-0.17, 0.2], [0.17, 0.2], [0.17, 0.02], [0.1, -0.14], [0, -0.24], [-0.1, -0.14], [-0.17, 0.02]].map(([a, b]) => [a * (narrow ? 0.85 : 1), b]);
    const face = paint(256, 256, (x, w) => { x.fillStyle = '#f3f0e6'; x.fillRect(0, 0, w, w); x.fillStyle = '#c0201a'; x.fillRect(w * 0.42, 0, w * 0.16, w); x.fillRect(0, w * 0.3, w, w * 0.15); });
    const geo = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b))));
    const uv = geo.attributes.uv, pos = geo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + 0.17) / 0.34, (pos.getY(i) + 0.24) / 0.44);
    const front = new THREE.Mesh(geo, face); front.position.z = 0.022; s.add(front);
    const back = shapeMesh(pts, 0.03, col(0x8a8f96, { metal: 0.5, rough: 0.5 }), 0.003); s.add(back);
  }
  g.userData.act = (p) => { s.rotation.y = Math.PI * 2 * ease(seg(p, 0.05, 0.95)); };
  return g;
}
// Шлем на стойка. kind: thracian (тракийски, бронзов, с извит връх), roman (римски, с гребен),
// soldier (войнишка каска от 1912–1918 г.), pith (колониален шлем).
export function helmet(kind = 'thracian') {
  const g = new THREE.Group();
  const top = stand(g, 0.2);
  const h = new THREE.Group(); h.position.y = top; g.add(h);
  const bronze = BRONZE();
  if (kind === 'pith') {
    at(h, lathe([[0, 0.0], [0.12, 0.0], [0.2, -0.03], [0.2, -0.02], [0.13, 0.02], [0.12, 0.1], [0.08, 0.18], [0, 0.2]], col(0xe2d6b4, { rough: 0.8 }), 22));
  } else if (kind === 'pickel') {   // пруска каска с шип
    const blk = col(0x1e1e22, { rough: 0.35, metal: 0.2 });
    at(h, lathe([[0, 0.0], [0.13, 0.0], [0.17, -0.015], [0.165, -0.005], [0.13, 0.03], [0.12, 0.1], [0.08, 0.16], [0, 0.17]], blk, 22));
    at(h, cyl(0.006, 0.025, 0.12, GOLD(), 10), 0, 0.22, 0); at(h, cyl(0.03, 0.03, 0.015, GOLD(), 12), 0, 0.165, 0);
    const eg = shapeMesh([[-0.05, 0], [0.05, 0], [0.06, 0.06], [0, 0.09], [-0.06, 0.06]], 0.01, GOLD(), 0.002); at(h, eg, 0, 0.04, 0.115, -0.3);
  } else if (kind === 'soldier') {
    at(h, lathe([[0, 0.0], [0.12, 0.0], [0.165, -0.02], [0.16, -0.01], [0.135, 0.03], [0.12, 0.1], [0.08, 0.15], [0, 0.16]], col(0x5d6648, { rough: 0.6, metal: 0.3 }), 22));
  } else {
    const dome = new THREE.Mesh(G('helmDome', () => new THREE.SphereGeometry(0.12, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2)), bronze); h.add(dome);
    for (const s of [-1, 1]) at(h, box(0.012, 0.1, 0.07, bronze), s * 0.11, -0.04, 0.05, 0, 0, s * -0.1);   // наличници
    if (kind === 'thracian') {
      const tip = cyl(0.012, 0.05, 0.12, bronze, 10); at(h, tip, 0, 0.15, 0.04, 0.6);
      at(h, tor(0.122, 0.006, GOLD()), 0, 0.01, 0, Math.PI / 2);
    } else {
      const crest = new THREE.Mesh(G('crest', () => new THREE.TorusGeometry(0.13, 0.025, 6, 16, Math.PI)), col(0xb3221c, { rough: 0.9 }));
      crest.rotation.y = Math.PI / 2; crest.scale.set(1, 1, 0.6); h.add(crest);
    }
  }
  g.userData.act = (p) => spinY(h, p);
  return g;
}
// Копие/пика на стойка (стои на земята). kind: sarissa (дълга македонска пика), lance (копие на конник с флагче),
// trident (тризъбецът на Нептун).
export function spear(kind = 'sarissa') {
  const g = new THREE.Group();
  at(g, cyl(0.16, 0.2, 0.12, STONE(), 10), 0, 0.06, 0);
  const s = new THREE.Group(); s.position.y = 0.12; g.add(s);
  const L = kind === 'sarissa' ? 2.4 : 1.8;
  const shaft = kind === 'trident' ? GOLD() : WOOD();
  at(s, cyl(0.02, 0.025, L, shaft, 8), 0, L / 2, 0);
  if (kind === 'trident') {
    at(s, box(0.32, 0.03, 0.03, GOLD()), 0, L, 0);
    for (const x of [-0.15, 0, 0.15]) { at(s, cyl(0.012, 0.012, 0.25, GOLD(), 6), x, L + 0.12, 0); at(s, new THREE.Mesh(G('tip', () => new THREE.ConeGeometry(0.03, 0.08, 6)), GOLD()), x, L + 0.28, 0); }
  } else {
    at(s, new THREE.Mesh(G('spearTip', () => new THREE.ConeGeometry(0.04, 0.22, 4)), IRON()), 0, L + 0.11, 0);
    if (kind === 'lance') { const f = shapeMesh([[0, 0], [0.3, 0.06], [0, 0.12]], 0.004, col(0xb3221c, { side: THREE.DoubleSide }), 0); at(s, f, 0.02, L - 0.3, 0); s.userData.flag = f; }
  }
  g.userData.act = (p) => { s.rotation.z = -0.35 * bump(p, 0.05, 0.95); if (s.userData.flag) s.userData.flag.rotation.y = Math.sin(p * 30) * 0.3; };
  return g;
}
// Пистолет или пушка с кремък на поставка. При клик — пламък и облаче дим.
export function firearm(kind = 'pistol') {
  const g = new THREE.Group();
  const long = kind === 'rifle', L = long ? 1.0 : 0.42;
  for (const x of [-L * 0.3, L * 0.3]) at(g, box(0.04, 0.08, 0.1, DARKWOOD()), x, 0.04, 0);
  const f = new THREE.Group(); f.position.y = 0.1; g.add(f);
  at(f, cyl(0.016, 0.02, L * 0.7, IRON(), 10), L * 0.12, 0.02, 0, 0, 0, Math.PI / 2);
  const stock = shapeMesh(long ? [[-0.5, -0.02], [-0.15, 0.0], [0.2, 0.0], [0.2, 0.03], [-0.15, 0.035], [-0.5, 0.05]]
    : [[-0.2, -0.07], [-0.1, -0.02], [0.1, 0.0], [0.1, 0.035], [-0.08, 0.035], [-0.22, -0.03]], 0.035, WOOD(), 0.003);
  stock.rotation.x = -Math.PI / 2; stock.rotation.z = 0; f.add(stock); stock.rotation.set(0, 0, 0); stock.position.y = -0.01;
  for (const x of [-0.02, 0.06]) at(f, tor(0.022, 0.004, kind === 'pistol' ? GOLD() : SILVER()), x * (long ? 2 : 1), 0.02, 0, 0, Math.PI / 2);
  at(f, box(0.03, 0.04, 0.012, IRON()), long ? -0.1 : -0.06, 0.05, 0.015);   // ударникът
  const muzzle = L * 0.12 + L * 0.35;
  const fl = flame(f, muzzle + 0.04, 0.02, 0, 1.4); fl.rotation.z = -Math.PI / 2; fl.visible = false;
  const smoke = sph(0.06, new THREE.MeshStandardMaterial({ color: 0xdedad2, transparent: true, opacity: 0, depthWrite: false }), 10, 8); at(f, smoke, muzzle + 0.12, 0.04, 0);
  g.userData.act = (p) => {
    const shot = seg(p, 0.2, 0.3);
    fl.visible = p > 0.2 && p < 0.32;
    f.position.x = -0.03 * Math.sin(Math.PI * seg(p, 0.2, 0.45));
    smoke.material.opacity = 0.7 * shot * (1 - seg(p, 0.45, 0.95));
    smoke.scale.setScalar(0.5 + 1.5 * seg(p, 0.2, 0.95)); smoke.position.y = 0.04 + 0.12 * seg(p, 0.3, 0.95);
  };
  return g;
}
// Мълнията на Зевс на постамент — проблясва.
export function bolt() {
  const g = new THREE.Group();
  at(g, cyl(0.12, 0.14, 0.12, col(0xeeeae0, { rough: 0.6 }), 16), 0, 0.06, 0);
  const m = new THREE.MeshStandardMaterial({ color: 0xe8c040, emissive: 0xffe680, emissiveIntensity: 0.1, metalness: 0.6, roughness: 0.3 });
  const b = shapeMesh([[0.02, 0.6], [0.1, 0.6], [0.03, 0.34], [0.1, 0.34], [-0.06, 0], [0.0, 0.26], [-0.07, 0.26]], 0.035, m, 0.006);
  b.position.y = 0.12; g.add(b);
  const l = lightAt(g, 0, 0.5, 0.2, 0xfff0a0, 3);
  g.userData.act = (p) => { const f = p < 0.9 ? (Math.sin(p * 60) > 0.3 ? 1 : 0.2) * bump(p, 0.05, 0.9) : 0; m.emissiveIntensity = 0.1 + 1.6 * f; l.intensity = 3 * f; };
  return g;
}

// ---------- светлина ----------
// Свещ на свещник (single), менора (menorah), глинено кандило (oil), електрическа крушка (bulb).
export function candle(kind = 'single') {
  const g = new THREE.Group();
  const brass = col(0xc9a24a, { metal: 0.8, rough: 0.3 }), wax = col(0xf4eedc, { rough: 0.7 });
  const flames = []; let lightY = 0.4;
  if (kind === 'menorah') {
    at(g, lathe([[0, 0], [0.12, 0], [0.1, 0.03], [0.03, 0.06], [0.02, 0.3], [0, 0.3]], brass));
    for (let i = 1; i <= 3; i++) at(g, tor(i * 0.07, 0.008, brass, Math.PI, 6, 18), 0, 0.3, 0, 0, 0, Math.PI);
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.07; at(g, cyl(0.015, 0.012, 0.03, brass, 8), x, 0.31, 0);
      if (i) at(g, cyl(0.008, 0.008, 0.3 - Math.abs(i) * 0.0, brass, 6), x, 0.3 + 0, 0).scale.y = 0.0001;
      at(g, cyl(0.011, 0.011, 0.08, wax, 8), x, 0.36, 0); flames.push(flame(g, x, 0.4, 0, 0.7));
    }
    lightY = 0.45;
  } else if (kind === 'oil') {
    at(g, lathe([[0, 0], [0.08, 0], [0.06, 0.02], [0.02, 0.05], [0.02, 0.15], [0.07, 0.16], [0, 0.17]], col(0xa8643a, { rough: 0.8 })));
    const lamp = sph(0.07, col(0xb8703f, { rough: 0.8 }), 14, 8); lamp.scale.set(1.3, 0.45, 1); at(g, lamp, 0, 0.19, 0);
    at(g, cyl(0.02, 0.025, 0.06, col(0xb8703f, { rough: 0.8 }), 8), 0.1, 0.2, 0, 0, 0, 1.4);
    flames.push(flame(g, 0.13, 0.21, 0, 0.9)); lightY = 0.3;
  } else if (kind === 'bulb') {
    at(g, cyl(0.09, 0.1, 0.04, DARKWOOD(), 16), 0, 0.02, 0);
    at(g, cyl(0.03, 0.035, 0.05, BRONZE(), 10), 0, 0.065, 0);
    const glass = new THREE.MeshStandardMaterial({ color: 0xf2f4f0, emissive: 0xffd27a, emissiveIntensity: 0, transparent: true, opacity: 0.55, roughness: 0.1 });
    const bulb = lathe([[0, 0], [0.03, 0], [0.035, 0.04], [0.07, 0.11], [0.06, 0.17], [0.02, 0.2], [0, 0.2]], glass, 20); bulb.position.y = 0.09; g.add(bulb);
    const fil = tor(0.02, 0.003, new THREE.MeshBasicMaterial({ color: 0x553311 }), Math.PI); at(g, fil, 0, 0.2, 0);
    const l = lightAt(g, 0, 0.25, 0.1, 0xffd27a, 3);
    g.userData.act = (p) => { const on = p > 0.08 && p < 0.92 ? 1 : 0; glass.emissiveIntensity = on * 1.4; fil.material.color.setHex(on ? 0xfff2a0 : 0x553311); l.intensity = on * 2.5; };
    return g;
  } else {
    at(g, lathe([[0, 0], [0.1, 0], [0.09, 0.02], [0.03, 0.04], [0.02, 0.2], [0.05, 0.22], [0.05, 0.24], [0, 0.24]], brass));
    at(g, cyl(0.022, 0.022, 0.22, wax, 10), 0, 0.35, 0);
    flames.push(flame(g, 0, 0.46, 0, 1)); lightY = 0.55;
  }
  const l = lightAt(g, 0, lightY, 0.1);
  for (const f of flames) f.visible = false;
  g.userData.act = (p, ctx) => { const on = seg(p, 0.03, 0.15) * (1 - seg(p, 0.9, 1)); const t = (ctx?.time ?? performance.now() / 1000); flames.forEach((f, i) => burn(f, i ? null : l, on, t + i)); };
  return g;
}

// ---------- вяра и изкуство ----------
// Кръст: gold (златен на поставка), wood (дървен свещенически), chiRho (плочка с Христограма).
export function cross(kind = 'gold') {
  const g = new THREE.Group();
  const m = kind === 'wood' ? new THREE.MeshStandardMaterial({ color: 0x6b4426, emissive: 0xffd27a, emissiveIntensity: 0, roughness: 0.8 })
    : new THREE.MeshStandardMaterial({ color: 0xd4af37, emissive: 0xffd27a, emissiveIntensity: 0, metalness: 0.8, roughness: 0.3 });
  if (kind === 'chiRho') {
    at(g, box(0.36, 0.04, 0.1, STONE()), 0, 0.02, 0);
    const face = paint(256, 256, (x, w) => {
      x.fillStyle = '#e8e2d2'; x.fillRect(0, 0, w, w);
      x.strokeStyle = '#7a1e1e'; x.lineWidth = 16; x.lineCap = 'round';
      x.beginPath(); x.moveTo(128, 42); x.lineTo(128, 216); x.moveTo(128, 42); x.lineTo(150, 42); x.stroke();
      x.beginPath(); x.moveTo(60, 70); x.lineTo(196, 190); x.moveTo(196, 70); x.lineTo(60, 190); x.stroke();
      x.beginPath(); x.arc(150, 66, 24, -Math.PI / 2, Math.PI / 2); x.lineTo(128, 90); x.stroke();
      x.beginPath(); x.arc(128, 128, 112, 0, 7); x.lineWidth = 8; x.stroke();
    });
    face.emissive = new THREE.Color(0xffd27a); face.emissiveIntensity = 0; face.emissiveMap = face.map;
    const plate = new THREE.Group(); plate.position.set(0, 0.2, 0); plate.rotation.x = -0.2; g.add(plate);
    const disk = cyl(0.17, 0.17, 0.03, STONE(), 28); disk.rotation.x = Math.PI / 2; plate.add(disk);
    at(plate, new THREE.Mesh(new THREE.CircleGeometry(0.16, 28), face), 0, 0, 0.016);
    g.userData.act = (p) => { face.emissiveIntensity = 0.6 * bump(p); };
    return g;
  }
  if (kind === 'wood') {
    const top = cushion(g, 0.36, 0x6a1a1a);
    const c = new THREE.Group(); c.position.y = top + 0.015; g.add(c);
    at(c, box(0.06, 0.025, 0.36, m), 0, 0, 0.02); at(c, box(0.22, 0.025, 0.06, m), 0, 0, -0.06);
    g.userData.act = (p) => { liftTurn(c, p, 0.1); m.emissiveIntensity = 0.3 * bump(p); };
    return g;
  }
  at(g, lathe([[0, 0], [0.12, 0], [0.1, 0.04], [0.04, 0.07], [0.03, 0.1], [0, 0.1]], m));
  at(g, box(0.04, 0.6, 0.03, m), 0, 0.4, 0); at(g, box(0.3, 0.04, 0.03, m), 0, 0.55, 0);
  for (const [x, y] of [[0, 0.7], [0.15, 0.55], [-0.15, 0.55]]) at(g, sph(0.026, m, 10, 8), x, y, 0);
  const l = lightAt(g, 0, 0.5, 0.25, 0xffe2a0, 2);
  g.userData.act = (p) => { const k = bump(p); m.emissiveIntensity = 0.5 * k; l.intensity = 1.5 * k; };
  return g;
}
// Картини: икона, мозайка, стенопис, рисунки в пещера и известни платна (опростени, рисувани наново).
const PAINT = {
  icon(x, w, h) {
    x.fillStyle = '#c9a23a'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#e8c860'; x.beginPath(); x.arc(w / 2, h * 0.3, w * 0.2, 0, 7); x.fill();
    x.fillStyle = '#d9a982'; x.beginPath(); x.ellipse(w / 2, h * 0.31, w * 0.1, w * 0.13, 0, 0, 7); x.fill();
    x.fillStyle = '#4a2a1a'; x.beginPath(); x.ellipse(w / 2, h * 0.25, w * 0.11, w * 0.07, 0, Math.PI, 0); x.fill();
    x.fillStyle = '#8e1b24'; x.beginPath(); x.moveTo(w * 0.2, h); x.quadraticCurveTo(w * 0.25, h * 0.45, w / 2, h * 0.44); x.quadraticCurveTo(w * 0.75, h * 0.45, w * 0.8, h); x.fill();
    x.fillStyle = '#1f3f7a'; x.beginPath(); x.moveTo(w * 0.34, h); x.lineTo(w * 0.42, h * 0.5); x.lineTo(w * 0.58, h * 0.5); x.lineTo(w * 0.66, h); x.fill();
    x.strokeStyle = '#7a1e1e'; x.lineWidth = 10; x.strokeRect(6, 6, w - 12, h - 12);
  },
  mosaic(x, w, h) {
    PAINT.icon(x, w, h);
    x.fillStyle = '#c9a23a'; x.fillRect(w * 0.38, h * 0.12, w * 0.24, h * 0.05);   // корона
    for (let i = 0; i < w; i += 8) for (let j = 0; j < h; j += 8) { x.fillStyle = `rgba(${(i * j) % 2 ? 255 : 0},0,0,0.08)`; x.fillRect(i, j, 7, 7); }
    x.strokeStyle = 'rgba(80,60,30,0.35)'; x.lineWidth = 1;
    for (let i = 0; i < w; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); }
    for (let j = 0; j < h; j += 8) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); }
  },
  fresco(x, w, h) {
    x.fillStyle = '#28406e'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 3; i++) {
      const cx = w * (0.2 + i * 0.3);
      x.fillStyle = '#e0b84a'; x.beginPath(); x.arc(cx, h * 0.3, w * 0.09, 0, 7); x.fill();
      x.fillStyle = '#d9a982'; x.beginPath(); x.ellipse(cx, h * 0.31, w * 0.05, w * 0.065, 0, 0, 7); x.fill();
      x.fillStyle = ['#a8322a', '#2f7a4a', '#c97a2a'][i]; x.fillRect(cx - w * 0.1, h * 0.42, w * 0.2, h * 0.55);
    }
    x.strokeStyle = '#a8322a'; x.lineWidth = 12; x.strokeRect(6, 6, w - 12, h - 12);
  },
  cave(x, w, h) {
    x.fillStyle = '#c9b48a'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(90,70,40,${0.05 + (i % 5) * 0.02})`; x.beginPath(); x.arc((i * 73) % w, (i * 41) % h, 10 + (i % 7) * 4, 0, 7); x.fill(); }
    x.strokeStyle = '#3a2a1a'; x.fillStyle = '#3a2a1a'; x.lineWidth = 6; x.lineCap = 'round';
    for (let i = 0; i < 4; i++) {   // хора с вдигнати ръце
      const cx = w * (0.15 + i * 0.22), cy = h * 0.6;
      x.beginPath(); x.arc(cx, cy - 40, 9, 0, 7); x.fill();
      x.beginPath(); x.moveTo(cx, cy - 30); x.lineTo(cx, cy + 10); x.lineTo(cx - 14, cy + 40); x.moveTo(cx, cy + 10); x.lineTo(cx + 14, cy + 40);
      x.moveTo(cx - 22, cy - 50); x.lineTo(cx, cy - 22); x.lineTo(cx + 22, cy - 50); x.stroke();
    }
    x.beginPath(); x.ellipse(w * 0.55, h * 0.2, 40, 14, 0, 0, 7); x.fill();   // животно
    for (const dx of [-28, -10, 10, 28]) { x.beginPath(); x.moveTo(w * 0.55 + dx, h * 0.2); x.lineTo(w * 0.55 + dx, h * 0.2 + 30); x.stroke(); }
    x.beginPath(); x.moveTo(w * 0.55 + 38, h * 0.2 - 4); x.lineTo(w * 0.55 + 56, h * 0.2 - 22); x.stroke();
  },
  carpet(x, w, h) {
    x.fillStyle = '#a8261e'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#1f3f6e'; x.fillRect(16, 16, w - 32, h - 32); x.fillStyle = '#a8261e'; x.fillRect(30, 30, w - 60, h - 60);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
      const cx = w * (0.3 + c * 0.4), cy = h * (0.22 + r * 0.28);
      x.fillStyle = ['#e8c050', '#f3efe0', '#2f7a4a'][(r + c) % 3];
      x.beginPath(); x.moveTo(cx, cy - 36); x.lineTo(cx + 30, cy); x.lineTo(cx, cy + 36); x.lineTo(cx - 30, cy); x.fill();
      x.fillStyle = '#1f3f6e'; x.beginPath(); x.moveTo(cx, cy - 14); x.lineTo(cx + 12, cy); x.lineTo(cx, cy + 14); x.lineTo(cx - 12, cy); x.fill();
    }
  },
  monaLisa(x, w, h) {
    const sky = x.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#8a9a7a'); sky.addColorStop(0.5, '#6a7a5a'); sky.addColorStop(1, '#3a3222');
    x.fillStyle = sky; x.fillRect(0, 0, w, h);
    x.fillStyle = '#2a2016'; x.beginPath(); x.ellipse(w / 2, h * 0.32, w * 0.2, h * 0.2, 0, 0, 7); x.fill();
    x.fillStyle = '#d9b07a'; x.beginPath(); x.ellipse(w / 2, h * 0.3, w * 0.12, h * 0.13, 0, 0, 7); x.fill();
    x.fillStyle = '#2a2016'; x.beginPath(); x.moveTo(w * 0.12, h); x.quadraticCurveTo(w * 0.2, h * 0.45, w / 2, h * 0.46); x.quadraticCurveTo(w * 0.8, h * 0.45, w * 0.88, h); x.fill();
    x.fillStyle = '#d9b07a'; x.beginPath(); x.ellipse(w * 0.45, h * 0.88, w * 0.15, h * 0.05, 0.2, 0, 7); x.fill();
    x.strokeStyle = '#6a3a22'; x.lineWidth = 2; x.beginPath(); x.arc(w / 2, h * 0.33, w * 0.04, 0.3, Math.PI - 0.3); x.stroke();
  },
  liberty(x, w, h) {
    x.fillStyle = '#8a7a5a'; x.fillRect(0, 0, w, h); x.fillStyle = '#5a4a3a'; x.fillRect(0, h * 0.7, w, h * 0.3);
    for (const [i, c] of ['#1f3f9a', '#f3f0e6', '#c0201a'].entries()) { x.fillStyle = c; x.fillRect(w * 0.5 + i * w * 0.08, h * 0.08, w * 0.08, h * 0.22); }
    x.fillStyle = '#3a2a1a'; x.fillRect(w * 0.49, h * 0.08, 5, h * 0.5);
    x.fillStyle = '#e8d8b8'; x.beginPath(); x.moveTo(w * 0.38, h * 0.85); x.lineTo(w * 0.42, h * 0.4); x.lineTo(w * 0.52, h * 0.42); x.lineTo(w * 0.56, h * 0.85); x.fill();
    x.fillStyle = '#d9b07a'; x.beginPath(); x.arc(w * 0.47, h * 0.34, w * 0.05, 0, 7); x.fill();
    x.fillStyle = '#2a2a2a'; for (const cx of [0.18, 0.75, 0.85]) { x.beginPath(); x.arc(w * cx, h * 0.55, w * 0.04, 0, 7); x.fill(); x.fillRect(w * cx - 14, h * 0.58, 28, h * 0.3); }
  },
  stonebreakers(x, w, h) {
    x.fillStyle = '#6a7a5a'; x.fillRect(0, 0, w, h); x.fillStyle = '#9a8a6a'; x.fillRect(0, h * 0.6, w, h * 0.4);
    for (let i = 0; i < 20; i++) { x.fillStyle = '#7a7266'; x.beginPath(); x.arc(w * 0.6 + (i % 5) * 18, h * 0.85 - Math.floor(i / 5) * 12, 9, 0, 7); x.fill(); }
    x.fillStyle = '#8a6a4a'; x.fillRect(w * 0.18, h * 0.4, w * 0.16, h * 0.3); x.fillStyle = '#d9b07a'; x.beginPath(); x.arc(w * 0.26, h * 0.35, w * 0.05, 0, 7); x.fill();
    x.fillStyle = '#4a4a5a'; x.fillRect(w * 0.55, h * 0.42, w * 0.15, h * 0.25); x.fillStyle = '#d9b07a'; x.beginPath(); x.arc(w * 0.62, h * 0.37, w * 0.045, 0, 7); x.fill();
    x.strokeStyle = '#3a2a1a'; x.lineWidth = 5; x.beginPath(); x.moveTo(w * 0.7, h * 0.45); x.lineTo(w * 0.85, h * 0.3); x.stroke();
  },
  impression(x, w, h) {
    const sky = x.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#8aa0b0'); sky.addColorStop(1, '#5a7a8a'); x.fillStyle = sky; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 80; i++) { x.fillStyle = `rgba(${120 + (i % 3) * 20},${150 + (i % 4) * 10},170,0.5)`; x.fillRect((i * 37) % w, h * 0.5 + ((i * 23) % (h * 0.5)), 26, 5); }
    x.fillStyle = '#ff6a1a'; x.beginPath(); x.arc(w * 0.55, h * 0.35, w * 0.05, 0, 7); x.fill();
    for (let i = 0; i < 6; i++) { x.fillStyle = '#ff7a2a'; x.fillRect(w * 0.52, h * (0.55 + i * 0.05), w * 0.07, 4); }
    x.fillStyle = '#2a3a4a'; x.beginPath(); x.ellipse(w * 0.4, h * 0.72, 30, 7, 0, 0, 7); x.fill(); x.fillRect(w * 0.4 - 2, h * 0.62, 3, 40);
  },
  scream(x, w, h) {
    for (let i = 0; i < 14; i++) { x.strokeStyle = ['#e8742a', '#d9502a', '#f0a83a', '#3a6a9a'][i % 4]; x.lineWidth = 14; x.beginPath(); for (let k = 0; k <= 20; k++) x.lineTo((k / 20) * w, i * 14 + Math.sin(k / 2 + i) * 10); x.stroke(); }
    x.fillStyle = '#2a4a6a'; x.fillRect(0, h * 0.45, w, h * 0.55);
    x.strokeStyle = '#8a5a3a'; x.lineWidth = 16; x.beginPath(); x.moveTo(0, h * 0.95); x.lineTo(w, h * 0.45); x.stroke();
    x.fillStyle = '#d8d0a8'; x.beginPath(); x.ellipse(w * 0.45, h * 0.62, w * 0.08, h * 0.11, 0, 0, 7); x.fill();
    x.fillStyle = '#1a1a1a'; for (const dx of [-0.03, 0.03]) { x.beginPath(); x.ellipse(w * (0.45 + dx), h * 0.6, 5, 9, 0, 0, 7); x.fill(); }
    x.beginPath(); x.ellipse(w * 0.45, h * 0.69, 6, 12, 0, 0, 7); x.fill();
    x.fillStyle = '#2a2a3a'; x.beginPath(); x.moveTo(w * 0.35, h); x.lineTo(w * 0.4, h * 0.72); x.lineTo(w * 0.5, h * 0.72); x.lineTo(w * 0.55, h); x.fill();
  },
  kandinsky(x, w, h) {
    x.fillStyle = '#f2ead8'; x.fillRect(0, 0, w, h);
    for (const [cx, cy, r, c] of [[0.3, 0.3, 0.16, '#2a4a9a'], [0.68, 0.4, 0.1, '#e8b82a'], [0.5, 0.7, 0.13, '#c8302a'], [0.2, 0.75, 0.06, '#2a8a5a']]) { x.fillStyle = c; x.beginPath(); x.arc(cx * w, cy * h, r * w, 0, 7); x.fill(); }
    x.strokeStyle = '#1a1a1a'; x.lineWidth = 5; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo((i * 0.2) * w, h * 0.1); x.lineTo(w - i * 30, h * 0.9); x.stroke(); }
  },
  dali(x, w, h) {
    const sky = x.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#d8b880'); sky.addColorStop(0.6, '#8aa0a8'); x.fillStyle = sky; x.fillRect(0, 0, w, h);
    x.fillStyle = '#5a4a3a'; x.fillRect(0, h * 0.7, w, h * 0.3);
    x.fillStyle = '#d8dcd8'; x.strokeStyle = '#6a5a3a'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(w * 0.2, h * 0.45); x.quadraticCurveTo(w * 0.42, h * 0.38, w * 0.45, h * 0.5); x.quadraticCurveTo(w * 0.46, h * 0.68, w * 0.4, h * 0.75); x.quadraticCurveTo(w * 0.32, h * 0.6, w * 0.2, h * 0.55); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#1a1a1a'; x.font = 'bold 16px Arial'; x.fillText('XII', w * 0.3, h * 0.48);
    x.strokeStyle = '#1a1a1a'; x.beginPath(); x.moveTo(w * 0.32, h * 0.52); x.lineTo(w * 0.38, h * 0.56); x.stroke();
    x.fillStyle = '#4a3a2a'; x.fillRect(w * 0.65, h * 0.35, 8, h * 0.35); x.fillRect(w * 0.65, h * 0.35, w * 0.15, 6);
  },
  guernica(x, w, h) {
    x.fillStyle = '#d8d8d4'; x.fillRect(0, 0, w, h);
    const sh = (pts, c) => { x.fillStyle = c; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a * w, b * h) : x.moveTo(a * w, b * h))); x.closePath(); x.fill(); };
    sh([[0, 0], [0.3, 0], [0.2, 0.5], [0, 0.7]], '#3a3a3a'); sh([[0.35, 0.1], [0.65, 0.2], [0.55, 0.6], [0.3, 0.5]], '#8a8a88');
    sh([[0.7, 0], [1, 0], [1, 0.6], [0.8, 0.4]], '#2a2a2a'); sh([[0.1, 0.7], [0.5, 0.65], [0.6, 1], [0.05, 1]], '#5a5a58');
    x.strokeStyle = '#111'; x.lineWidth = 4; x.beginPath(); x.ellipse(w * 0.45, h * 0.15, 28, 16, 0, 0, 7); x.stroke();
    x.fillStyle = '#f2f2ee'; x.beginPath(); x.arc(w * 0.45, h * 0.15, 8, 0, 7); x.fill();
  },
  cubist(x, w, h) {
    x.fillStyle = '#b8a888'; x.fillRect(0, 0, w, h);
    const cols = ['#8a7a5a', '#6a5a4a', '#c8b898', '#4a4a4a', '#a89878'];
    for (let i = 0; i < 18; i++) { x.fillStyle = cols[i % 5]; x.beginPath(); const cx = w * (0.3 + ((i * 37) % 40) / 100), cy = h * (0.15 + ((i * 53) % 70) / 100); x.moveTo(cx, cy); x.lineTo(cx + 40, cy + 10); x.lineTo(cx + 20, cy + 50); x.closePath(); x.fill(); }
    x.strokeStyle = '#2a2a2a'; x.lineWidth = 3; x.strokeRect(w * 0.38, h * 0.12, w * 0.24, h * 0.22); x.beginPath(); x.moveTo(w * 0.5, h * 0.34); x.lineTo(w * 0.5, h * 0.85); x.stroke();
  },
  athens(x, w, h) {
    x.fillStyle = '#c8b898'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#8aa8c8'; x.beginPath(); x.arc(w / 2, h * 0.45, w * 0.3, Math.PI, 0); x.fill();
    x.strokeStyle = '#8a7a5a'; x.lineWidth = 14; for (const r of [0.33, 0.38]) { x.beginPath(); x.arc(w / 2, h * 0.45, w * r, Math.PI, 0); x.stroke(); }
    x.fillStyle = '#a89878'; x.fillRect(0, h * 0.6, w, h * 0.4);
    for (let i = 0; i < 12; i++) { x.fillStyle = ['#a8322a', '#2f5a9a', '#d8a83a', '#3a7a4a'][i % 4]; const cx = w * (0.08 + i * 0.077), cy = h * (0.7 + (i % 3) * 0.06); x.fillRect(cx - 8, cy, 16, 40); x.fillStyle = '#d9b07a'; x.beginPath(); x.arc(cx, cy - 6, 7, 0, 7); x.fill(); }
  },
  vitruvian(x, w, h) {
    x.fillStyle = '#efe2c0'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#6a4a2a'; x.lineWidth = 3; x.beginPath(); x.arc(w / 2, h * 0.5, w * 0.38, 0, 7); x.stroke(); x.strokeRect(w * 0.17, h * 0.17, w * 0.66, h * 0.7);
    x.lineWidth = 4; x.beginPath(); x.arc(w / 2, h * 0.27, 14, 0, 7); x.stroke();
    x.beginPath(); x.moveTo(w / 2, h * 0.31); x.lineTo(w / 2, h * 0.6); x.moveTo(w * 0.15, h * 0.37); x.lineTo(w * 0.85, h * 0.37); x.moveTo(w * 0.2, h * 0.25); x.lineTo(w / 2, h * 0.37); x.lineTo(w * 0.8, h * 0.25);
    x.moveTo(w / 2, h * 0.6); x.lineTo(w * 0.4, h * 0.87); x.moveTo(w / 2, h * 0.6); x.lineTo(w * 0.6, h * 0.87); x.moveTo(w / 2, h * 0.6); x.lineTo(w * 0.28, h * 0.8); x.moveTo(w / 2, h * 0.6); x.lineTo(w * 0.72, h * 0.8); x.stroke();
  },
  portrait(x, w, h) {
    x.fillStyle = '#b8261e'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#f2ead8'; x.fillRect(w * 0.15, h * 0.1, w * 0.7, h * 0.75);
    x.fillStyle = '#3a3a3a'; x.beginPath(); x.moveTo(w * 0.2, h * 0.85); x.quadraticCurveTo(w * 0.3, h * 0.5, w / 2, h * 0.5); x.quadraticCurveTo(w * 0.7, h * 0.5, w * 0.8, h * 0.85); x.fill();
    x.fillStyle = '#d9b07a'; x.beginPath(); x.ellipse(w / 2, h * 0.36, w * 0.13, h * 0.15, 0, 0, 7); x.fill();
    x.fillStyle = '#3a2a1a'; x.beginPath(); x.ellipse(w / 2, h * 0.25, w * 0.14, h * 0.06, 0, Math.PI, 0); x.fill(); x.fillRect(w * 0.44, h * 0.42, w * 0.12, h * 0.025);
  },
  poster(x, w, h) {
    x.fillStyle = '#f2e6c8'; x.fillRect(0, 0, w, h); x.fillStyle = '#c0201a'; x.fillRect(0, h * 0.75, w, h * 0.25);
    x.fillStyle = '#c0201a'; x.beginPath(); x.moveTo(w * 0.2, h * 0.75); x.lineTo(w * 0.4, h * 0.3); x.lineTo(w * 0.55, h * 0.75); x.fill();
    x.fillStyle = '#3a3a3a'; x.beginPath(); x.arc(w * 0.42, h * 0.24, w * 0.07, 0, 7); x.fill();
    x.strokeStyle = '#3a3a3a'; x.lineWidth = 14; x.beginPath(); x.moveTo(w * 0.45, h * 0.38); x.lineTo(w * 0.7, h * 0.15); x.stroke();
    x.fillStyle = '#f2e6c8'; x.fillRect(w * 0.1, h * 0.82, w * 0.8, 10); x.fillRect(w * 0.2, h * 0.88, w * 0.6, 10);
  },
};
// Картина: икона на поставка (table) или платно на статив (за земята).
export function picture(kind = 'icon') {
  const g = new THREE.Group();
  const tall = ['monaLisa', 'scream', 'icon', 'mosaic', 'portrait', 'vitruvian', 'poster', 'cubist'].includes(kind);
  const W = tall ? 0.5 : 0.7, H = tall ? 0.66 : 0.48;
  const m = paint(256, Math.round(256 * (H / W)), PAINT[kind] || PAINT.icon);
  m.emissive = new THREE.Color(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = 0.08;
  const board = new THREE.Group(); g.add(board);
  if (kind === 'icon' || kind === 'mosaic' || kind === 'fresco' || kind === 'vitruvian' || kind === 'poster' || kind === 'carpet') {
    // Малка картина на масата, на поставка.
    at(board, box(W + 0.04, H + 0.04, 0.03, kind === 'carpet' ? DARKWOOD() : col(0x6b4426)), 0, 0, -0.016);
    at(board, new THREE.Mesh(new THREE.PlaneGeometry(W, H), m), 0, 0, 0.0);
    board.rotation.x = -0.12; board.position.y = H / 2 + 0.06;
    at(g, box(W * 0.6, 0.06, 0.12, DARKWOOD()), 0, 0.03, 0);
    at(g, box(0.03, H * 0.7, 0.03, DARKWOOD()), 0, H * 0.35, -0.08, 0.2);
  } else if (kind === 'cave') {
    // Скална стена с рисунки (стои на земята).
    const rock = col(0xa89c88, { rough: 0.95 });
    const slab = sph(1, rock, 10, 8); slab.scale.set(0.75, 0.62, 0.22); at(g, slab, 0, 0.58, -0.12);
    at(board, new THREE.Mesh(new THREE.PlaneGeometry(W * 1.6, H * 1.6), m), 0, 0, 0);
    board.position.set(0, 0.62, 0.105); board.rotation.x = -0.05;
  } else {
    // Платно на статив (стои на земята).
    const legs = DARKWOOD(), Hs = 1.5;
    at(g, box(0.035, Hs, 0.035, legs), -0.3, Hs / 2, 0, 0, 0, 0.12); at(g, box(0.035, Hs, 0.035, legs), 0.3, Hs / 2, 0, 0, 0, -0.12);
    at(g, box(0.035, Hs, 0.035, legs), 0, Hs / 2 - 0.05, -0.35, 0.25);
    at(g, box(0.7, 0.04, 0.08, legs), 0, 0.62, 0.02);
    at(board, box(W * 1.6 + 0.06, H * 1.6 + 0.06, 0.04, col(0xb8923a, { metal: 0.4, rough: 0.5 })), 0, 0, -0.025);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.6, H * 1.6), m); board.add(pic);
    board.position.set(0, 0.64 + (H * 1.6) / 2 + 0.03, 0.08); board.rotation.x = -0.08;
  }
  g.userData.act = (p, ctx) => { ctx?.look?.(p); m.emissiveIntensity = 0.08 + 0.25 * bump(p); };
  return g;
}

// ---------- везни, сечива, символи на труда ----------
export function scales(kind = 'plain') {
  const g = new THREE.Group();
  const brass = col(0xc9a24a, { metal: 0.8, rough: 0.3 });
  at(g, cyl(0.12, 0.14, 0.03, DARKWOOD(), 16), 0, 0.015, 0);
  at(g, cyl(0.012, 0.016, 0.5, brass, 8), 0, 0.28, 0);
  const beam = new THREE.Group(); beam.position.y = 0.52; g.add(beam);
  at(beam, box(0.5, 0.014, 0.014, brass));
  const pans = [-1, 1].map((s) => {
    const p = new THREE.Group(); p.position.x = s * 0.24; beam.add(p);
    for (const a of [0, 2.1, 4.2]) at(p, cyl(0.002, 0.002, 0.24, IRON(), 4), Math.sin(a) * 0.04, -0.12, Math.cos(a) * 0.04, Math.cos(a) * 0.17, 0, -Math.sin(a) * 0.17);
    at(p, lathe([[0, 0], [0.07, 0.0], [0.08, 0.02], [0.075, 0.025], [0.06, 0.005], [0, 0.005]], brass), 0, -0.25, 0);
    return p;
  });
  if (kind === 'weights') [0.012, 0.016, 0.02].forEach((r, i) => at(pans[0], cyl(r, r, r * 1.6, IRON(), 10), -0.03 + i * 0.028, -0.24 + r * 0.8, 0));
  else at(pans[0], sph(0.03, GOLD(), 10, 8), 0, -0.22, 0);
  g.userData.act = (p) => {
    const a = 0.25 * Math.sin(Math.PI * seg(p, 0, 0.35)) * (1 - seg(p, 0.35, 1)) + Math.sin(p * Math.PI * 5) * 0.06 * (1 - p);
    beam.rotation.z = a; for (const q of pans) q.rotation.z = -a;
  };
  return g;
}
// Рало (стои на земята). При клик се тегли напред по бразда.
export function plough() {
  // Дървено рало, теглено от два вола с ярем: ралник с железен връх, кормило (ръчка) отзад и дълъг теглич до ярема.
  const g = new THREE.Group();
  const w = WOOD();
  const rig = new THREE.Group(); g.add(rig);
  at(rig, box(0.6, 0.06, 0.08, w), -0.1, 0.04, 0);                                   // плаз по земята
  at(rig, new THREE.Mesh(G('share', () => new THREE.ConeGeometry(0.05, 0.2, 4)), IRON()), -0.48, 0.05, 0, 0, 0, Math.PI / 2);   // железен ралник
  at(rig, box(0.04, 0.26, 0.04, w), -0.15, 0.17, 0);                                 // стойка
  at(rig, box(0.05, 0.8, 0.05, w), 0.3, 0.38, 0, 0, 0, -0.5);                         // кормило
  at(rig, box(0.04, 0.04, 0.3, w), 0.49, 0.72, 0);                                    // дръжка
  const bx = -1.82, by = 1.02, L = Math.hypot(bx + 0.05, by - 0.15);
  at(rig, box(L, 0.05, 0.05, w), (bx - 0.05) / 2, (by + 0.15) / 2, 0, 0, 0, -Math.atan2(by - 0.15, -(bx + 0.05)));   // теглич
  at(rig, box(0.08, 0.07, 0.8, DARKWOOD()), bx, by + 0.04, 0);                       // ярем
  const legs = [];
  for (const z of [-0.3, 0.3]) {   // два вола
    const ox = animal('cow'); ox.scale.setScalar(2); ox.rotation.y = Math.PI; ox.position.set(-1.33, 0, z); rig.add(ox);
    legs.push(...ox.userData.legs);
    for (const s of [-1, 1]) { const h = new THREE.Mesh(G('oxHorn', () => new THREE.ConeGeometry(0.015, 0.1, 6)), col(0xe6dcc4)); h.position.set(0.32, 0.6, s * 0.06); h.rotation.set(s * 0.9, 0, 0.3); ox.add(h); }
  }
  const furrow = box(1, 0.012, 0.12, col(0x5a4128, { rough: 1 })); furrow.position.set(0, 0.006, 0); furrow.scale.x = 0.001; g.add(furrow);
  g.userData.act = (p) => {
    const d = 0.45 * Math.sin(Math.PI * ease(p));
    rig.position.x = -d;
    legs.forEach((l, i) => { l.rotation.z = Math.sin(p * Math.PI * 8 + (i % 2) * Math.PI) * 0.35 * bump(p, 0, 1); });
    furrow.scale.x = Math.max(0.001, d); furrow.position.x = 0.2 - d / 2;
  };
  return g;
}
// Сърп, брадва, ръчно рубило, ножица — на масата.
export function tool(kind = 'sickle') {
  const g = new THREE.Group();
  const t = new THREE.Group(); g.add(t);
  if (kind === 'sickle') {
    at(t, tor(0.14, 0.012, col(0xb8bcc2, { metal: 0.8, rough: 0.3 }), Math.PI * 1.2, 6, 20), 0.05, 0.02, 0, -Math.PI / 2);
    at(t, cyl(0.016, 0.016, 0.16, WOOD(), 8), -0.15, 0.02, 0.0, 0, 0, Math.PI / 2);
    g.userData.act = (p) => { t.rotation.y = Math.sin(Math.PI * 2 * ease(p)) * 0.8; t.position.y = 0.06 * bump(p); };
    return g;
  }
  if (kind === 'axe') {
    at(t, cyl(0.016, 0.016, 0.42, WOOD(), 8), 0, 0.02, 0, 0, 0, Math.PI / 2);
    const head = shapeMesh([[0, -0.03], [0.06, -0.035], [0.12, -0.08], [0.13, 0.0], [0.12, 0.08], [0.06, 0.035], [0, 0.03]], 0.03, BRONZE(), 0.004);
    at(t, head, 0.2, 0.02, 0, 0, -Math.PI / 2, 0);
    t.rotation.y = 0.75;
    g.userData.act = (p) => liftTurn(t, p, 0.1);
    return g;
  }
  if (kind === 'handaxe') {
    const s = sph(0.12, col(0x7a6a58, { rough: 0.9 }), 8, 6); s.scale.set(0.7, 0.3, 1.1); at(t, s, 0, 0.04, 0);
    g.userData.act = (p) => liftTurn(t, p, 0.1);
    return g;
  }
  if (kind === 'scissors') {
    const steel = col(0xb8bcc2, { metal: 0.85, rough: 0.25 });
    const blades = [-1, 1].map((s) => { const b = new THREE.Group(); b.position.y = 0.02 + (s + 1) * 0.006; t.add(b); at(b, shapeMesh([[0, -0.015], [0.3, -0.004], [0.3, 0.004], [0, 0.015]], 0.008, steel, 0.001), 0.0, 0, 0, Math.PI / 2); at(b, tor(0.045, 0.01, col(0x2a2a2a)), -0.07, 0, s * 0.045, Math.PI / 2); at(b, box(0.05, 0.01, 0.02, col(0x2a2a2a)), -0.025, 0, s * 0.02); return b; });
    const open = (a) => { blades[0].rotation.y = a; blades[1].rotation.y = -a; };
    open(0.18);
    g.userData.act = (p) => open(0.18 + 0.3 * Math.abs(Math.sin(p * Math.PI * 3)) * (1 - seg(p, 0.85, 1)));
    return g;
  }
  if (kind === 'shovel') {   // лопата, забита в купчина пръст: при клик копае и хвърля пръст
    const earth = col(0x6a4a2e, { rough: 1 });
    const mound = sph(0.16, earth, 10, 6); mound.scale.set(1.3, 0.45, 1); at(g, mound, 0, 0, 0);
    const sh = new THREE.Group(); sh.position.set(0, 0.02, 0); t.add(sh);
    at(sh, shapeMesh([[-0.07, 0], [0.07, 0], [0.07, 0.14], [0, 0.17], [-0.07, 0.14]], 0.01, IRON(), 0.002), 0, 0.16, 0, Math.PI, 0, 0);
    at(sh, cyl(0.016, 0.016, 0.55, WOOD(), 8), 0, 0.43, 0);
    at(sh, box(0.12, 0.03, 0.03, WOOD()), 0, 0.71, 0);
    const dirt = sph(0.045, earth, 6, 4); dirt.scale.y = 0.6; dirt.visible = false; g.add(dirt);
    g.userData.act = (p) => {
      const k = bump(p, 0.05, 0.6); sh.rotation.z = 0.7 * k; sh.position.y = 0.02 + 0.1 * k;
      const f = seg(p, 0.45, 0.85); dirt.visible = f > 0 && f < 1; dirt.position.set(-0.1 - 0.35 * f, 0.15 + 0.3 * Math.sin(Math.PI * f), 0);
    };
    return g;
  }
  if (kind === 'hammerSickle') {
    at(t, cyl(0.12, 0.14, 0.03, DARKWOOD(), 18), 0, 0.015, 0);
    const e = new THREE.Group(); e.position.y = 0.3; t.add(e);
    const red = col(0xc0201a, { rough: 0.5 }); const disk = cyl(0.18, 0.18, 0.02, red, 28); disk.rotation.x = Math.PI / 2; e.add(disk);
    at(e, cyl(0.012, 0.012, 0.3, DARKWOOD(), 6), 0, 0.3 - 0.28, -0.03);
    const gold = GOLD();
    at(e, tor(0.09, 0.012, gold, Math.PI * 1.3, 6, 18), 0.01, 0.01, 0.02, 0, 0, 2.6);
    at(e, box(0.03, 0.2, 0.012, gold), -0.02, -0.02, 0.025, 0, 0, 0.75); at(e, box(0.08, 0.035, 0.014, gold), 0.04, 0.06, 0.026, 0, 0, 0.75);
    g.userData.act = (p) => spinY(e, p);
    return g;
  }
  return g;
}
// Сноп жито — класовете се полюшват.
export function sheaf() {
  const g = new THREE.Group();
  const straw = col(0xd8b860, { rough: 0.8 }), ear = col(0xc89a3a, { rough: 0.8 });
  const stalks = [];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2, r = 0.03 + (i % 3) * 0.02;
    const s = new THREE.Group(); s.position.set(Math.sin(a) * r * 0.4, 0, Math.cos(a) * r * 0.4); g.add(s);
    const tilt = 0.12 + (i % 3) * 0.06;
    s.rotation.set(Math.cos(a) * tilt, 0, -Math.sin(a) * tilt);
    at(s, cyl(0.004, 0.005, 0.55, straw, 4), 0, 0.275, 0);
    const e = sph(0.016, ear, 6, 4); e.scale.set(0.8, 2.6, 0.8); at(s, e, 0, 0.58, 0);
    stalks.push(s);
  }
  at(g, tor(0.05, 0.012, col(0xb8923a), Math.PI * 2, 6, 16), 0, 0.26, 0, Math.PI / 2);
  g.userData.act = (p) => { g.children.forEach((s, i) => { if (stalks.includes(s)) s.rotation.y = Math.sin(p * Math.PI * 4 + i) * 0.15 * bump(p, 0, 1); }); stalks.forEach((s) => { s.position.y = 0; }); g.rotation.z = Math.sin(p * Math.PI * 4) * 0.05 * bump(p, 0, 1); };
  return g;
}
// Верига: broken (скъсана — двете половини се разделят), shackles (окови), keys (връзка ключове).
export function chain(kind = 'broken') {
  const g = new THREE.Group();
  const iron = col(0x6a6e74, { metal: 0.75, rough: 0.4 });
  if (kind === 'keys') {
    const k = new THREE.Group(); k.position.y = 0.3; g.add(k);
    at(g, cyl(0.1, 0.12, 0.03, DARKWOOD(), 16), 0, 0.015, 0); at(g, box(0.02, 0.3, 0.02, DARKWOOD()), 0, 0.17, -0.05); at(g, box(0.02, 0.02, 0.1, DARKWOOD()), 0, 0.32, 0);
    at(k, tor(0.04, 0.005, SILVER()), 0, 0, 0.04, 0, 0, 0);
    for (let i = 0; i < 4; i++) { const key = new THREE.Group(); key.position.set(0, -0.04, 0.04); key.rotation.z = (i - 1.5) * 0.35; k.add(key); at(key, box(0.012, 0.13, 0.004, [GOLD(), SILVER()][i % 2]), 0, -0.07, 0); at(key, cyl(0.022, 0.022, 0.005, [GOLD(), SILVER()][i % 2], 12), 0, -0.01, 0, Math.PI / 2); at(key, box(0.03, 0.02, 0.004, [GOLD(), SILVER()][i % 2]), 0.012, -0.12, 0); }
    g.userData.act = (p) => { k.children.forEach((c, i) => { if (i) c.rotation.z = (i - 2.5) * 0.35 + Math.sin(p * 50 + i) * 0.3 * bump(p, 0, 1); }); };
    return g;
  }
  const halves = [-1, 1].map((s) => {
    const h = new THREE.Group(); g.add(h);
    const n = kind === 'shackles' ? 3 : 4;
    for (let i = 0; i < n; i++) at(h, tor(0.035, 0.009, iron, Math.PI * 2, 6, 14), s * (0.04 + i * 0.055), 0.04, 0, i % 2 ? Math.PI / 2 : 0, 0, 0);
    if (kind === 'shackles') at(h, tor(0.07, 0.014, iron, Math.PI * 2, 6, 18), s * 0.24, 0.015, 0, Math.PI / 2);
    return h;
  });
  if (kind === 'broken') halves.forEach((h, i) => { h.position.x = (i ? 1 : -1) * 0.02; });
  g.userData.act = (p) => { const d = 0.08 * bump(p, 0.05, 0.95); halves[0].position.x = -0.02 - d; halves[1].position.x = 0.02 + d; halves[0].rotation.z = 0.2 * bump(p); halves[1].rotation.z = -0.2 * bump(p); };
  return g;
}
// Ликторски сноп: пръчки, вързани с червени ленти, и брадва.
export function fasces() {
  const g = new THREE.Group();
  // Изправен сноп от дебели пръчки, вързан с червени ремъци; отгоре отстрани стърчи острието на брадва.
  at(g, cyl(0.12, 0.13, 0.04, DARKWOOD(), 16), 0, 0.02, 0);
  const f = new THREE.Group(); f.position.y = 0.04; g.add(f);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; at(f, cyl(0.017, 0.017, 0.62, WOOD(), 6), Math.sin(a) * 0.05, 0.31, Math.cos(a) * 0.05); }
  at(f, cyl(0.016, 0.016, 0.74, DARKWOOD(), 6), 0, 0.37, 0);   // дръжката на брадвата в средата
  for (const y of [0.1, 0.3, 0.5]) at(f, tor(0.07, 0.012, col(0xb3221c), Math.PI * 2, 6, 20), 0, y, 0, Math.PI / 2);
  const head = shapeMesh([[0, -0.03], [0.1, -0.07], [0.15, 0.0], [0.1, 0.07], [0, 0.03]], 0.014, IRON(), 0.003);
  at(f, head, 0.02, 0.66, 0);
  g.userData.act = (p) => { f.rotation.y = Math.PI * 2 * ease(seg(p, 0.05, 0.95)); };
  return g;
}
// Перо и мастилница с лист. При клик перото се топва и пише.
export function quill() {
  const g = new THREE.Group();
  const lines = paint(256, 256, (x, w, h) => { x.fillStyle = '#efe2c0'; x.fillRect(0, 0, w, h); });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), lines); sheet.rotation.x = -Math.PI / 2; sheet.position.set(-0.06, 0.004, 0); g.add(sheet);
  at(g, cyl(0.045, 0.05, 0.07, col(0x1e2a3a, { rough: 0.2, metal: 0.2 }), 14), 0.2, 0.035, -0.08);
  at(g, cyl(0.02, 0.02, 0.012, col(0x111111), 10), 0.2, 0.075, -0.08);
  const q = new THREE.Group(); g.add(q);
  const feather = shapeMesh([[0, 0], [0.04, 0.12], [0.03, 0.34], [0, 0.4], [-0.02, 0.3], [-0.015, 0.1]], 0.004, col(0xf2efe6, { rough: 0.7 }), 0);
  feather.rotation.z = -0.4; q.add(feather);
  const home = new THREE.Vector3(0.2, 0.09, -0.08);
  q.position.copy(home);
  const write = (k) => lines.userData.redraw((x, w, h) => {
    x.fillStyle = '#efe2c0'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#2a1e14'; x.lineWidth = 3;
    const total = 6 * k;
    for (let r = 0; r < 6; r++) { const part = Math.min(1, Math.max(0, total - r)); if (part <= 0) break; x.beginPath(); for (let i = 0; i <= 40 * part; i++) x.lineTo(30 + i * 5, 40 + r * 34 + Math.sin(i * 1.7) * 4); x.stroke(); }
  });
  write(1);
  g.userData.act = (p) => {
    const dip = bump(p, 0, 0.2), wr = seg(p, 0.25, 0.85), back = seg(p, 0.85, 1);
    if (p < 0.2) { q.position.set(home.x, home.y - 0.04 * dip, home.z); }
    else if (p < 0.85) { const r = Math.floor(wr * 6), i = (wr * 6) % 1; q.position.set(-0.2 + i * 0.25, 0.02 + Math.abs(Math.sin(p * 80)) * 0.01, -0.12 + r * 0.045); }
    else q.position.lerpVectors(new THREE.Vector3(0.05, 0.03, 0.12), home, back);
    write(p < 0.2 ? 0 : p < 0.85 ? wr : 1);
  };
  return g;
}
// Чекрък — колелото се върти (стои на масата, малък модел).
export function spinningWheel() {
  const g = new THREE.Group();
  at(g, box(0.5, 0.04, 0.18, WOOD()), 0, 0.02, 0);
  for (const z of [-0.06, 0.06]) at(g, box(0.03, 0.32, 0.03, WOOD()), -0.08, 0.18, z);
  const wheel = new THREE.Group(); wheel.position.set(-0.08, 0.3, 0); g.add(wheel);
  at(wheel, tor(0.2, 0.01, WOOD(), Math.PI * 2, 6, 28));
  for (let i = 0; i < 8; i++) at(wheel, box(0.006, 0.4, 0.006, WOOD()), 0, 0, 0, 0, 0, (i * Math.PI) / 8);
  at(g, cyl(0.02, 0.02, 0.1, col(0xf2efe6), 10), 0.18, 0.12, 0, 0, 0, Math.PI / 2);
  g.userData.act = (p) => { wheel.rotation.z = -Math.PI * 4 * ease(p); };
  return g;
}

// ---------- документи и вестници ----------
export function newspaper(kind = 'news') {
  const g = new THREE.Group();
  const head = { news: 'ВЕСТНИК', foreign: 'DAILY NEWS', euro: 'LE JOURNAL', free: 'СВОБОДА', perestroika: 'ПЕРЕСТРОЙКА', orel: 'БЪЛГАРСКИ ОРЕЛ', abagar: 'АБАГАР' }[kind] || 'ВЕСТНИК';
  const page = (half) => paint(256, 320, (x, w, h) => {
    x.fillStyle = kind === 'abagar' ? '#efe2c0' : '#f2efe6'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#1a1a1a';
    if (half === 0) { x.font = `bold ${head.length > 10 ? 24 : 32}px Georgia, serif`; x.textAlign = 'center'; x.fillText(head, w / 2, 44); x.fillRect(16, 56, w - 32, 3); }
    if (kind === 'abagar' && half === 1) { x.fillStyle = '#a8322a'; x.fillRect(40, 40, w - 80, 120); x.fillStyle = '#e0b84a'; x.beginPath(); x.arc(w / 2, 90, 30, 0, 7); x.fill(); }
    x.fillStyle = '#6a6a6a';
    for (let c = 0; c < 2; c++) for (let r = 0; r < 20; r++) { const y = (half === 0 ? 76 : kind === 'abagar' ? 180 : 24) + r * 11; if (y > h - 14) break; x.fillRect(16 + c * 116, y, 104 - ((r * 7) % 20), 5); }
    if (half === 0 && kind !== 'abagar') { x.fillStyle = '#9a9a9a'; x.fillRect(16, 76, 104, 70); }
  });
  const left = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.34), page(0)); const right = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.34), page(1));
  // Вестникът стои на ниска поставка, наклонен към зрителя, за да се чете отдалеч.
  const t = new THREE.Group(); t.rotation.x = 0.9; t.position.set(-0.07, 0.18, 0.0); t.scale.setScalar(1.25); g.add(t);
  at(g, box(0.36, 0.03, 0.05, WOOD()), 0.09, 0.015, 0.14);
  at(g, box(0.02, 0.24, 0.02, WOOD()), 0.09, 0.11, -0.1, -0.6, 0, 0);
  const lp = new THREE.Group(); lp.position.y = 0.006; t.add(lp);
  const hinge = new THREE.Group(); hinge.position.set(0.13, 0.008, 0); t.add(hinge);
  left.rotation.x = -Math.PI / 2; left.position.x = 0; lp.add(left);
  right.rotation.x = -Math.PI / 2; right.position.x = 0.13; hinge.add(right);
  lp.position.x = 0.0;
  hinge.position.x = 0.13;
  // В покой вестникът е сгънат: дясната половина е под лявата. При клик се разгъва.
  const set = (k) => { hinge.rotation.z = Math.PI * (1 - k); hinge.position.y = 0.008 + 0.002 * (1 - k); };
  set(0);
  g.userData.act = (p) => set(ease(seg(p, 0.05, 0.3)) * (1 - ease(seg(p, 0.8, 1))));
  return g;
}
// Ноти на пулт — нотите светват една след друга.
export function sheetMusic() {
  const g = new THREE.Group();
  at(g, cyl(0.09, 0.11, 0.03, IRON(), 14), 0, 0.015, 0); at(g, cyl(0.01, 0.01, 0.4, IRON(), 6), 0, 0.22, 0);
  const notes = [];
  const draw = (k) => (x, w, h) => {
    x.fillStyle = '#f4efe2'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#333'; x.lineWidth = 2;
    for (let s = 0; s < 3; s++) for (let l = 0; l < 5; l++) { const y = 40 + s * 80 + l * 9; x.beginPath(); x.moveTo(14, y); x.lineTo(w - 14, y); x.stroke(); }
    for (let i = 0; i < 24; i++) { const s = Math.floor(i / 8), y = 40 + s * 80 + ((i * 5) % 5) * 9 + 4, xx = 36 + (i % 8) * 27; x.fillStyle = i / 24 < k ? '#c0281e' : '#1a1a1a'; x.beginPath(); x.ellipse(xx, y, 6, 4.5, -0.4, 0, 7); x.fill(); x.fillRect(xx + 4, y - 26, 2, 26); }
  };
  const m = paint(256, 300, draw(0));
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.4), m); sheet.position.set(0, 0.6, 0.02); sheet.rotation.x = -0.3; g.add(sheet);
  at(g, box(0.38, 0.03, 0.05, IRON()), 0, 0.41, 0.08, -0.3);
  g.userData.act = (p) => m.userData.redraw(draw(p < 0.97 ? seg(p, 0.05, 0.9) : 0));
  return g;
}
// Табло с букви — буквите светват една след друга. kind: cyrillic.
export function letterBoard(kind = 'cyrillic') {
  const g = new THREE.Group();
  const abc = kind === 'cyrillic' ? 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЬЮЯ' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const draw = (k) => (x, w, h) => {
    x.fillStyle = '#2f4a3a'; x.fillRect(0, 0, w, h);
    x.font = 'bold 34px Georgia, serif'; x.textAlign = 'center';
    [...abc].forEach((ch, i) => { x.fillStyle = i / abc.length < k ? '#ffd24a' : '#f2efe6'; x.fillText(ch, 30 + (i % 8) * 50, 50 + Math.floor(i / 8) * 54); });
  };
  const m = paint(420, 240, draw(0));
  at(g, box(0.62, 0.38, 0.03, DARKWOOD()), 0, 0.27, -0.02, -0.12);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.34), m); at(g, face, 0, 0.27, 0.0, -0.12);
  at(g, box(0.4, 0.05, 0.14, DARKWOOD()), 0, 0.025, -0.02);
  g.userData.act = (p) => m.userData.redraw(draw(p < 0.97 ? seg(p, 0.05, 0.9) : 0));
  return g;
}
// Календар с голяма дата — листовете се обръщат.
export function calendar(day = '22', month = 'СЕПТЕМВРИ', year = '') {
  const g = new THREE.Group();
  const face = (d, mo) => paint(200, 240, (x, w, h) => {
    x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, w, h); x.fillStyle = '#c0281e'; x.fillRect(0, 0, w, 56);
    x.fillStyle = '#fff'; x.font = 'bold 24px Arial'; x.textAlign = 'center'; x.fillText(mo, w / 2, 38);
    x.fillStyle = '#1a1a1a'; x.font = 'bold 110px Arial'; x.fillText(d, w / 2, 170);
    if (year) { x.font = 'bold 30px Arial'; x.fillText(year, w / 2, 220); }
  });
  at(g, box(0.3, 0.34, 0.06, col(0xe8e4da)), 0, 0.2, -0.03, -0.25);
  const base = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.32), face(day, month)); at(g, base, 0, 0.21, 0.004, -0.25);
  const hinge = new THREE.Group(); hinge.position.set(0, 0.37, 0.042); hinge.rotation.x = -0.25; g.add(hinge);
  const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.32), paint(200, 240, (x, w, h) => { x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, w, h); x.fillStyle = '#c0281e'; x.fillRect(0, 0, w, 56); x.fillStyle = '#ccc'; x.font = 'bold 110px Arial'; x.textAlign = 'center'; x.fillText(String(Math.max(1, +day - 1 || 31)), w / 2, 170); }, { side: THREE.DoubleSide }));
  leaf.position.y = -0.16; hinge.add(leaf);
  // В покой се вижда датата. При клик предишният ден пада и откъсва листа до датата.
  hinge.visible = false;
  g.userData.act = (p) => { hinge.visible = p > 0.02 && p < 0.98; const k = ease(seg(p, 0.25, 0.75)); hinge.children[0].parent.rotation.x = -0.25 - Math.PI * 0.9 * k; leaf.material.opacity = 1; };
  return g;
}
// Лична карта (idcard) или паспорт с лична карта (passport) — обръщат се.
export function idCard(kind = 'idcard') {
  const g = new THREE.Group();
  const card = new THREE.Group(); card.position.y = 0.006; g.add(card);
  const face = paint(256, 160, (x, w, h) => {
    x.fillStyle = '#dfe9f2'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a5aa8'; x.fillRect(0, 0, w, 26);
    x.fillStyle = '#fff'; x.font = 'bold 16px Arial'; x.fillText('ЛИЧНА КАРТА', 12, 19);
    x.fillStyle = '#b8c4d0'; x.fillRect(14, 38, 70, 96); x.fillStyle = '#8a9aa8'; x.beginPath(); x.arc(49, 72, 18, 0, 7); x.fill(); x.fillRect(27, 96, 44, 38);
    x.fillStyle = '#5a6a7a'; for (let i = 0; i < 6; i++) x.fillRect(100, 44 + i * 16, 120 - (i % 3) * 20, 6);
  });
  const c = box(0.3, 0.006, 0.19, [col(0xdfe9f2), col(0xdfe9f2), face, col(0xdfe9f2), col(0xdfe9f2), col(0xdfe9f2)]);
  face.map.rotation = 0; c.material[2] = face; card.add(c);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.19), face); top.rotation.x = -Math.PI / 2; top.position.y = 0.0035; card.add(top);
  if (kind === 'passport') {
    const pp = new THREE.Group(); pp.position.set(-0.08, 0.012, -0.12); pp.rotation.y = 0.3; g.add(pp);
    at(pp, box(0.2, 0.02, 0.28, col(0x7a1e2a, { rough: 0.7 })));
    const t = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.06), paint(128, 48, (x, w, h) => { x.fillStyle = '#7a1e2a'; x.fillRect(0, 0, w, h); x.fillStyle = '#e0c060'; x.font = 'bold 16px Arial'; x.textAlign = 'center'; x.fillText('ПАСПОРТ', w / 2, 30); }));
    t.rotation.x = -Math.PI / 2; t.position.set(0, 0.011, -0.05); pp.add(t);
    card.position.set(0.1, 0.006, 0.06);
  }
  g.userData.act = (p) => { card.userData.y0 ??= card.position.y; card.position.y = card.userData.y0 + 0.12 * bump(p); card.rotation.z = Math.PI * 2 * ease(seg(p, 0.1, 0.9)); };
  // Документите стоят на ниска поставка, наклонени към зрителя, за да се виждат отдалеч (както вестника).
  const tilt = new THREE.Group(); while (g.children.length) tilt.add(g.children[0]);
  tilt.rotation.x = 0.9; tilt.position.set(0, 0.14, 0.02); g.add(tilt);
  at(g, box(0.4, 0.03, 0.06, WOOD()), 0, 0.015, 0.14);
  at(g, box(0.02, 0.2, 0.02, WOOD()), 0, 0.1, -0.08, -0.5, 0, 0);
  return g;
}
// Златната плоча на „Вояджър“ в рамка.
export function goldenRecord() {
  const g = new THREE.Group();
  at(g, box(0.4, 0.04, 0.12, IRON()), 0, 0.02, 0);
  const d = new THREE.Group(); d.position.set(0, 0.24, 0); g.add(d);
  const face = paint(256, 256, (x, w) => {
    const gr = x.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, '#f2d27a'); gr.addColorStop(1, '#b8902a');
    x.fillStyle = gr; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill();
    x.strokeStyle = 'rgba(90,60,10,0.4)'; for (let r = 30; r < 124; r += 5) { x.beginPath(); x.arc(128, 128, r, 0, 7); x.stroke(); }
    x.fillStyle = '#8a6a1a'; x.beginPath(); x.arc(128, 128, 14, 0, 7); x.fill();
  }, { transparent: true });
  const disk = cyl(0.2, 0.2, 0.01, [GOLD(), face, GOLD()], 36); disk.rotation.x = Math.PI / 2; d.add(disk);
  g.userData.act = (p) => { d.rotation.y = Math.PI * 2 * ease(p); };
  return g;
}

// ---------- дребни предмети ----------
export function small(kind = 'pouch') {
  const g = new THREE.Group();
  const t = new THREE.Group(); g.add(t);
  let act = (p) => liftTurn(t, p, 0.1);
  if (kind === 'pouch') {
    at(t, lathe([[0, 0], [0.12, 0.01], [0.15, 0.08], [0.12, 0.16], [0.05, 0.2], [0.06, 0.24], [0.04, 0.25], [0, 0.25]], col(0x8a6a42, { rough: 0.95 }), 14));
    at(t, tor(0.05, 0.008, col(0x5a3a1a)), 0, 0.2, 0, Math.PI / 2);
    for (let i = 0; i < 4; i++) at(t, cyl(0.03, 0.03, 0.006, GOLD(), 14), 0.17 + (i % 2) * 0.05, 0.003 + i * 0.006, 0.05 - i * 0.02);
  } else if (kind === 'ball') {
    const face = paint(256, 128, (x, w, h) => { x.fillStyle = '#f6f6f2'; x.fillRect(0, 0, w, h); x.fillStyle = '#1a1a1a'; for (let i = 0; i < 12; i++) { const cx = (i % 6) * 44 + (Math.floor(i / 6) ? 22 : 0), cy = Math.floor(i / 6) * 64 + 32; x.beginPath(); for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; x.lineTo(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14); } x.fill(); } });
    at(t, sph(0.11, face, 20, 14), 0, 0.11, 0);
    act = (p) => { t.position.y = Math.abs(Math.sin(p * Math.PI * 3)) * 0.2 * (1 - p); t.rotation.z = -p * 6; };
  } else if (kind === 'bread') {
    const b = sph(0.14, col(0xc08a4a, { rough: 0.9 }), 16, 10); b.scale.set(1.4, 0.55, 0.9); at(t, b, 0, 0.07, 0);
    for (const x of [-0.08, 0, 0.08]) at(t, box(0.012, 0.01, 0.12, col(0xe8c890)), x, 0.145, 0, 0, 0.4);
  } else if (kind === 'shell') {
    // Мидата на поклонника стои изправена на поставка: ветрило с ясни ребра и две „ушички“ долу, с шнур за носене.
    at(t, box(0.24, 0.03, 0.12, DARKWOOD()), 0, 0.015, 0);
    const fan = new THREE.Group(); fan.position.set(0, 0.06, 0); fan.rotation.x = -0.25; t.add(fan);
    const pts = Array.from({ length: 17 }, (_, i) => { const a = Math.PI * (0.08 + 0.84 * (i / 16)); return [Math.cos(a) * 0.17, 0.02 + Math.sin(a) * 0.17]; });
    at(fan, shapeMesh([[0.05, 0.0], ...pts, [-0.05, 0.0]], 0.025, col(0xf2dcb4, { rough: 0.6 }), 0.006), 0, 0, 0);
    at(fan, shapeMesh([[-0.07, -0.03], [0.07, -0.03], [0.05, 0.03], [-0.05, 0.03]], 0.02, col(0xe6c89a, { rough: 0.6 }), 0.004), 0, 0, 0);   // ушички
    for (let i = 0; i < 9; i++) { const a = Math.PI * (0.12 + 0.76 * (i / 8)); const r = box(0.008, 0.16, 0.01, col(0xb8834e)); at(fan, r, Math.cos(a) * 0.09, 0.02 + Math.sin(a) * 0.09, 0.016, 0, 0, a - Math.PI / 2); }
    at(fan, tor(0.06, 0.004, col(0x7a4a2a), Math.PI, 6, 14), 0, -0.03, 0, 0, 0, Math.PI);   // шнур
  } else if (kind === 'eggs') {
    at(t, lathe([[0, 0], [0.14, 0], [0.18, 0.08], [0.17, 0.09], [0.13, 0.01], [0, 0.01]], col(0xb8924a, { rough: 0.95 }), 16));
    [0xc0281e, 0x2a62c8, 0xe8b82a, 0x2f8a4a, 0xc0281e, 0x8a3ab8].forEach((c, i) => { const e = sph(0.045, col(c, { rough: 0.4 }), 12, 10); e.scale.y = 1.3; const a = (i / 6) * Math.PI * 2; at(t, e, Math.sin(a) * 0.08 * (i ? 1 : 0), 0.08 + (i ? 0 : 0.03), Math.cos(a) * 0.08 * (i ? 1 : 0), 0.3 * Math.cos(a), 0, 0.3 * Math.sin(a)); });
  } else if (kind === 'vial' || kind === 'vaccine') {
    const glass = new THREE.MeshStandardMaterial({ color: 0xe8f4f8, transparent: true, opacity: 0.45, roughness: 0.1, emissive: 0x7ad0ff, emissiveIntensity: 0 });
    at(t, cyl(0.045, 0.045, 0.16, glass, 16), 0, 0.08, 0);
    at(t, cyl(0.04, 0.04, 0.09, col(0xf2d27a, { rough: 0.3 }), 14), 0, 0.05, 0);
    at(t, cyl(0.03, 0.03, 0.03, col(0xa8322a), 12), 0, 0.175, 0);
    const lbl = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.06, 16, 1, true, -0.8, 1.6), paint(64, 32, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a5aa8'; x.fillRect(4, 10, w - 8, 4); x.fillRect(4, 20, w - 18, 3); }));
    at(t, lbl, 0, 0.09, 0);
    if (kind === 'vaccine') { const s = new THREE.Group(); s.position.set(0.16, 0.02, 0.02); s.rotation.y = 0.4; t.add(s); at(s, cyl(0.018, 0.018, 0.16, glass, 10), 0, 0, 0, 0, 0, Math.PI / 2); at(s, cyl(0.003, 0.003, 0.08, SILVER(), 4), 0.12, 0, 0, 0, 0, Math.PI / 2); at(s, box(0.01, 0.04, 0.04, col(0x2a2a2a)), -0.085, 0, 0); }
    act = (p) => { liftTurn(t, p, 0.06); glass.emissiveIntensity = 0.6 * bump(p); };
  } else if (kind === 'glass') {   // прозорец със счупено стъкло и парчета отдолу
    const fr = DARKWOOD();
    at(t, box(0.5, 0.03, 0.08, fr), 0, 0.015, 0); at(t, box(0.5, 0.03, 0.03, fr), 0, 0.5, 0);
    for (const x of [-0.235, 0.235]) at(t, box(0.03, 0.5, 0.03, fr), x, 0.265, 0);
    const pane = paint(128, 128, (x, w, h) => {
      x.fillStyle = 'rgba(200,225,235,0.45)'; x.fillRect(0, 0, w, h); x.clearRect(70, 60, 40, 50);
      x.strokeStyle = 'rgba(40,50,60,0.9)'; x.lineWidth = 2;
      for (const [a, b] of [[80, 70], [70, 20], [20, 40], [110, 110], [30, 120], [125, 30], [60, 128]]) { x.beginPath(); x.moveTo(85, 80); x.lineTo(a === 80 ? 0 : a, b); x.stroke(); }
    }, { transparent: true, side: THREE.DoubleSide });
    pane.depthWrite = false;
    at(t, new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.44), pane), 0, 0.265, 0);
    const gl = new THREE.MeshStandardMaterial({ color: 0xcfe6ee, transparent: true, opacity: 0.6, roughness: 0.05, metalness: 0.2, side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0 });
    for (let i = 0; i < 7; i++) { const sh = shapeMesh([[0, 0], [0.05 + (i % 3) * 0.02, 0.01], [0.02, 0.05 + (i % 2) * 0.03]], 0.003, gl, 0); at(t, sh, -0.2 + i * 0.06, 0.005, 0.1 + (i % 2) * 0.06, -Math.PI / 2, 0, i); }
    act = (p) => { gl.emissiveIntensity = 0.6 * bump(p); t.rotation.y = 0.3 * Math.sin(Math.PI * p); };
  } else if (kind === 'flowers') {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2, tilt = 0.15 + (i % 3) * 0.08;
      const s = new THREE.Group(); s.rotation.set(Math.cos(a) * tilt, 0, -Math.sin(a) * tilt); t.add(s);
      at(s, cyl(0.004, 0.004, 0.4, col(0x3f6e2f), 4), 0, 0.2, 0);
      at(s, sph(0.035, col([0xd8282b, 0xf5f2ea, 0xf3c13a, 0xe86aa8][i % 4], { rough: 0.6 }), 10, 8), 0, 0.41, 0);
    }
    at(t, cyl(0.045, 0.035, 0.12, col(0xf2efe6, { rough: 0.8 }), 12), 0, 0.06, 0);
    act = (p) => { t.rotation.z = Math.sin(p * Math.PI * 4) * 0.08 * bump(p, 0, 1); };
  } else if (kind === 'ring') {
    at(t, box(0.16, 0.08, 0.14, col(0x2a3a6a, { rough: 0.8 })), 0, 0.04, 0);
    const r = new THREE.Group(); r.position.y = 0.12; t.add(r);
    at(r, tor(0.045, 0.01, GOLD(), Math.PI * 2, 8, 24));
    at(r, sph(0.016, col(0xe8f4ff, { metal: 0.1, rough: 0.05 }), 10, 8), 0, 0.055, 0);
    act = (p) => liftTurn(r, p, 0.08);
  } else if (kind === 'euro') {
    const face = paint(128, 128, (x, w) => { x.fillStyle = '#c8a64a'; x.beginPath(); x.arc(64, 64, 63, 0, 7); x.fill(); x.fillStyle = '#c9ccd1'; x.beginPath(); x.arc(64, 64, 44, 0, 7); x.fill(); x.fillStyle = '#4a4a4a'; x.font = 'bold 20px Arial'; x.textAlign = 'center'; x.fillText('ЕВРО', 64, 72); x.fillStyle = '#8a7a2a'; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; x.beginPath(); x.arc(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54, 3, 0, 7); x.fill(); } }, { transparent: true });
    const coin = new THREE.Group(); coin.position.y = 0.14; coin.rotation.x = -0.25; t.add(coin);
    const edge = cyl(0.12, 0.12, 0.02, col(0xc8a64a, { metal: 0.7 }), 32); edge.rotation.x = Math.PI / 2; coin.add(edge);
    for (const s2 of [1, -1]) at(coin, new THREE.Mesh(new THREE.CircleGeometry(0.118, 32), face), 0, 0, s2 * 0.011, 0, s2 > 0 ? 0 : Math.PI, 0);
    at(t, box(0.2, 0.04, 0.1, DARKWOOD()), 0, 0.02, 0);
    act = (p) => { coin.rotation.y = Math.PI * 2 * ease(p); };
  } else if (kind === 'pot') {
    const pot = lathe([[0, 0], [0.08, 0], [0.13, 0.08], [0.14, 0.15], [0.1, 0.24], [0.09, 0.27], [0.1, 0.28], [0.085, 0.28], [0.08, 0.26], [0.0, 0.26]], paint(128, 64, (x, w, h) => { x.fillStyle = '#9a6a42'; x.fillRect(0, 0, w, h); x.strokeStyle = '#5a3a22'; x.lineWidth = 2; x.beginPath(); for (let i = 0; i <= 16; i++) x.lineTo(i * 8, 22 + (i % 2) * 10); x.stroke(); }), 20);
    pot.material.side = THREE.DoubleSide; t.add(pot);
  } else if (kind === 'moon') {
    const s = cyl(0.25, 0.27, 0.05, col(0x9a9a98, { rough: 1 }), 24); s.position.y = 0.025; t.add(s);
    const print = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.26), paint(64, 128, (x, w, h) => { x.fillStyle = '#6a6a68'; x.beginPath(); x.ellipse(32, 64, 26, 60, 0, 0, 7); x.fill(); x.strokeStyle = '#8a8a88'; x.lineWidth = 4; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(10, 14 + i * 12); x.lineTo(54, 14 + i * 12); x.stroke(); } }, { transparent: true }));
    print.material.alphaTest = 0.1; print.rotation.x = -Math.PI / 2; print.rotation.z = 0.3; print.position.y = 0.052; t.add(print);
    act = (p) => spinY(t, p);
  } else if (kind === 'discus') {
    at(t, box(0.2, 0.04, 0.12, DARKWOOD()), 0, 0.02, 0);
    const d = lathe([[0, -0.02], [0.08, -0.012], [0.11, 0], [0.08, 0.012], [0, 0.02]], BRONZE(), 24); d.rotation.x = Math.PI / 2 - 0.2; d.position.y = 0.14; t.add(d);
    act = (p) => { d.rotation.y = Math.PI * 4 * ease(p); };
  } else if (kind === 'clothRoll') {
    const cloth = col(0x7a6a52, { rough: 1 });
    const roll = new THREE.Group(); roll.position.y = 0.1; t.add(roll);
    const body = cyl(0.1, 0.1, 0.34, cloth, 18); body.rotation.z = Math.PI / 2; roll.add(body);
    const end = paint(64, 64, (x) => { x.fillStyle = '#7a6a52'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#4a3e2e'; x.lineWidth = 2; x.beginPath(); for (let a = 0; a < 26; a += 0.2) x.lineTo(32 + Math.cos(a) * a * 1.15, 32 + Math.sin(a) * a * 1.15); x.stroke(); });
    for (const s2 of [-1, 1]) at(roll, new THREE.Mesh(new THREE.CircleGeometry(0.1, 18), end), s2 * 0.171, 0, 0, 0, s2 * Math.PI / 2, 0);
    t.rotation.y = -0.6;
    const flat = box(0.34, 0.008, 0.3, cloth); flat.position.set(0, 0.004, 0); flat.scale.z = 0.001; t.add(flat);
    act = (p) => { const k = bump(p, 0.05, 0.95); roll.position.z = 0.28 * k; roll.rotation.x = k * 4; flat.scale.z = Math.max(0.001, k * 0.95); flat.position.z = 0.28 * k / 2; };
  } else if (kind === 'sash' || kind === 'scarf' || kind === 'cockade' || kind === 'yellowStar') {
    if (kind === 'sash') {
      const m = paint(256, 32, (x, w, h) => { [['#5a2a7a', 0], ['#f2efe6', 1], ['#2a7a3a', 2]].forEach(([c, i]) => { x.fillStyle = c; x.fillRect(0, (i * h) / 3, w, h / 3 + 1); }); x.fillStyle = '#5a2a7a'; x.font = 'bold 14px Arial'; });
      for (let i = 0; i < 3; i++) at(t, tor(0.08 - i * 0.012, 0.004, m, Math.PI * 2, 4, 24), 0, 0.02 + i * 0.008, 0, Math.PI / 2);
      const tail = box(0.3, 0.004, 0.06, m); tail.position.set(0.2, 0.002, 0.03); t.add(tail);
    } else if (kind === 'scarf') {
      const s = shapeMesh([[-0.2, 0], [0.2, 0], [0, -0.16]], 0.004, col(0xc0201a, { rough: 0.8 }), 0); s.rotation.x = -Math.PI / 2; s.position.y = 0.004; t.add(s);
      at(t, tor(0.025, 0.012, col(0xa81a14)), 0, 0.012, 0.0, Math.PI / 2);
    } else if (kind === 'cockade') {
      [[0x1f3f9a, 0.11], [0xf3f0e6, 0.08], [0xc0201a, 0.05]].forEach(([c, r], i) => at(t, cyl(r, r, 0.012, col(c, { rough: 0.7 }), 24), 0, 0.006 + i * 0.012, 0));
      act = (p) => liftTurn(t, p, 0.1);
    } else {
      const m = paint(128, 128, (x, w) => { x.fillStyle = '#f2c81a'; x.fillRect(0, 0, w, w); x.strokeStyle = '#1a1a1a'; x.lineWidth = 6; const tri = (r) => { x.beginPath(); for (let i = 0; i < 3; i++) { const a = r + (i * Math.PI * 2) / 3; x.lineTo(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50); } x.closePath(); x.stroke(); }; tri(-Math.PI / 2); tri(Math.PI / 2); });
      const pts = []; for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 6, r = i % 2 ? 0.075 : 0.13; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
      const sg = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b))));
      const uv = sg.attributes.uv, ps = sg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (ps.getX(i) + 0.13) / 0.26, (ps.getY(i) + 0.13) / 0.26);
      const s = new THREE.Mesh(sg, m); s.rotation.x = -Math.PI / 2; s.position.y = 0.006; t.add(s);
      at(t, box(0.36, 0.004, 0.3, col(0x3a3e4a, { rough: 0.95 })), 0, 0.002, 0);
    }
  } else if (kind === 'wings') {
    at(t, cyl(0.1, 0.12, 0.04, DARKWOOD(), 16), 0, 0.02, 0); at(t, cyl(0.015, 0.015, 0.3, DARKWOOD(), 6), 0, 0.17, 0);
    const wax = col(0xf2e8c8, { rough: 0.7 });
    const wings = [-1, 1].map((s) => { const w = new THREE.Group(); w.position.set(0, 0.3, 0); t.add(w); for (let i = 0; i < 7; i++) { const f = sph(0.03, wax, 6, 4); f.scale.set(0.8, 3.4 - i * 0.3, 0.25); at(w, f, s * (0.04 + i * 0.042), 0.015 * i - 0.04, 0, 0, 0, s * (0.15 + i * 0.05)); } return w; });
    act = (p) => { const a = Math.sin(p * Math.PI * 6) * 0.4 * bump(p, 0, 1); wings[0].rotation.z = a; wings[1].rotation.z = -a; };
  } else if (kind === 'umbrella') {
    const u = new THREE.Group(); u.position.set(0, 0.02, 0); u.rotation.z = Math.PI / 2; t.add(u);
    at(u, cyl(0.008, 0.008, 0.7, IRON(), 6), 0, 0.35, 0);
    at(u, tor(0.04, 0.008, DARKWOOD(), Math.PI), 0.04, 0.0, 0, 0, 0, Math.PI);
    const canopy = new THREE.Mesh(G('canopy', () => new THREE.ConeGeometry(0.4, 0.2, 8, 1, true).translate(0, -0.1, 0)), col(0x1a1a1a, { rough: 0.7, side: THREE.DoubleSide }));
    canopy.position.y = 0.66; u.add(canopy);
    const set = (k) => { canopy.scale.set(0.12 + 0.88 * k, 2.4 - 1.4 * k, 0.12 + 0.88 * k); };
    set(0);
    act = (p) => { const k = bump(p, 0.05, 0.95); u.rotation.z = Math.PI / 2 - 1.3 * k; u.position.y = 0.02 + 0.25 * k; set(ease(seg(p, 0.15, 0.4)) * (1 - ease(seg(p, 0.7, 0.9)))); };
  } else if (kind === 'stamp') {   // печат: удря листа и оставя отпечатък
    const paper = paint(128, 128, (x, w, h) => { x.fillStyle = '#efe2c0'; x.fillRect(0, 0, w, h); });
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), paper); sheet.rotation.x = -Math.PI / 2; sheet.position.set(0.08, 0.003, 0); t.add(sheet);
    const st = new THREE.Group(); st.position.set(-0.18, 0, 0); t.add(st);
    at(st, cyl(0.05, 0.05, 0.03, col(0x8a6a3a, { metal: 0.4 }), 18), 0, 0.015, 0);
    at(st, lathe([[0.02, 0], [0.025, 0.05], [0.015, 0.1], [0.035, 0.13], [0, 0.15]], DARKWOOD()), 0, 0.03, 0);
    const mark = (k) => paper.userData.redraw((x, w, h) => { x.fillStyle = '#efe2c0'; x.fillRect(0, 0, w, h); if (k) { x.strokeStyle = '#8a1a1a'; x.fillStyle = '#8a1a1a'; x.lineWidth = 4; x.beginPath(); x.arc(64, 64, 40, 0, 7); x.stroke(); x.beginPath(); x.arc(64, 64, 30, 0, 7); x.stroke(); x.font = 'bold 26px Georgia'; x.textAlign = 'center'; x.fillText('☩', 64, 74); } });
    mark(1);
    act = (p) => {
      const go = ease(seg(p, 0.05, 0.35)), back = ease(seg(p, 0.6, 0.95)), down = bump(p, 0.35, 0.6);
      st.position.x = -0.18 + 0.26 * (go - back); st.position.y = 0.12 * (go - back) * (1 - down) ;
      if (p > 0.05 && p < 0.47) mark(0); else mark(1);
    };
  } else if (kind === 'ticker') {   // апарат за борсовата лента — лентата излиза
    at(t, box(0.18, 0.12, 0.14, col(0x2a2a2a, { metal: 0.4 })), 0, 0.06, 0);
    const dome = new THREE.Mesh(G('tdome', () => new THREE.SphereGeometry(0.1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2)), new THREE.MeshStandardMaterial({ color: 0xdfeef4, transparent: true, opacity: 0.35, roughness: 0.05 }));
    at(t, dome, 0, 0.12, 0);
    const tape = box(0.4, 0.004, 0.04, paint(256, 16, (x, w, h) => { x.fillStyle = '#f2efe6'; x.fillRect(0, 0, w, h); x.fillStyle = '#333'; x.font = '12px monospace'; x.fillText('▼ 35 ▼ 21 ▼ 48 ▼ 12 ▼ 9 ▼ 30 ▼', 2, 12); }));
    tape.position.set(0.3, 0.002, 0.03); tape.scale.x = 0.25; t.add(tape);
    act = (p) => { const k = 0.25 + 0.75 * bump(p, 0.05, 0.95); tape.scale.x = k; tape.position.x = 0.09 + 0.2 * k; };
  } else if (kind === 'network') {   // мрежа от свързани точки — сигналът тича по връзките
    at(t, cyl(0.16, 0.18, 0.03, IRON(), 20), 0, 0.015, 0);
    const pts = [[0, 0.2, 0], [0.14, 0.3, 0.05], [-0.14, 0.32, 0.02], [0.08, 0.45, -0.04], [-0.06, 0.5, 0.06], [0.16, 0.55, 0], [-0.16, 0.18, -0.05]].map((a) => new THREE.Vector3(...a));
    const nodes = pts.map((v) => { const m = new THREE.MeshStandardMaterial({ color: 0x2a6ac8, emissive: 0x7ac0ff, emissiveIntensity: 0, roughness: 0.4 }); const s = sph(0.025, m, 10, 8); s.position.copy(v); t.add(s); return m; });
    const links = [[0, 1], [0, 2], [1, 3], [2, 4], [3, 4], [3, 5], [1, 5], [2, 6], [0, 6]];
    for (const [a, b] of links) { const d = pts[b].clone().sub(pts[a]); const c = cyl(0.004, 0.004, d.length(), col(0x8aa0c0), 4); c.position.copy(pts[a]).add(pts[b]).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); t.add(c); }
    at(t, cyl(0.008, 0.008, 0.2, IRON(), 6), 0, 0.12, 0);
    act = (p) => nodes.forEach((m, i) => { m.emissiveIntensity = Math.max(0, Math.sin(p * Math.PI * 3 - i * 0.6)) * (1 - seg(p, 0.9, 1)); });
  }
  g.userData.act = act;
  return g;
}

// ---------- шапки, маски и знаци ----------
export function hat(kind = 'top') {
  const g = new THREE.Group();
  const top = stand(g, 0.24, 0.1);
  const h = new THREE.Group(); h.position.y = top; g.add(h);
  const black = col(0x1e1e22, { rough: 0.6 });
  if (kind === 'top') at(h, lathe([[0, 0], [0.18, 0], [0.18, 0.012], [0.1, 0.012], [0.095, 0.2], [0.1, 0.22], [0, 0.22]], black, 22));
  else if (kind === 'bowler') at(h, lathe([[0, 0], [0.16, 0.0], [0.17, 0.02], [0.1, 0.012], [0.105, 0.08], [0.08, 0.13], [0, 0.14]], col(0x3a2a1e, { rough: 0.6 }), 22));
  else if (kind === 'bicorne') {
    const b = shapeMesh([[-0.24, 0], [0.24, 0], [0.18, 0.05], [0.06, 0.15], [0, 0.16], [-0.06, 0.15], [-0.18, 0.05]], 0.12, black, 0.01); h.add(b);
    const ck = [[0x1f3f9a, 0.04], [0xf3f0e6, 0.028], [0xc0201a, 0.016]];
    ck.forEach(([c, r], i) => at(h, cyl(r, r, 0.006, col(c), 16), 0.08, 0.08, 0.066 + i * 0.002, Math.PI / 2));
  } else if (kind === 'janissary') {
    at(h, lathe([[0, 0], [0.1, 0], [0.11, 0.06], [0.09, 0.22], [0.06, 0.3], [0, 0.3]], col(0xf2efe6, { rough: 0.85 }), 18));
    const flap = box(0.12, 0.3, 0.015, col(0xf2efe6, { rough: 0.85 })); at(h, flap, 0, 0.12, -0.12, -0.5);
    at(h, cyl(0.025, 0.02, 0.08, GOLD(), 8), 0, 0.08, 0.11, 0.3);
  } else if (kind === 'turban') {
    const t = sph(0.15, col(0xf6f3ea, { rough: 0.8 }), 18, 12); t.scale.set(1, 0.8, 1); at(h, t, 0, 0.1, 0);
    at(h, cyl(0.06, 0.07, 0.12, col(0xb3221c, { rough: 0.7 }), 14), 0, 0.2, 0);
    at(h, sph(0.025, col(0x2aa86a, { rough: 0.1 }), 10, 8), 0, 0.14, 0.14);
    const plume = sph(0.03, col(0xf2efe6), 8, 6); plume.scale.set(0.5, 3, 0.5); at(h, plume, 0.01, 0.25, 0.12, -0.3);
  } else if (kind === 'cap') {
    at(h, lathe([[0, 0], [0.1, 0], [0.1, 0.05], [0.14, 0.08], [0.13, 0.09], [0, 0.09]], col(0x4a5238, { rough: 0.7 }), 22));
    const peak = new THREE.Mesh(G('peak', () => new THREE.CylinderGeometry(0.12, 0.12, 0.01, 16, 1, false, -0.9, 1.8)), black); at(h, peak, 0, 0.005, 0.02);
    at(h, sph(0.016, GOLD(), 8, 6), 0, 0.05, 0.1);
  } else if (kind === 'tiara') {   // папската тиара: три корони една над друга
    at(h, lathe([[0, 0], [0.11, 0], [0.11, 0.08], [0.1, 0.17], [0.075, 0.25], [0.03, 0.29], [0, 0.3]], col(0xf4f1e8, { rough: 0.6 }), 20));
    for (const [y, r] of [[0.03, 0.112], [0.12, 0.105], [0.205, 0.085]]) at(h, tor(r, 0.014, GOLD(), Math.PI * 2, 6, 22), 0, y, 0, Math.PI / 2);
    at(h, sph(0.025, GOLD(), 8, 6), 0, 0.31, 0); at(h, box(0.012, 0.07, 0.012, GOLD()), 0, 0.36, 0); at(h, box(0.045, 0.012, 0.012, GOLD()), 0, 0.37, 0);
  } else if (kind === 'mask') {
    const m = shapeMesh(Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2; return [Math.cos(a) * 0.13, Math.sin(a) * 0.17]; }), 0.03, col(0xf2efe6, { rough: 0.4 }), 0.01);
    at(h, m, 0, 0.17, 0.02);
    const face = paint(128, 160, (x, w, hh) => { x.fillStyle = '#1a1a1a'; for (const dx of [-24, 24]) { x.beginPath(); x.ellipse(64 + dx, 62, 14, 9, dx > 0 ? -0.3 : 0.3, 0, 7); x.fill(); } x.lineWidth = 8; x.strokeStyle = '#1a1a1a'; x.beginPath(); x.arc(64, 96, 30, 0.2, Math.PI - 0.2); x.stroke(); }, { transparent: true });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.3), face); fp.position.set(0, 0.17, 0.051); h.add(fp);
  }
  g.userData.act = (p) => spinY(h, p);
  return g;
}
// Знак на поставка: star (червена звезда), kremlin (рубинена звезда), rings (олимпийските кръгове),
// sun (слънцето на Луи XIV), amun (слънчевият диск на Амон-Ра), perun (знак на Перун), tangra (знак IYI).
// Изправен лъв (силует) за знамена и гербове.
export function lion(x, cx, cy, s, c) {
  x.fillStyle = c; x.strokeStyle = c; x.lineCap = 'round'; x.lineJoin = 'round';
  x.beginPath(); x.ellipse(cx, cy + s * 0.1, s * 0.2, s * 0.4, 0.35, 0, 7); x.fill();             // тяло, изправено
  x.beginPath(); for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, r = s * (i % 2 ? 0.2 : 0.27); x.lineTo(cx - s * 0.1 + Math.cos(a) * r, cy - s * 0.36 + Math.sin(a) * r); } x.fill();   // грива
  x.beginPath(); x.ellipse(cx - s * 0.26, cy - s * 0.36, s * 0.13, s * 0.09, 0, 0, 7); x.fill();   // муцуна, гледа наляво
  x.lineWidth = s * 0.1;
  for (const [a, b, c2, d, e, f] of [[-0.05, -0.1, -0.35, -0.2, -0.45, -0.05], [0.0, 0.0, -0.3, 0.05, -0.42, 0.18], [0.0, 0.42, -0.2, 0.55, -0.32, 0.82], [0.15, 0.4, 0.15, 0.65, 0.05, 0.85]]) { x.beginPath(); x.moveTo(cx + a * s, cy + b * s); x.quadraticCurveTo(cx + c2 * s, cy + d * s, cx + e * s, cy + f * s); x.stroke(); }   // лапи
  x.lineWidth = s * 0.05; x.beginPath(); x.moveTo(cx + s * 0.2, cy + s * 0.4); x.bezierCurveTo(cx + s * 0.6, cy + s * 0.4, cx + s * 0.2, cy - s * 0.1, cx + s * 0.45, cy - s * 0.25); x.stroke();   // опашка
  x.beginPath(); x.arc(cx + s * 0.46, cy - s * 0.27, s * 0.06, 0, 7); x.fill();
}
// Знаци, нарисувани върху кръгла плоча: lion (гербът с лъва), marduk (символът на Мардук — триъгълна лопата),
// sds (знакът на СДС), ihs (знакът на йезуитите), un (емблемата на ООН), of (знакът на ОФ).
const DISCS = {
  lion: (x, w, h) => { x.fillStyle = '#7a1420'; x.beginPath(); x.moveTo(w * 0.2, h * 0.18); x.lineTo(w * 0.8, h * 0.18); x.lineTo(w * 0.8, h * 0.55); x.quadraticCurveTo(w * 0.8, h * 0.8, w / 2, h * 0.88); x.quadraticCurveTo(w * 0.2, h * 0.8, w * 0.2, h * 0.55); x.closePath(); x.fill(); lion(x, w * 0.5, h * 0.52, h * 0.34, '#e8b830'); },
  marduk: (x, w, h) => { x.fillStyle = '#1f4fa0'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8b830'; x.fillRect(w * 0.47, h * 0.38, w * 0.06, h * 0.5); x.beginPath(); x.moveTo(w / 2, h * 0.12); x.lineTo(w * 0.64, h * 0.4); x.lineTo(w * 0.36, h * 0.4); x.fill(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; x.beginPath(); x.arc(w / 2 + Math.cos(a) * w * 0.42, h / 2 + Math.sin(a) * h * 0.42, 6, 0, 7); x.fill(); } },
  sds: (x, w, h) => { x.fillStyle = '#1f4fa8'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = `bold ${Math.round(h * 0.3)}px Arial`; x.textAlign = 'center'; x.fillText('СДС', w / 2, h * 0.6); },
  ihs: (x, w, h) => { x.fillStyle = '#2a2a3a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e8b830'; x.lineWidth = 5; for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2, r = i % 2 ? 0.44 : 0.38; x.beginPath(); x.moveTo(w / 2 + Math.cos(a) * w * 0.25, h / 2 + Math.sin(a) * h * 0.25); x.lineTo(w / 2 + Math.cos(a) * w * r, h / 2 + Math.sin(a) * h * r); x.stroke(); } x.fillStyle = '#e8b830'; x.font = `bold ${Math.round(h * 0.2)}px Georgia`; x.textAlign = 'center'; x.fillText('IHS', w / 2, h * 0.58); x.fillRect(w * 0.485, h * 0.26, w * 0.03, h * 0.14); x.fillRect(w * 0.45, h * 0.3, w * 0.1, h * 0.03); },
  un: (x, w, h) => { x.fillStyle = '#4b92db'; x.fillRect(0, 0, w, h); x.strokeStyle = '#fff'; x.lineWidth = 3; for (const r of [0.08, 0.16, 0.24, 0.31]) { x.beginPath(); x.arc(w / 2, h * 0.47, w * r, 0, 7); x.stroke(); } for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; x.beginPath(); x.moveTo(w / 2, h * 0.47); x.lineTo(w / 2 + Math.cos(a) * w * 0.31, h * 0.47 + Math.sin(a) * w * 0.31); x.stroke(); } x.fillStyle = '#fff'; for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const a = Math.PI / 2 + s * (0.5 + i * 0.3); x.beginPath(); x.ellipse(w / 2 + Math.cos(a) * w * 0.4, h * 0.47 + Math.sin(a) * h * 0.4, 9, 4, a, 0, 7); x.fill(); } },
  of: (x, w, h) => { x.fillStyle = '#c0201a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = `bold ${Math.round(h * 0.36)}px Arial`; x.textAlign = 'center'; x.fillText('ОФ', w / 2, h * 0.63); },
};
export function emblem(kind = 'star') {
  const g = new THREE.Group();
  const top = stand(g, kind === 'rings' ? 0.12 : 0.2, 0.12);
  const e = new THREE.Group(); e.position.y = top; g.add(e);
  const gm = (hex, o = {}) => new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 0, roughness: o.rough ?? 0.35, metalness: o.metal ?? 0.3 });
  const mats = [];
  const starPts = (R, r, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / n, k = i % 2 ? r : R; return [Math.cos(a) * k, Math.sin(a) * k]; });
  if (kind === 'star' || kind === 'kremlin') {
    const m = gm(kind === 'kremlin' ? 0xb0121e : 0xd0201a, { rough: 0.25, metal: 0.2 }); mats.push(m);
    at(e, shapeMesh(starPts(0.18, 0.075), 0.05, m, 0.01), 0, 0.18, 0);
    if (kind === 'kremlin') { const gl = GOLD(); at(e, shapeMesh(starPts(0.2, 0.085), 0.03, gl, 0.004), 0, 0.18, -0.012); }
  } else if (kind === 'rings') {
    [[0x2a62c8, -0.2, 0.1], [0x1a1a1a, 0, 0.1], [0xd0201a, 0.2, 0.1], [0xe8b82a, -0.1, 0.03], [0x2f8a4a, 0.1, 0.03]].forEach(([c, x, y]) => { const m = gm(c); mats.push(m); at(e, tor(0.085, 0.012, m, Math.PI * 2, 8, 28), x, y + 0.1, 0); });
  } else if (kind === 'sun' || kind === 'amun') {
    const m = gm(kind === 'amun' ? 0xc8321e : 0xe0b030, { metal: 0.6 }); mats.push(m);
    const disk = cyl(0.11, 0.11, 0.03, m, 28); at(e, disk, 0, 0.22, 0, Math.PI / 2);
    if (kind === 'sun') for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; const r = shapeMesh([[-0.02, 0], [0.02, 0], [0, 0.08 + (i % 2) * 0.04]], 0.015, GOLD(), 0.002); at(e, r, Math.sin(a) * 0.12, 0.22 + Math.cos(a) * 0.12, 0, 0, 0, -a); }
    else { const gl = GOLD(); for (const s of [-1, 1]) at(e, tor(0.1, 0.012, gl, Math.PI * 0.6, 6, 12), s * 0.05, 0.14, 0, 0, 0, s > 0 ? 0.2 : Math.PI - 0.2 - Math.PI * 0.6); const cobra = cyl(0.012, 0.02, 0.1, gl, 8); at(e, cobra, 0, 0.13, 0.03); }
  } else if (kind === 'perun' || kind === 'tangra') {
    const stone = col(0xa8a092, { rough: 0.95 });
    at(e, box(0.34, 0.42, 0.08, stone), 0, 0.21, 0);
    const m = paint(160, 200, (x, w, h) => {
      x.fillStyle = 'rgba(0,0,0,0)'; x.clearRect(0, 0, w, h); x.strokeStyle = '#3a2e22'; x.lineWidth = 9; x.lineCap = 'round';
      if (kind === 'perun') { x.beginPath(); x.arc(w / 2, h / 2, 58, 0, 7); x.stroke(); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; x.beginPath(); x.arc(w / 2 + Math.cos(a) * 29, h / 2 + Math.sin(a) * 29, 29, a + Math.PI - 1.05, a + Math.PI + 1.05); x.stroke(); } }
      else { x.beginPath(); x.moveTo(40, 40); x.lineTo(40, 160); x.moveTo(120, 40); x.lineTo(120, 160); x.moveTo(50, 45); x.lineTo(80, 100); x.lineTo(110, 45); x.moveTo(80, 100); x.lineTo(80, 160); x.stroke(); }
    }, { transparent: true });
    m.emissive = new THREE.Color(0xffc040); m.emissiveIntensity = 0; m.emissiveMap = m.map; mats.push(m);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.38), m); at(e, face, 0, 0.21, 0.042);
  }
  else if (DISCS[kind]) {
    const m = paint(256, 256, DISCS[kind]); m.emissive = new THREE.Color(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = 0; mats.push(m);
    const d = new THREE.Group(); d.position.y = 0.2; e.add(d);
    at(d, cyl(0.17, 0.17, 0.03, GOLD(), 32), 0, 0, 0, Math.PI / 2);
    for (const s of [1, -1]) { const f = new THREE.Mesh(G('discFace', () => new THREE.CircleGeometry(0.155, 32)), m); at(d, f, 0, 0, s * 0.0155, 0, s > 0 ? 0 : Math.PI, 0); }
  }
  g.userData.act = (p) => { if (!['perun', 'tangra'].includes(kind)) spinY(e, p); const k = bump(p); for (const m of mats) m.emissiveIntensity = 0.6 * k; };
  return g;
}
// Статуетки: owl (совата на Атина), wolf (Капитолийската вълчица), eagle (орел), sphinx — малък модел за масата.
export function figurine(kind = 'owl') {
  const g = new THREE.Group();
  const m = kind === 'owl' ? col(0x8a8478, { rough: 0.8 }) : BRONZE();
  at(g, box(kind === 'wolf' ? 0.46 : 0.24, 0.08, 0.22, col(0xd8d2c4, { rough: 0.7 })), 0, 0.04, 0);
  const f = new THREE.Group(); f.position.y = 0.08; g.add(f);
  if (kind === 'owl') {
    const body = sph(0.09, m, 14, 10); body.scale.set(1, 1.35, 0.95); at(f, body, 0, 0.12, 0);
    at(f, sph(0.075, m, 14, 10), 0, 0.26, 0.0);
    for (const s of [-1, 1]) { at(f, sph(0.026, col(0xf2d27a, { rough: 0.3 }), 10, 8), s * 0.03, 0.27, 0.06); at(f, sph(0.012, col(0x111111), 8, 6), s * 0.03, 0.27, 0.083); at(f, new THREE.Mesh(G('ear', () => new THREE.ConeGeometry(0.018, 0.05, 6)), m), s * 0.05, 0.33, 0, 0, 0, -s * 0.3); }
    at(f, new THREE.Mesh(G('beak', () => new THREE.ConeGeometry(0.012, 0.03, 5)), col(0x5a4a2a)), 0, 0.245, 0.075, Math.PI);
  } else if (kind === 'wolf') {
    const body = sph(0.1, m, 12, 8); body.scale.set(1.9, 0.75, 0.75); at(f, body, 0, 0.22, 0);
    for (const [x, z] of [[-0.13, -0.04], [-0.13, 0.04], [0.13, -0.04], [0.13, 0.04]]) at(f, cyl(0.016, 0.014, 0.18, m, 6), x, 0.09, z);
    const head = new THREE.Group(); head.position.set(0.21, 0.3, 0); f.add(head);
    at(head, sph(0.055, m, 10, 8)); at(head, cyl(0.02, 0.035, 0.08, m, 6), 0.06, -0.01, 0, 0, 0, Math.PI / 2);
    for (const s of [-1, 1]) at(head, new THREE.Mesh(G('wear', () => new THREE.ConeGeometry(0.016, 0.04, 5)), m), -0.01, 0.05, s * 0.025);
    at(f, cyl(0.01, 0.006, 0.18, m, 5), -0.27, 0.2, 0, 0, 0, 1.0);
    for (const s of [-1, 1]) { const kid = new THREE.Group(); kid.position.set(-0.02 + s * 0.06, 0.0, 0.1); f.add(kid); const b = sph(0.03, m, 8, 6); b.scale.y = 1.4; at(kid, b, 0, 0.04, 0); at(kid, sph(0.022, m, 8, 6), 0, 0.09, 0); }
  } else if (kind === 'eagle' || kind === 'eagle2') {
    const gm2 = kind === 'eagle2' ? col(0x1e1e22, { rough: 0.4, metal: 0.3 }) : GOLD();
    const body = sph(0.06, gm2, 12, 8); body.scale.set(0.9, 1.5, 0.8); at(f, body, 0, 0.18, 0);
    const heads = kind === 'eagle2' ? [-1, 1] : [0];
    for (const s of heads) { at(f, sph(0.035, gm2, 10, 8), s * 0.05, 0.3, 0.0); at(f, new THREE.Mesh(G('ebeak', () => new THREE.ConeGeometry(0.014, 0.04, 5)), GOLD()), s * 0.05 + (s || 1) * 0.03, 0.29, 0.0, 0, 0, -(s || 1) * Math.PI / 2); }
    if (kind === 'eagle2') for (const s of [-1, 1]) at(f, cyl(0.008, 0.008, 0.06, GOLD(), 6), s * 0.05, 0.345, 0);
    for (const s of [-1, 1]) { const w = shapeMesh([[0, 0], [0.22, 0.12], [0.24, 0.02], [0.2, -0.06], [0.12, -0.08], [0.02, -0.08]], 0.015, gm2, 0.004); w.scale.x = s; at(f, w, s * 0.03, 0.2, -0.01); }
  }
  g.userData.act = (p) => spinY(f, p);
  return g;
}
// Музикални инструменти: gusla, lyre, flute.
export function instrument(kind = 'gusla') {
  const g = new THREE.Group();
  const t = new THREE.Group(); g.add(t);
  const rings = [];
  const ring = () => { const r = tor(0.1, 0.004, new THREE.MeshBasicMaterial({ color: 0xc89a3a, transparent: true, opacity: 0, depthWrite: false })); r.rotation.x = Math.PI / 2; t.add(r); rings.push(r); return r; };
  if (kind === 'gusla') {
    // Гуслата стои изправена на ниска поставка, както се държи при свирене: крушовидно тяло с кожа отпред,
    // дълъг врат с глава на кон отгоре, една струна и лък отстрани.
    at(g, box(0.3, 0.03, 0.16, DARKWOOD()), 0, 0.015, 0);
    at(g, box(0.025, 0.42, 0.025, DARKWOOD()), 0, 0.22, -0.09, -0.25);   // подпора отзад
    t.position.set(0, 0.03, 0); t.rotation.x = -0.12;
    const body = lathe([[0, 0], [0.07, 0.006], [0.115, 0.05], [0.125, 0.11], [0.1, 0.18], [0.055, 0.24], [0.03, 0.27], [0, 0.27]], WOOD(), 18);
    body.scale.z = 0.55; at(t, body, 0, 0, 0);
    const skin = sph(0.1, col(0xe6d6b0, { rough: 0.9 }), 16, 10); skin.scale.set(1, 1.05, 0.12); at(t, skin, 0, 0.1, 0.06);
    at(t, box(0.045, 0.42, 0.035, WOOD()), 0, 0.46, 0);                    // врат
    const head = new THREE.Group(); head.position.set(0, 0.69, 0); t.add(head);   // глава на кон
    at(head, box(0.05, 0.09, 0.05, DARKWOOD()), 0, 0.02, 0);
    at(head, box(0.045, 0.045, 0.1, DARKWOOD()), 0, 0.06, 0.05, -0.4);
    for (const s of [-1, 1]) at(head, box(0.012, 0.03, 0.012, DARKWOOD()), s * 0.014, 0.1, -0.01);
    at(t, cyl(0.008, 0.008, 0.08, DARKWOOD(), 6), 0, 0.6, 0, 0, 0, Math.PI / 2);   // ключ за струната
    at(t, box(0.004, 0.58, 0.004, col(0xe8e0c8)), 0, 0.36, 0.075);         // струната
    at(t, box(0.05, 0.015, 0.02, col(0xe8e0c8)), 0, 0.15, 0.072);          // магаре (подставка за струната)
    // лък: извита пръчка и косъм, опрян на струната точно над тялото
    const bow = new THREE.Group(); bow.position.set(0.02, 0.27, 0.085); t.add(bow);
    at(bow, tor(0.3, 0.006, DARKWOOD(), 1.1, 6, 16), 0, -0.25, 0, 0, 0, Math.PI / 2 - 0.55);
    at(bow, box(0.32, 0.003, 0.003, col(0xf2efe6)), 0, 0, 0);
    g.userData.act = (p) => {
      const k = bump(p, 0, 1);
      bow.position.x = 0.02 + Math.sin(p * Math.PI * 6) * 0.08 * k;
      rings.forEach((r, i) => { const q = (p * 3 + i / 3) % 1; r.scale.setScalar(0.5 + q * 2); r.material.opacity = (1 - q) * 0.7 * k; r.position.set(0, 0.32 + q * 0.12, 0.05); });
    };
    ring(); ring(); ring();
    return g;
  }
  if (kind === 'lyre') {
    const shell = sph(0.1, col(0x8a6a3a, { rough: 0.6 }), 14, 10); shell.scale.set(1, 0.45, 0.6); at(t, shell, 0, 0.05, 0);
    for (const s of [-1, 1]) at(t, tor(0.18, 0.01, GOLD(), Math.PI * 0.45, 6, 12), s * 0.18 * 0.85, 0.06, 0, 0, 0, s > 0 ? Math.PI * 0.55 : 0);
    at(t, box(0.22, 0.02, 0.02, GOLD()), 0, 0.35, 0);
    const strings = []; for (let i = 0; i < 6; i++) strings.push(at(t, box(0.003, 0.28, 0.003, col(0xf2efe6)), -0.06 + i * 0.024, 0.2, 0.01));
    t.position.y = 0; t.rotation.x = -0.15;
    ring(); ring(); ring();
    g.userData.act = (p) => { strings.forEach((s, i) => { s.position.z = 0.01 + Math.sin(p * 90 + i) * 0.006 * bump(p, 0, 1); }); rings.forEach((r, i) => { const k = (p * 3 + i / 3) % 1; r.scale.setScalar(0.5 + k * 2); r.material.opacity = (1 - k) * 0.7 * bump(p, 0, 1); r.position.set(0, 0.25 + k * 0.1, 0); }); };
    return g;
  }
  // flute
  for (const x of [-0.18, 0.18]) at(t, box(0.04, 0.05, 0.08, DARKWOOD()), x, 0.025, 0);
  at(t, cyl(0.016, 0.016, 0.55, col(0x2a1a12, { rough: 0.4 }), 12), 0, 0.066, 0, 0, 0, Math.PI / 2);
  for (let i = 0; i < 6; i++) at(t, cyl(0.006, 0.006, 0.01, col(0x111111), 6), -0.08 + i * 0.04, 0.082, 0);
  for (const x of [-0.27, -0.1, 0.1, 0.27]) at(t, tor(0.017, 0.003, GOLD()), x, 0.066, 0, 0, Math.PI / 2);
  ring(); ring(); ring();
  g.userData.act = (p) => { t.position.y = 0.04 * bump(p); rings.forEach((r, i) => { const k = (p * 3 + i / 3) % 1; r.scale.setScalar(0.4 + k * 1.6); r.material.opacity = (1 - k) * 0.7 * bump(p, 0, 1); r.position.set(-0.25, 0.1 + k * 0.08, 0); }); };
  return g;
}
// Печатна преса (малка, за масата) — плочата слиза и листът излиза отпечатан.
export function press() {
  const g = new THREE.Group();
  const w = DARKWOOD();
  at(g, box(0.5, 0.06, 0.3, w), 0, 0.03, 0);
  for (const x of [-0.2, 0.2]) at(g, box(0.05, 0.6, 0.05, w), x, 0.33, 0);
  at(g, box(0.5, 0.06, 0.08, w), 0, 0.62, 0);
  at(g, cyl(0.02, 0.02, 0.24, IRON(), 8), 0, 0.5, 0);
  const platen = new THREE.Group(); platen.position.y = 0.36; g.add(platen);
  at(platen, box(0.3, 0.04, 0.2, w)); at(platen, box(0.3, 0.012, 0.02, IRON()), 0, 0.14, 0, 0, 0, 0);
  const handle = new THREE.Group(); handle.position.y = 0.52; g.add(handle); at(handle, box(0.36, 0.015, 0.015, IRON()));
  const paper = paint(128, 96, (x, ww, h) => { x.fillStyle = '#f2efe6'; x.fillRect(0, 0, ww, h); x.fillStyle = '#1a1a1a'; x.font = 'bold 14px Georgia'; x.fillText('LIBER', 40, 22); for (let i = 0; i < 7; i++) x.fillRect(12, 34 + i * 8, 104 - (i % 3) * 8, 3); });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.18), paper); sheet.rotation.x = -Math.PI / 2; sheet.position.set(0, 0.062, 0); g.add(sheet);
  g.userData.act = (p) => {
    const down = bump(p, 0.1, 0.6); platen.position.y = 0.36 - 0.27 * down; handle.rotation.y = Math.PI * 1.5 * seg(p, 0.1, 0.6);
    const out = seg(p, 0.6, 0.85) * (1 - seg(p, 0.9, 1)); sheet.position.z = 0.22 * out; sheet.position.y = 0.062 + 0.01 * out;
  };
  return g;
}
// Компютър (Атанасов–Бери): маса с два барабана и лампи — лампите светват, барабаните се въртят.
export function computer() {
  const g = new THREE.Group();
  at(g, box(0.8, 0.04, 0.4, col(0x6a6e74, { metal: 0.5 })), 0, 0.42, 0);
  for (const x of [-0.36, 0.36]) for (const z of [-0.16, 0.16]) at(g, box(0.03, 0.42, 0.03, IRON()), x, 0.21, z);
  const drums = [-0.18, 0.12].map((x) => { const d = cyl(0.1, 0.1, 0.22, col(0x3a2e22, { rough: 0.5 }), 16); d.rotation.x = Math.PI / 2; d.position.set(x, 0.55, 0); g.add(d); return d; });
  const tubes = [];
  for (let i = 0; i < 10; i++) { const m = new THREE.MeshStandardMaterial({ color: 0x9a8a6a, emissive: 0xff8a2a, emissiveIntensity: 0, transparent: true, opacity: 0.85 }); at(g, cyl(0.016, 0.016, 0.07, m, 8), -0.32 + i * 0.07, 0.48, 0.17); tubes.push(m); }
  at(g, box(0.3, 0.18, 0.04, col(0x2a2a2a)), 0.24, 0.56, -0.17);
  g.userData.act = (p) => { drums.forEach((d) => { d.rotation.y = p * Math.PI * 4; }); tubes.forEach((m, i) => { m.emissiveIntensity = (Math.sin(p * 30 + i * 1.7) > 0 ? 1.2 : 0.2) * bump(p, 0.05, 0.95); }); };
  return g;
}
// Микрофон от 60-те на стойка — от него се разнасят звукови вълни.
export function microphone() {
  const g = new THREE.Group();
  at(g, cyl(0.1, 0.12, 0.03, IRON(), 18), 0, 0.015, 0);
  at(g, cyl(0.01, 0.01, 0.5, SILVER(), 8), 0, 0.27, 0);
  const head = new THREE.Group(); head.position.set(0, 0.55, 0); head.rotation.x = 0.3; g.add(head);
  at(head, cyl(0.04, 0.035, 0.12, SILVER(), 14));
  at(head, sph(0.042, col(0x5a5e66, { metal: 0.6, rough: 0.5 }), 12, 8), 0, 0.07, 0);
  const rings = [0, 1, 2].map(() => { const r = tor(0.1, 0.004, new THREE.MeshBasicMaterial({ color: 0x2a6ac8, transparent: true, opacity: 0, depthWrite: false })); g.add(r); return r; });
  g.userData.act = (p) => rings.forEach((r, i) => { const k = (p * 3 + i / 3) % 1; r.scale.setScalar(0.5 + k * 2.5); r.material.opacity = (1 - k) * 0.8 * bump(p, 0, 1); r.position.set(0, 0.6, 0.06 + k * 0.1); });
  return g;
}
// Кинопроектор — ролките се въртят и светва лъч.
export function projector() {
  const g = new THREE.Group();
  at(g, box(0.34, 0.2, 0.16, col(0x2a2a2a, { metal: 0.4 })), 0, 0.1, 0);
  const reels = [[-0.1, 0.36], [0.12, 0.34]].map(([x, y]) => { const r = cyl(0.1, 0.1, 0.02, col(0x5a5e66, { metal: 0.6 }), 18); r.rotation.x = Math.PI / 2; r.position.set(x, y, 0); g.add(r); at(g, box(0.02, y - 0.2, 0.02, IRON()), x, 0.2 + (y - 0.2) / 2, 0); return r; });
  at(g, cyl(0.04, 0.05, 0.1, IRON(), 12), 0.21, 0.12, 0, 0, 0, Math.PI / 2);
  const beam = new THREE.Mesh(G('beam', () => new THREE.ConeGeometry(0.2, 0.8, 16, 1, true).translate(0, -0.4, 0)), new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  beam.rotation.z = Math.PI / 2; beam.position.set(0.26, 0.12, 0); g.add(beam);
  g.userData.act = (p) => { reels.forEach((r) => { r.rotation.y = -p * Math.PI * 6; }); beam.material.opacity = 0.3 * (p > 0.08 && p < 0.92 ? 1 : 0); };
  return g;
}

// ---------- стъпка 3: предмети за събития и институции ----------
// Линия на времето върху дъска. Маркер минава по нея, а белязаните години светват една след друга.
// kind: bg (681 и 1878 г.), era (пр. Хр. / сл. Хр.), middle (Средновековие V–XV в.), modern (Новото време).
const TIMELINES = {
  bg: { ends: ['VI в.', 'XX в.'], marks: [[0.12, '681'], [0.86, '1878']] },
  era: { ends: ['пр. Хр.', 'сл. Хр.'], zero: 0.5, marks: [[0.22, '776 пр. Хр.'], [0.5, '0'], [0.7, '313']] },
  middle: { ends: ['V в.', 'XV в.'], marks: [[0.07, '476'], [0.93, '1453']] },
  modern: { ends: ['XV в.', 'XX в.'], marks: [[0.1, '1492'], [0.6, '1789'], [0.93, '1914']] },
};
export function timeline(kind = 'bg') {
  const g = new THREE.Group();
  const spec = TIMELINES[kind] || TIMELINES.bg;
  const W = 1.0, H = 0.3;
  const draw = (prog) => (x, w, h) => {
    x.fillStyle = '#f6efdc'; x.fillRect(0, 0, w, h);
    const y = h * 0.58, x0 = 50, x1 = w - 60, X = (t) => x0 + (x1 - x0) * t;
    x.fillStyle = '#c9bfa6'; x.fillRect(x0, y - 9, x1 - x0, 18);
    x.fillStyle = '#2f8a4a'; x.fillRect(x0, y - 9, (x1 - x0) * prog, 18);
    x.fillStyle = '#5a4a32'; for (let i = 0; i <= 10; i++) x.fillRect(X(i / 10) - 3, y - 22, 6, 44);
    x.beginPath(); x.moveTo(x1 + 50, y); x.lineTo(x1 + 6, y - 28); x.lineTo(x1 + 6, y + 28); x.fill();
    x.font = 'bold 40px Arial'; x.textAlign = 'left'; x.fillText(spec.ends[0], 12, h - 16); x.textAlign = 'right'; x.fillText(spec.ends[1], w - 12, h - 16);
    if (spec.zero != null) { x.fillStyle = '#c0281e'; x.fillRect(X(spec.zero) - 6, y - 50, 12, 100); }
    for (const [t, txt] of spec.marks) {
      const on = prog >= t - 0.01;
      x.fillStyle = on ? '#c0281e' : '#8a7f6a'; x.beginPath(); x.arc(X(t), y, on ? 24 : 18, 0, 7); x.fill();
      x.font = `bold ${on ? 66 : 58}px Arial`; x.textAlign = 'center'; x.fillText(txt, Math.min(w - 150, Math.max(150, X(t))), y - 44);
    }
  };
  const m = paint(1024, 307, draw(1));
  const board = new THREE.Group(); board.position.set(0, 0.18, 0); board.rotation.x = -0.3; g.add(board);
  at(board, box(W + 0.04, H + 0.04, 0.025, DARKWOOD()), 0, 0, -0.014);
  at(board, new THREE.Mesh(new THREE.PlaneGeometry(W, H), m), 0, 0, 0.0);
  for (const x of [-W * 0.4, W * 0.4]) { at(g, box(0.05, 0.03, 0.16, DARKWOOD()), x, 0.015, -0.02); at(g, box(0.03, 0.2, 0.03, DARKWOOD()), x, 0.1, -0.07, -0.3); }
  const pin = new THREE.Group(); board.add(pin);
  at(pin, new THREE.Mesh(G('tlPin', () => new THREE.ConeGeometry(0.025, 0.06, 8)), col(0xc0281e, { rough: 0.4 })), 0, 0.03, 0.03, Math.PI);
  pin.visible = false;
  g.userData.act = (p) => {
    const k = ease(seg(p, 0.05, 0.8)); const xs = -W / 2 + 0.04 + (W - 0.08) * k;
    pin.visible = p > 0.02 && p < 0.97; pin.position.set(xs, H / 2 + 0.02, 0.0);
    m.userData.redraw(draw(p < 0.97 ? k : 1));
  };
  return g;
}
// Жезъл на владика (екзарх, митрополит): дълга тояга с две извити змийски глави и кръст. При клик се вдига и почуква.
export function crozier() {
  const g = new THREE.Group();
  at(g, cyl(0.1, 0.12, 0.04, DARKWOOD(), 16), 0, 0.02, 0);
  const s = new THREE.Group(); g.add(s);
  const silver = SILVER(), gold = GOLD();
  at(s, cyl(0.022, 0.022, 0.8, DARKWOOD(), 8), 0, 0.44, 0);
  for (const y of [0.2, 0.45, 0.7]) at(s, cyl(0.022, 0.022, 0.03, silver, 10), 0, y, 0);
  at(s, sph(0.03, gold, 10, 8), 0, 0.85, 0);
  for (const k of [-1, 1]) { const arm = tor(0.06, 0.018, gold, Math.PI * 0.95, 6, 14); at(s, arm, k * 0.06, 0.88, 0); arm.scale.x = k; at(s, sph(0.03, gold, 8, 6), k * 0.12, 0.87, 0.0); }
  at(s, box(0.012, 0.08, 0.012, gold), 0, 0.93, 0); at(s, box(0.05, 0.012, 0.012, gold), 0, 0.95, 0);
  g.userData.act = (p) => { s.position.y = 0.06 * Math.abs(Math.sin(Math.PI * 3 * p)) * (1 - seg(p, 0.85, 1)); s.rotation.y = 0.6 * Math.sin(Math.PI * 2 * p); };
  return g;
}
// Клетва на таен комитет: Евангелие, кръст, револвер и свещ върху червено сукно. При клик свещта пламва, кръстът светва.
export function oath() {
  const g = new THREE.Group();
  at(g, box(0.62, 0.01, 0.36, col(0x8e1b24, { rough: 0.95 })), 0, 0.005, 0);
  const book = new THREE.Group(); book.position.set(-0.1, 0.01, 0); g.add(book);
  at(book, box(0.2, 0.05, 0.26, col(0x3a1e14, { rough: 0.7 })), 0, 0.025, 0);
  at(book, box(0.19, 0.045, 0.25, col(0xf2ead6)), 0.006, 0.025, 0);
  const gm = col(0xd4af37, { metal: 0.85, rough: 0.28 }); gm.emissive = new THREE.Color(0xffd070); gm.emissiveIntensity = 0;
  const cr = new THREE.Group(); cr.position.set(-0.1, 0.06, -0.02); g.add(cr);
  at(cr, box(0.03, 0.22, 0.02, gm), 0, 0.11, 0); at(cr, box(0.13, 0.03, 0.02, gm), 0, 0.15, 0); at(cr, box(0.06, 0.012, 0.05, gm), 0, 0.006, 0);
  const gun = new THREE.Group(); gun.position.set(0.12, 0.02, 0.08); gun.rotation.y = -0.4; g.add(gun);
  at(gun, cyl(0.012, 0.012, 0.16, IRON(), 8), 0.07, 0.0, 0, 0, 0, Math.PI / 2);
  at(gun, cyl(0.03, 0.03, 0.04, IRON(), 8), -0.02, 0.0, 0, Math.PI / 2);
  at(gun, box(0.04, 0.025, 0.09, DARKWOOD()), -0.06, 0.0, 0.035, 0, -0.4, 0);
  const c = candle('single'); c.scale.setScalar(0.6); c.position.set(0.2, 0.01, -0.1); g.add(c);
  g.userData.act = (p, ctx) => { c.userData.act?.(p, ctx); gm.emissiveIntensity = 0.7 * bump(p, 0.2, 0.9); cr.position.y = 0.06 + 0.04 * bump(p, 0.2, 0.9); };
  return g;
}
// Трите съсловия: духовник, благородник и селянин. При клик чувалите с данъци падат върху селянина.
export function estates() {
  const g = new THREE.Group();
  at(g, box(0.7, 0.03, 0.26, DARKWOOD()), 0, 0.015, 0);
  const fig = (x, body, hatFn) => { const f = new THREE.Group(); f.position.set(x, 0.03, 0); g.add(f); at(f, cyl(0.045, 0.07, 0.2, col(body, { rough: 0.8 }), 12), 0, 0.1, 0); at(f, sph(0.045, col(0xe8c8a0, { rough: 0.7 }), 12, 8), 0, 0.245, 0); hatFn(f); return f; };
  fig(-0.22, 0x1e1e22, (f) => { at(f, cyl(0.04, 0.045, 0.07, col(0x1e1e22), 12), 0, 0.3, 0); at(f, box(0.012, 0.06, 0.008, GOLD()), 0, 0.14, 0.06); at(f, box(0.035, 0.012, 0.008, GOLD()), 0, 0.155, 0.062); });
  fig(0, 0x2a4fa0, (f) => { at(f, cyl(0.075, 0.075, 0.015, col(0x1e1e22), 16), 0, 0.28, 0); at(f, cyl(0.04, 0.045, 0.04, col(0x1e1e22), 12), 0, 0.3, 0); const pl = sph(0.02, col(0xd0201a), 8, 6); pl.scale.set(0.6, 2.4, 0.6); at(f, pl, 0.04, 0.33, 0, 0, 0, -0.5); at(f, box(0.1, 0.02, 0.02, GOLD()), 0, 0.15, 0.06); });
  const peasant = fig(0.22, 0x7a5a3a, (f) => { at(f, new THREE.Mesh(G('strawHat', () => new THREE.ConeGeometry(0.09, 0.05, 14)), col(0xd8b860, { rough: 0.9 })), 0, 0.3, 0); });
  const sacks = [0, 1, 2].map((i) => { const s = sph(0.05, col(0xc8b48a, { rough: 1 }), 10, 8); s.scale.set(1, 0.8, 0.9); s.position.set(0.22 + (i - 1) * 0.07, 0.6, 0.0); s.visible = false; g.add(s); return s; });
  g.userData.act = (p) => {
    const back = 1 - ease(seg(p, 0.85, 1));
    sacks.forEach((s, i) => { const k = ease(seg(p, 0.1 + i * 0.15, 0.3 + i * 0.15)); s.visible = p > 0.08 && p < 0.97; s.position.y = 0.6 - (0.6 - (0.34 + i * 0.03)) * k + 0.3 * (1 - back); });
    peasant.rotation.x = 0.25 * ease(seg(p, 0.2, 0.6)) * back; peasant.scale.y = 1 - 0.1 * ease(seg(p, 0.2, 0.6)) * back;
  };
  return g;
}
// Диванът (съветът на султана): нисък миндер с възглавници и масичка с документ. При клик печатът удря документа.
export function divan() {
  const g = new THREE.Group();
  const red = col(0x8e1b24, { rough: 0.9 });
  at(g, box(0.8, 0.1, 0.26, red), 0, 0.05, -0.08);
  for (let i = 0; i < 4; i++) { const c = box(0.17, 0.14, 0.06, col(i % 2 ? 0xc9a24a : 0xa8322a, { rough: 0.9 })); at(g, c, -0.29 + i * 0.193, 0.17, -0.18, -0.2); }
  at(g, cyl(0.12, 0.12, 0.02, col(0xc9a24a, { metal: 0.6, rough: 0.35 }), 20), 0, 0.09, 0.14);
  at(g, cyl(0.03, 0.04, 0.08, DARKWOOD(), 8), 0, 0.04, 0.14);
  const doc = paint(128, 96, (x, w, h) => { x.fillStyle = '#efe2c0'; x.fillRect(0, 0, w, h); x.fillStyle = '#6a5a3a'; for (let i = 0; i < 6; i++) x.fillRect(12, 14 + i * 11, w - 30 - (i % 3) * 10, 4); });
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.11), doc); at(g, paper, -0.02, 0.101, 0.14, -Math.PI / 2);
  const st = new THREE.Group(); st.position.set(0.07, 0.1, 0.14); g.add(st);
  at(st, cyl(0.022, 0.022, 0.02, col(0x8a6a2a, { metal: 0.6 }), 10), 0, 0.01, 0); at(st, cyl(0.01, 0.014, 0.06, DARKWOOD(), 8), 0, 0.05, 0); at(st, sph(0.018, DARKWOOD(), 8, 6), 0, 0.085, 0);
  let marked = false;
  g.userData.act = (p) => {
    const down = seg(p, 0.35, 0.5) * (1 - seg(p, 0.55, 0.7));
    const move = ease(seg(p, 0.05, 0.35)) * (1 - ease(seg(p, 0.75, 0.95)));
    st.position.set(0.07 - 0.09 * move, 0.1 + 0.08 * move * (1 - down), 0.14);
    const m = p > 0.5 && p < 0.97; if (m !== marked) { marked = m; doc.userData.redraw((x, w, h) => { x.fillStyle = '#efe2c0'; x.fillRect(0, 0, w, h); x.fillStyle = '#6a5a3a'; for (let i = 0; i < 6; i++) x.fillRect(12, 14 + i * 11, w - 30 - (i % 3) * 10, 4); if (m) { x.fillStyle = 'rgba(180,30,30,0.85)'; x.beginPath(); x.arc(w * 0.5, h * 0.55, 18, 0, 7); x.fill(); } }); }
  };
  return g;
}
// Петилетен план: табло с диаграма. При клик стълбовете растат година след година.
export function planChart() {
  const g = new THREE.Group();
  const draw = (k) => (x, w, h) => {
    x.fillStyle = '#f4efe2'; x.fillRect(0, 0, w, h); x.fillStyle = '#c0201a'; x.fillRect(0, 0, w, 46);
    x.fillStyle = '#fff'; x.font = 'bold 28px Arial'; x.textAlign = 'center'; x.fillText('ПЕТИЛЕТКА', w / 2, 33);
    x.fillStyle = '#333'; x.fillRect(30, h - 34, w - 50, 3); x.fillRect(30, 60, 3, h - 92);
    for (let i = 0; i < 5; i++) { const hh = (h - 110) * (0.3 + i * 0.16) * Math.min(1, Math.max(0, k * 5 - i)); x.fillStyle = '#c0201a'; x.fillRect(48 + i * 42, h - 34 - hh, 30, hh); x.fillStyle = '#333'; x.font = 'bold 16px Arial'; x.fillText(String(i + 1), 63 + i * 42, h - 12); }
  };
  const m = paint(256, 256, draw(1));
  for (const s of [-1, 1]) at(g, box(0.025, 0.5, 0.025, WOOD()), s * 0.17, 0.25, -0.06, -0.12);
  at(g, box(0.4, 0.4, 0.02, DARKWOOD()), 0, 0.3, -0.035, -0.12);
  at(g, new THREE.Mesh(new THREE.PlaneGeometry(0.37, 0.37), m), 0, 0.3, -0.024, -0.12);
  g.userData.act = (p) => m.userData.redraw(draw(p < 0.97 ? ease(seg(p, 0.05, 0.8)) : 1));
  return g;
}
// (агент 3) Документ на стойка: лист с печат. При клик редовете светват един след друг, сякаш се четат,
// а накрая печатът светва. Видове: us13 — 13-ата поправка в Конституцията на САЩ (1865 г.).
// band — цветна лента горе (с бели букви); seals — брой восъчни печати (0 — без печат); paper — цвят на листа.
const CHARTERS = {
  us13: { top: 'КОНСТИТУЦИЯ НА САЩ', title: 'ПОПРАВКА XIII', year: '1865' },
  boril: { top: 'СИНОДИК', title: 'НА ЦАР БОРИЛ', year: '1211' },
  udhr: { top: 'ОБЕДИНЕНИ НАЦИИ', title: 'ВСЕОБЩА ДЕКЛАРАЦИЯ', sub: 'ЗА ПРАВАТА НА ЧОВЕКА', year: '1948', band: '#3a7fc0', seals: 0, paper: '#fbfaf5' },
  paris: { top: 'ПАРИЖ', title: 'МИРЕН ДОГОВОР', sub: 'С БЪЛГАРИЯ', year: '1947', seals: 4, paper: '#f4f1e8' },
  nantes: { top: 'КРАЛ АНРИ IV', title: 'НАНТСКИ ЕДИКТ', year: '1598' },
  tanzimat: { top: 'ОСМАНСКАТА ИМПЕРИЯ', title: 'ГЮЛХАНЕНСКИ', sub: 'ХАТИШЕРИФ', year: '1839', band: '#a8322a', paper: '#f2ead4' },
  ferman: { top: 'СУЛТАНСКИ ФЕРМАН', title: 'ЗА ЕКЗАРХИЯТА', year: '1870', band: '#1f6a4a', paper: '#f2ead4' },
  nuremberg: { top: 'ГЕРМАНИЯ', title: 'НЮРНБЕРГСКИ', sub: 'ЗАКОНИ', year: '1935', seals: 0, paper: '#f4f4f0' },
  manifest: { top: 'МАНИФЕСТ', title: 'КЪМ БЪЛГАРСКИЯ', sub: 'НАРОД', year: '1908' },
};
export function charter(kind = 'us13') {
  const g = new THREE.Group();
  const c = CHARTERS[kind] || CHARTERS.us13, rows = c.sub ? 7 : 9, seals = c.seals ?? 1;
  const fit = (x, t, max, w) => { let f = max; do { x.font = `bold ${f}px Georgia, serif`; f--; } while (x.measureText(t).width > w - 40 && f > 10); };
  const draw = (k) => (x, w, h) => {
    x.fillStyle = c.paper || '#efe3c2'; x.fillRect(0, 0, w, h);
    if (c.band) { x.fillStyle = c.band; x.fillRect(8, 8, w - 16, 48); }
    x.strokeStyle = c.band || '#8a6a3a'; x.lineWidth = 4; x.strokeRect(8, 8, w - 16, h - 16);
    x.textAlign = 'center';
    x.fillStyle = c.band ? '#ffffff' : '#2a2218'; fit(x, c.top, 17, w); x.fillText(c.top, w / 2, 40);
    x.fillStyle = '#2a2218'; fit(x, c.title, 30, w); x.fillText(c.title, w / 2, 82);
    let y1 = 104;
    if (c.sub) { fit(x, c.sub, 18, w); x.fillText(c.sub, w / 2, y1); y1 += 20; }
    x.font = '18px Georgia, serif'; x.fillText(c.year, w / 2, y1);
    const lit = Math.floor(k * (rows + 1));
    for (let i = 0; i < rows; i++) {
      const y = y1 + 20 + i * 18, len = w - 60 - ((i * 37) % 50) - (i === rows - 1 && seals === 1 ? 90 : 0);
      if (i < lit) { x.fillStyle = 'rgba(255,210,90,0.7)'; x.fillRect(26, y - 5, len + 8, 14); }
      x.fillStyle = i < lit ? '#5a1a10' : '#6a5a48'; x.fillRect(30, y, len, 5);
    }
    for (let i = 0; i < seals; i++) {   // восъчни печати
      const sx = seals > 1 ? 44 + i * ((w - 88) / (seals - 1)) : w - 54;
      x.fillStyle = k >= 1 ? '#e0402a' : '#a8221a';
      x.beginPath(); x.arc(sx, h - 40, seals > 1 ? 16 : 22, 0, 7); x.fill();
      x.strokeStyle = '#6e120c'; x.lineWidth = 2; x.beginPath(); x.arc(sx, h - 40, seals > 1 ? 10 : 14, 0, 7); x.stroke();
    }
  };
  const m = paint(256, 320, draw(0));
  for (const s of [-1, 1]) at(g, box(0.025, 0.56, 0.025, WOOD()), s * 0.16, 0.28, -0.06, -0.12);
  at(g, box(0.38, 0.47, 0.02, DARKWOOD()), 0, 0.33, -0.035, -0.12);
  at(g, new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.44), m), 0, 0.33, -0.024, -0.12);
  at(g, box(0.4, 0.03, 0.05, WOOD()), 0, 0.1, -0.005, -0.12);   // перваз, на който стои листът
  g.userData.act = (p) => m.userData.redraw(draw(p < 0.97 ? ease(seg(p, 0.05, 0.85)) * 1.0001 : 0));
  return g;
}
// (агент 3) Икона на св. св. Кирил и Методий на поставка: двамата братя държат свитък с азбуката,
// отдолу надпис „Съпокровители на Европа“. При клик ореолите и надписът светват.
export function saintsIcon() {
  const g = new THREE.Group();
  const draw = (k) => (x, w, h) => {
    x.fillStyle = '#c9a23a'; x.fillRect(0, 0, w, h);
    for (const cx of [0.3, 0.7]) {
      const X = w * cx;
      x.fillStyle = k > 0 ? `rgb(255,${Math.round(220 + 30 * k)},${Math.round(120 + 100 * k)})` : '#e8c860';
      x.beginPath(); x.arc(X, h * 0.22, w * 0.13, 0, 7); x.fill();                                    // ореол
      x.fillStyle = '#d9a982'; x.beginPath(); x.ellipse(X, h * 0.23, w * 0.065, w * 0.085, 0, 0, 7); x.fill();   // лице
      x.fillStyle = '#5a3a22'; x.beginPath(); x.ellipse(X, h * 0.29, w * 0.06, w * 0.05, 0, 0, Math.PI); x.fill();   // брада
      x.fillStyle = cx < 0.5 ? '#8e1b24' : '#1f3f7a';                                                    // одежди
      x.beginPath(); x.moveTo(X - w * 0.17, h * 0.8); x.quadraticCurveTo(X - w * 0.14, h * 0.36, X, h * 0.34); x.quadraticCurveTo(X + w * 0.14, h * 0.36, X + w * 0.17, h * 0.8); x.fill();
    }
    x.fillStyle = '#f2e6c4'; x.fillRect(w * 0.38, h * 0.42, w * 0.24, h * 0.3);                        // свитък с букви
    x.fillStyle = '#5a1a10'; x.font = `bold ${Math.round(w * 0.06)}px Georgia, serif`; x.textAlign = 'center';
    x.fillText('А Б', w / 2, h * 0.52); x.fillText('В Г', w / 2, h * 0.6); x.fillText('Д Е', w / 2, h * 0.68);
    x.fillStyle = k > 0 ? '#fff1c0' : '#7a1e1e'; x.fillRect(12, h * 0.82, w - 24, h * 0.12);           // надпис
    x.fillStyle = k > 0 ? '#7a1e1e' : '#f2e6c4'; x.font = `bold ${Math.round(w * 0.055)}px Georgia, serif`;
    x.fillText('СЪПОКРОВИТЕЛИ', w / 2, h * 0.875); x.font = `bold ${Math.round(w * 0.045)}px Georgia, serif`; x.fillText('НА ЕВРОПА', w / 2, h * 0.925);
    x.strokeStyle = '#7a1e1e'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8);
  };
  const m = paint(256, 320, draw(0));
  const W = 0.5, H = 0.625, board = new THREE.Group(); g.add(board);
  at(board, box(W + 0.04, H + 0.04, 0.03, col(0x6b4426)), 0, 0, -0.016);
  at(board, new THREE.Mesh(new THREE.PlaneGeometry(W, H), m), 0, 0, 0);
  board.rotation.x = -0.12; board.position.y = H / 2 + 0.06;
  at(g, box(W * 0.6, 0.06, 0.12, DARKWOOD()), 0, 0.03, 0);
  at(g, box(0.03, H * 0.7, 0.03, DARKWOOD()), 0, H * 0.35, -0.08, 0.2);
  g.userData.act = (p) => m.userData.redraw(draw(p < 0.95 ? bump(p, 0.05, 0.95) : 0));
  return g;
}
// (агент 2) Бюлетина от референдума на 8 септември 1946 г. на стойка: два реда за избор.
// При клик в първото квадратче се появява знак „Х“ и после изчезва.
export function ballotPaper() {
  const g = new THREE.Group();
  const draw = (k) => (x, w, h) => {
    x.fillStyle = '#f6f3ea'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#555'; x.lineWidth = 3; x.strokeRect(8, 8, w - 16, h - 16);
    x.fillStyle = '#222'; x.textAlign = 'center';
    x.font = 'bold 26px Arial'; x.fillText('БЮЛЕТИНА', w / 2, 46);
    x.font = 'bold 18px Arial'; x.fillText('РЕФЕРЕНДУМ', w / 2, 74); x.fillText('8 СЕПТЕМВРИ 1946', w / 2, 98);
    x.fillRect(24, 112, w - 48, 2);
    x.textAlign = 'left'; x.font = 'bold 20px Arial';
    const rows = [['ЗА РЕПУБЛИКА', 168], ['ЗА МОНАРХИЯ', 248]];
    for (const [t, y] of rows) { x.strokeStyle = '#222'; x.lineWidth = 3; x.strokeRect(28, y - 24, 34, 34); x.fillStyle = '#222'; x.fillText(t, 76, y); }
    if (k > 0) {   // знакът се рисува на две чертички
      x.strokeStyle = '#1a3a9a'; x.lineWidth = 6; x.lineCap = 'round';
      const a = Math.min(1, k * 2), b = Math.max(0, k * 2 - 1);
      x.beginPath(); x.moveTo(32, 148); x.lineTo(32 + 26 * a, 148 + 26 * a); x.stroke();
      if (b > 0) { x.beginPath(); x.moveTo(58, 148); x.lineTo(58 - 26 * b, 148 + 26 * b); x.stroke(); }
    }
  };
  const m = paint(256, 320, draw(0));
  for (const s of [-1, 1]) at(g, box(0.025, 0.5, 0.025, WOOD()), s * 0.16, 0.25, -0.06, -0.12);
  at(g, box(0.37, 0.46, 0.02, DARKWOOD()), 0, 0.31, -0.035, -0.12);
  at(g, new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.425), m), 0, 0.31, -0.024, -0.12);
  at(g, box(0.4, 0.03, 0.05, WOOD()), 0, 0.085, -0.005, -0.12);
  g.userData.act = (p) => m.userData.redraw(draw(p < 0.92 ? ease(seg(p, 0.15, 0.55)) : 0));
  return g;
}
// (агент 2) Мадарският конник: каменна скала с релеф — конник с копие, лъв под копитата и куче след коня.
// До релефа има полета с надписи. При клик фигурите светват една след друга, сякаш слънцето ги огрява.
export function madaraRelief() {
  const g = new THREE.Group();
  const rock = col(0xb3a68e, { rough: 1 }), dark = col(0x8f826c, { rough: 1 });
  // Отвесна скала: голяма плоча и няколко камъка отгоре и отстрани, за да не е гладка кутия.
  at(g, box(2.4, 1.7, 0.5, rock), 0, 0.85, -0.25);
  for (const [x, y, z, s] of [[-0.9, 1.75, -0.3, 0.42], [-0.2, 1.8, -0.35, 0.5], [0.6, 1.72, -0.3, 0.38], [1.15, 1.2, -0.3, 0.4], [-1.2, 0.5, -0.25, 0.36], [1.1, 0.35, -0.2, 0.34]]) {
    const r = sph(s, dark, 7, 5); r.scale.set(1.2, 0.7, 0.8); at(g, r, x, y, z);
  }
  // Ниша, в която е релефът (малко по-тъмна).
  at(g, box(1.7, 1.05, 0.02, dark), 0, 0.95, 0.005);
  const glow = (hex) => { const m = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.95 }); m.emissive = new THREE.Color(0xffd890); m.emissiveIntensity = 0; return m; };
  const mRider = glow(0xd2c6ae), mLion = glow(0xd2c6ae), mDog = glow(0xd2c6ae), mText = glow(0xcbbfa6);
  // Конникът — същият модел като в преживяването за Първото българско царство, но от камък и сплескан като релеф.
  const r = rider('bulgar');
  r.traverse((o) => { if (o.isMesh) o.material = mRider; });
  const rb = new THREE.Box3().setFromObject(r), rs = rb.getSize(new THREE.Vector3());
  const k = 1.2 / rs.x; r.scale.set(k, k, k * 0.22);
  r.position.set(-0.05 - (rb.min.x + rs.x / 2) * k, 0.5 - rb.min.y * k, 0.04);
  g.add(r);
  // Лъв, прободен с копие, под предните копита.
  const lion = new THREE.Group(); lion.position.set(0.5, 0.52, 0.05); g.add(lion);
  const lb = sph(0.15, mLion, 10, 8); lb.scale.set(1.6, 0.55, 0.35); at(lion, lb, 0, 0, 0);
  const lh = sph(0.08, mLion, 10, 8); lh.scale.set(1, 1, 0.4); at(lion, lh, 0.27, 0.05, 0);
  const mane = sph(0.12, mLion, 10, 8); mane.scale.set(0.8, 1, 0.3); at(lion, mane, 0.2, 0.06, -0.01);
  for (const x of [-0.16, 0.14]) at(lion, box(0.03, 0.1, 0.015, mLion), x, -0.08, 0);
  at(lion, box(0.16, 0.02, 0.015, mLion), -0.3, 0.03, 0, 0, 0, 0.5);   // опашка
  at(lion, box(0.3, 0.014, 0.014, mLion), -0.02, 0.16, 0.01, 0, 0, -0.9);   // копието се забива в лъва
  // Куче, което тича след коня.
  const dog = new THREE.Group(); dog.position.set(-0.6, 0.66, 0.05); g.add(dog);
  const db = sph(0.12, mDog, 10, 8); db.scale.set(1.6, 0.5, 0.35); at(dog, db, 0, 0, 0);
  const dh = sph(0.06, mDog, 10, 8); dh.scale.set(1.4, 0.9, 0.4); at(dog, dh, 0.22, 0.06, 0);
  for (const [x, a] of [[0.12, -0.6], [0.06, -0.3], [-0.12, 0.6], [-0.06, 0.3]]) at(dog, box(0.025, 0.14, 0.015, mDog), x, -0.09, 0, 0, 0, a);
  at(dog, box(0.13, 0.02, 0.015, mDog), -0.24, 0.05, 0, 0, 0, -0.4);   // опашка
  // Полета с надписи около релефа (гръцки букви, само за картинка).
  const text = paint(128, 128, (x, w, h) => {
    x.fillStyle = '#cbbfa6'; x.fillRect(0, 0, w, h); x.fillStyle = '#6a5c46'; x.font = 'bold 15px serif';
    const L = 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΟΠΡΣΤΥΦΧΩ'; let s = 3;
    for (let row = 0; row < 7; row++) { let t = ''; for (let i = 0; i < 9; i++) { s = (s * 16807) % 2147483647; t += L[s % L.length]; } x.fillText(t, 6, 18 + row * 17); }
  });
  text.emissive = new THREE.Color(0xffd890); text.emissiveIntensity = 0;
  for (const x of [-0.98, 0.98]) at(g, new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.46), text), x, 0.78, 0.012);
  const order = [mRider, mLion, mDog, text];
  g.userData.act = (p) => order.forEach((m, i) => { m.emissiveIntensity = 0.55 * bump(p, 0.05 + i * 0.15, 0.45 + i * 0.15); });
  return g;
}
// (агент 3) Конституция, отворена на мраморна поставка — с вярното заглавие и година за всяка епоха.
// Кориците са в различен цвят, за да се различават една от друга. При клик редовете вдясно светват, сякаш се четат.
const CONSTITUTIONS = {
  1879: { lines: ['КОНСТИТУЦИЯ', 'НА БЪЛГАРСКОТО', 'КНЯЖЕСТВО'], year: '1879', cover: 0x5a3a1e },
  1947: { lines: ['КОНСТИТУЦИЯ', 'НА НАРОДНА', 'РЕПУБЛИКА', 'БЪЛГАРИЯ'], year: '1947', cover: 0x24386a },
  1971: { lines: ['КОНСТИТУЦИЯ', 'НА НАРОДНА', 'РЕПУБЛИКА', 'БЪЛГАРИЯ'], year: '1971', cover: 0xa01818 },
  us: { lines: ['КОНСТИТУЦИЯ', 'НА СЪЕДИНЕНИТЕ', 'АМЕРИКАНСКИ', 'ЩАТИ'], year: '1787', cover: 0x3a4a3a },
};
export function constitutionBook(kind = '1879') {
  const c = CONSTITUTIONS[kind] || CONSTITUTIONS[1879];
  const g = new THREE.Group();
  const marble = col(0xf2ece0, { rough: 0.6 });
  at(g, box(0.36, 0.06, 0.3, marble), 0, 0.03, 0);
  at(g, cyl(0.04, 0.06, 0.42, marble, 10), 0, 0.27, 0);
  const top = new THREE.Group(); top.position.set(0, 0.52, 0); top.rotation.x = 0.75; g.add(top);   // наклонена към зрителя, за да се чете
  at(top, box(0.5, 0.03, 0.36, col(c.cover, { rough: 0.8 })), 0, 0, 0);
  const draw = (k) => (x, w, h) => {
    x.fillStyle = '#f8f3e6'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#2a2218'; x.textAlign = 'center';
    const n = c.lines.length, y0 = 180 - n * 20;
    c.lines.forEach((t, i) => { x.font = `bold ${i ? 26 : 30}px Georgia, serif`; x.fillText(t, 128, y0 + i * 40); });
    x.font = 'bold 52px Georgia, serif'; x.fillStyle = '#' + c.cover.toString(16).padStart(6, '0'); x.fillText(c.year, 128, y0 + n * 40 + 30);
    const lit = Math.floor(k * 13);
    for (let i = 0; i < 12; i++) {
      if (i < lit) { x.fillStyle = 'rgba(255,210,90,0.75)'; x.fillRect(284, 64 + i * 20, 194 - (i % 3) * 20, 13); }
      x.fillStyle = i < lit ? '#5a1a10' : 'rgba(40,30,20,0.55)'; x.fillRect(290, 70 + i * 20, 180 - (i % 3) * 20, 5);
    }
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(254, 0, 4, h);
  };
  const m = paint(512, 360, draw(0));
  at(top, box(0.46, 0.012, 0.32, m), 0, 0.022, 0);
  g.userData.act = (p) => m.userData.redraw(draw(p < 0.97 ? ease(seg(p, 0.05, 0.9)) : 0));
  return g;
}
// (агент 1) Оброчна плочка с Тракийския конник: мраморна плочка на поставка, наклонена към зрителя.
// В рамката е релеф: конник с развято наметало и копие, срещу него дърво, увито от змия, и малък олтар.
// При клик фигурите светват една след друга, сякаш ги огрява слънце.
export function thracianHorseman() {
  const g = new THREE.Group();
  const marble = col(0xe6dfd1, { rough: 0.85 }), field = col(0xb5a68a, { rough: 0.95 });
  const glow = (hex) => { const m = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.9 }); m.emissive = new THREE.Color(0xffd890); m.emissiveIntensity = 0; return m; };
  const mRider = glow(0xeee7d8), mTree = glow(0xe3dccb);
  const W = 0.9, H = 0.68;
  const plate = new THREE.Group(); plate.position.set(0, 0.06, -0.04); plate.rotation.x = -0.12; g.add(plate);
  at(plate, box(W, H, 0.08, marble), 0, H / 2, 0);
  at(plate, box(W - 0.12, H - 0.2, 0.01, field), 0, H / 2 + 0.02, 0.041);
  at(plate, box(W + 0.06, 0.05, 0.11, marble), 0, H + 0.025, 0);   // корниз отгоре
  // Ред с надпис под релефа (гръцки букви, само за картинка).
  const text = paint(256, 32, (x, w, h) => { x.fillStyle = '#e6dfd1'; x.fillRect(0, 0, w, h); x.fillStyle = '#7a6c56'; x.font = 'bold 15px serif'; x.textAlign = 'center'; x.fillText('ΗΡΩΙ ΕΥΧΗΝ ΑΝΕΘΗΚΕΝ', w / 2, 22); });
  text.emissive = new THREE.Color(0xffd890); text.emissiveIntensity = 0;
  at(plate, new THREE.Mesh(new THREE.PlaneGeometry(W - 0.16, 0.07), text), 0, 0.055, 0.041);
  // Релефът е нарисуван като силует (както се дълбае в камък): кон в галоп, ездач, наметало, копие.
  const S = 0.0055, ox = -0.34, oy = 0.13;
  const sil = (pts, z = 0.05, d = 0.022) => at(plate, shapeMesh(pts.map(([x, y]) => [ox + x * S, oy + y * S]), d, mRider), 0, 0, z);
  sil([[6, 44], [20, 47], [52, 48], [62, 54], [70, 62], [76, 68], [78, 75], [81, 68], [90, 58], [93, 52], [89, 49], [80, 53], [74, 50], [72, 42],
    [80, 36], [88, 30], [86, 26], [78, 31], [68, 34], [60, 30], [44, 30], [38, 28], [40, 14], [44, 4], [40, 3], [35, 14], [32, 26], [22, 28],
    [16, 22], [10, 8], [12, 3], [7, 3], [4, 10], [10, 26], [6, 34], [2, 28], [-3, 20], [-1, 19], [4, 26], [7, 36]]);   // конят
  sil([[44, 47], [54, 47], [57, 64], [46, 64]], 0.07);                     // тялото на ездача
  sil([[46, 48], [49, 33], [53, 33], [53, 48]], 0.075, 0.012);              // кракът
  sil([[47, 64], [30, 71], [20, 66], [33, 59], [45, 55]], 0.06, 0.014);     // наметалото се вее назад
  sil([[54, 62], [63, 73], [60, 75], [52, 64]], 0.075, 0.012);              // вдигнатата ръка
  const head = sph(4.5 * S, mRider, 10, 8); head.scale.z = 0.5; at(plate, head, ox + 52 * S, oy + 70 * S, 0.07);
  const spear = box(0.42, 0.008, 0.008, mRider); at(plate, spear, ox + 80 * S, oy + 64 * S, 0.085, 0, 0, -0.45);
  // Дърво, увито от змия, и олтар отдясно.
  at(plate, box(0.035, 0.32, 0.02, mTree), 0.3, 0.29, 0.05);
  const crown = sph(0.09, mTree, 10, 8); crown.scale.set(1, 0.8, 0.25); at(plate, crown, 0.3, 0.48, 0.05);
  const snake = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 12 }, (_, i) => new THREE.Vector3(0.3 + Math.sin(i * 1.3) * 0.035, 0.15 + i * 0.026, 0.06 + Math.cos(i * 1.3) * 0.01))), 30, 0.007, 6), mTree);
  plate.add(snake);
  at(plate, box(0.09, 0.08, 0.03, mTree), 0.18, 0.17, 0.05);
  // Поставка.
  at(g, box(W * 0.75, 0.06, 0.28, DARKWOOD()), 0, 0.03, 0);
  const order = [mRider, mTree, text];
  g.userData.act = (p) => order.forEach((m, i) => { m.emissiveIntensity = 0.6 * bump(p, 0.05 + i * 0.2, 0.5 + i * 0.2); });
  return g;
}
// (агент 1) Казанлъшката гробница: висока тревиста могила с каменен вход (дромос) отпред.
// При клик вратата се отваря, предната половина на могилата избледнява и се вижда куполът
// отвътре с изписан фриз: колесница с коне и шествие към двойката в средата.
export function kazanlakTomb() {
  const g = new THREE.Group();
  const R = 1, SY = 0.78;
  const grass = new THREE.MeshStandardMaterial({ color: 0x6f9447, roughness: 1, side: THREE.DoubleSide });
  const front = new THREE.MeshStandardMaterial({ color: 0x6f9447, roughness: 1, transparent: true, opacity: 1 });
  const back = new THREE.Mesh(new THREE.SphereGeometry(R, 28, 10, Math.PI, Math.PI, 0, Math.PI / 2), grass); back.scale.y = SY; g.add(back);
  const fr = new THREE.Mesh(new THREE.SphereGeometry(R, 28, 10, 0, Math.PI, 0, Math.PI / 2), front); fr.scale.y = SY; g.add(fr);
  // Куполът отвътре: тухлен „кошер“ с фриз.
  const fresco = paint(512, 256, (x, w, h) => {
    x.fillStyle = '#d9c39a'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#9c3b26'; x.fillRect(0, 150, w, 10); x.fillRect(0, 215, w, 12);
    // Горен пояс: коне, които теглят колесница.
    x.fillStyle = '#5a3020';
    for (const cx of [70, 190, 330, 450]) {
      x.beginPath(); x.ellipse(cx, 120, 26, 11, 0, 0, Math.PI * 2); x.fill();
      x.fillRect(cx + 18, 98, 8, 18); x.beginPath(); x.ellipse(cx + 28, 96, 9, 5, -0.5, 0, Math.PI * 2); x.fill();
      for (const lx of [-18, -10, 12, 20]) x.fillRect(cx + lx, 128, 4, 18);
      x.strokeStyle = '#5a3020'; x.lineWidth = 3; x.beginPath(); x.arc(cx - 46, 132, 12, 0, Math.PI * 2); x.stroke();
      x.fillRect(cx - 58, 112, 22, 10);
    }
    // Долен пояс: шествие към двойката в средата.
    for (let i = 0; i < 9; i++) {
      const cx = 30 + i * 56, couple = i === 4;
      x.fillStyle = couple ? '#7a2a1a' : '#6b4a30';
      x.beginPath(); x.moveTo(cx - 10, 212); x.lineTo(cx + 10, 212); x.lineTo(cx + 5, 176); x.lineTo(cx - 5, 176); x.fill();
      x.beginPath(); x.arc(cx, 170, 6, 0, Math.PI * 2); x.fill();
      if (couple) { x.beginPath(); x.moveTo(cx + 12, 212); x.lineTo(cx + 30, 212); x.lineTo(cx + 25, 180); x.lineTo(cx + 17, 180); x.fill(); x.beginPath(); x.arc(cx + 21, 174, 6, 0, Math.PI * 2); x.fill(); }
    }
  });
  fresco.side = THREE.BackSide; fresco.emissive = new THREE.Color(0xffffff); fresco.emissiveMap = fresco.map; fresco.emissiveIntensity = 0.3;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.6, 24, 10, Math.PI, Math.PI, 0, Math.PI / 2), fresco); dome.scale.y = 0.95; g.add(dome);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(0.6, 24), col(0x8a7350, { rough: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.005; g.add(floor);
  // Входът: каменна рамка в склона и къс коридор с ниски стени.
  const stone = col(0xb9ae98, { rough: 0.95 });
  const portal = new THREE.Group(); portal.position.set(0, 0, R * 0.93); g.add(portal);
  at(portal, box(0.08, 0.42, 0.14, stone), -0.17, 0.21, 0); at(portal, box(0.08, 0.42, 0.14, stone), 0.17, 0.21, 0);
  at(portal, box(0.46, 0.08, 0.16, stone), 0, 0.46, 0);
  for (const s of [-1, 1]) at(g, box(0.07, 0.3, 0.5, stone), s * 0.2, 0.15, R * 0.93 + 0.32);
  const door = new THREE.Group(); door.position.set(-0.13, 0, 0.03); portal.add(door);
  at(door, box(0.26, 0.4, 0.04, col(0x5e4a36, { rough: 0.9 })), 0.13, 0.2, 0);
  g.userData.act = (p) => {
    door.rotation.y = -1.4 * ease(seg(p, 0.02, 0.2) * (1 - seg(p, 0.85, 0.98)));
    const o = 1 - 0.88 * bump(p, 0.12, 0.92) ** 0.5;
    front.opacity = o; front.depthWrite = o > 0.98;
    fresco.emissiveIntensity = 0.3 + 0.5 * bump(p, 0.25, 0.9);
  };
  return g;
}
// (агент 2) Проповед на открито (призивът в Клермон, 1095 г.): папата с бяла митра на дървен подиум,
// а пред него хора. При клик папата вдига ръка с кръст, а хората вдигат ръце един след друг.
export function sermon() {
  const g = new THREE.Group();
  const skin = col(0xe2bf98, { rough: 0.7 });
  // фигура: тяло (дреха), глава, две ръце на рамото, за да може дясната да се вдига
  const figure = (robe, h = 0.26, hatFn = null) => {
    const f = new THREE.Group();
    at(f, cyl(h * 0.17, h * 0.27, h * 0.78, col(robe, { rough: 0.85 }), 12), 0, h * 0.39, 0);
    at(f, sph(h * 0.13, skin, 12, 8), 0, h * 0.9, 0);
    const arms = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * h * 0.2, h * 0.7, 0); f.add(a); at(a, box(h * 0.08, h * 0.42, h * 0.08, col(robe, { rough: 0.85 })), 0, -h * 0.2, 0); return a; });
    if (hatFn) hatFn(f, h);
    f.userData.arm = arms[1];
    return f;
  };
  // дървен подиум с две стъпала
  at(g, box(0.36, 0.12, 0.26, WOOD()), 0, 0.06, -0.1);
  at(g, box(0.36, 0.06, 0.08, DARKWOOD()), 0, 0.03, 0.07);
  const pope = figure(0xf4f1e8, 0.34, (f, h) => {
    at(f, cyl(h * 0.2, h * 0.21, h * 0.16, col(0xb3221c, { rough: 0.8 }), 12), 0, h * 0.7, 0);   // червена пелерина на раменете
    const mitre = shapeMesh([[-0.045, 0], [0.045, 0], [0.05, 0.07], [0, 0.11], [-0.05, 0.07]], 0.05, col(0xf4f1e8, { rough: 0.6 }), 0.004);
    at(f, mitre, 0, h * 1.0, 0);
    at(f, box(0.012, 0.1, 0.008, GOLD()), 0, h * 1.0 + 0.05, 0.028);   // златна ивица на митрата
  });
  pope.position.set(0, 0.12, -0.12); g.add(pope);
  const cr = new THREE.Group(); cr.position.set(0, -0.15, 0.03); pope.userData.arm.add(cr);   // кръст в ръката
  at(cr, box(0.012, 0.12, 0.012, GOLD()), 0, -0.04, 0); at(cr, box(0.06, 0.012, 0.012, GOLD()), 0, -0.07, 0);
  // слушатели пред подиума, с гръб към нас и леко обърнати към папата
  const folk = [[-0.22, 0.2, 0x7a5a3a], [-0.08, 0.27, 0x5a6a7a], [0.08, 0.26, 0x8a4a3a], [0.22, 0.19, 0x6a6a4a]].map(([x, z, c], i) => {
    const f = figure(c, 0.22 + (i % 2) * 0.02); f.position.set(x, 0, z); f.rotation.y = Math.PI - x * 1.2; g.add(f); return f;
  });
  g.userData.act = (p) => {
    pope.userData.arm.rotation.x = 0; pope.userData.arm.rotation.z = 2.6 * ease(seg(p, 0.05, 0.3)) * (1 - ease(seg(p, 0.8, 0.97)));
    folk.forEach((f, i) => { f.userData.arm.rotation.z = 2.5 * bump(p, 0.25 + i * 0.08, 0.75 + i * 0.05); });
  };
  return g;
}
// (агент 1) Истински букви за сцените. Очертанията на глаголицата и финикийските букви са от шрифтовете
// Noto Sans Glagolitic и Noto Sans Phoenician (SIL Open Font License); мярка 1000, основната линия е y = 0.
const A1_GLYPHS = {
  glagolitic: [   // Ⰰ Ⰱ Ⰲ Ⰳ (аз, буки, веди, глаголи)
    [817, 'M78 0V283Q78 342 98 361.5Q118 381 176 381H364V714H454V381H642Q681 381 702 373Q723 365 731 343.5Q739 322 739 283V0H649V253Q649 282 639.5 292Q630 302 601 302H454V0H364V302H217Q188 302 178 292Q168 282 168 253V0Z'],
    [847, 'M195 0Q156 0 135 8.5Q114 17 106 38Q98 59 98 98V714H188V381L383 399V714H473V408L638 423Q651 425 660 430Q669 435 669 456V714H759V445Q759 404 752 384.5Q745 365 724 358.5Q703 352 662 348L188 304V128Q188 95 197.5 87Q207 79 236 79H735V0Z'],
    [1063, 'M195 0Q156 0 135 8.5Q114 17 106 38Q98 59 98 98V616Q98 655 106 676Q114 697 135 705.5Q156 714 195 714H365Q424 714 443.5 694.5Q463 675 463 616V79H600V616Q600 655 608 676Q616 697 637 705.5Q658 714 697 714H867Q926 714 945.5 694.5Q965 675 965 616V98Q965 40 945.5 20Q926 0 867 0ZM236 79H373V586Q373 615 363 625Q353 635 324 635H236Q207 635 197.5 625Q188 615 188 586V128Q188 99 197.5 89Q207 79 236 79ZM689 79H826Q855 79 865 89Q875 99 875 128V586Q875 615 865 625Q855 635 826 635H738Q709 635 699 625Q689 615 689 586Z'],
    [958, 'M180 0 289 292Q225 312 177.5 353Q130 394 104 451Q78 508 78 575V636Q78 685 96.5 699.5Q115 714 146 714H532L399 355H488Q494 389 515.5 401Q537 413 583 413H782Q821 413 842 405Q863 397 871 376Q879 355 879 315V0H583Q544 0 523 8.5Q502 17 494 38Q486 59 486 98V276H392Q386 276 380.5 276Q375 276 370 277L267 0ZM316 365 417 635H204Q180 635 174 622.5Q168 610 168 563Q168 524 183 483.5Q198 443 231 411.5Q264 380 316 365ZM625 79H790V285Q790 314 780 324Q770 334 741 334H625Q595 334 585.5 324Q576 314 576 285V128Q576 99 585.5 89Q595 79 625 79Z'],
  ],
  phoenician: [   // бет, гимел, далет, мем — финикийците пишат отдясно наляво
    [623, 'M190 -11 153 62Q194 76 236 98Q278 120 318 143Q341 157 367 176.5Q393 196 411.5 220.5Q430 245 430 272Q430 291 426.5 315Q423 339 417 369Q308 361 219.5 359Q131 357 83 357Q54 357 46.5 373Q39 389 39 402Q39 419 49 436Q59 453 74 469Q127 525 177.5 579Q228 633 279 678Q298 695 314 707Q330 719 357 719Q386 719 398.5 706.5Q411 694 418 677Q427 654 439.5 616.5Q452 579 465 534Q478 489 490.5 443.5Q503 398 512 359Q516 343 520.5 316.5Q525 290 525 265Q525 235 509 207.5Q493 180 468.5 155.5Q444 131 417.5 111.5Q391 92 369 78Q329 53 285.5 31.5Q242 10 190 -11ZM154 436H178Q226 436 284.5 438.5Q343 441 398 445Q385 491 371.5 536Q358 581 343 625Q307 599 270 564.5Q233 530 202.5 497Q172 464 152 440Z'],
    [579, 'M387 0Q385 98 376.5 187Q368 276 355 356Q348 402 339.5 449Q331 496 322 537.5Q313 579 302 608Q244 565 188 516.5Q132 468 73 399L15 458Q76 532 141.5 591.5Q207 651 284 703Q295 711 307 715.5Q319 720 333 720Q353 720 362.5 710Q372 700 377 687Q401 628 418 546.5Q435 465 448 383Q462 299 471 210.5Q480 122 481 21Z'],
    [656, 'M523 107Q510 151 492 204Q474 257 452 312Q421 304 375 296.5Q329 289 278 284.5Q227 280 180 280Q122 280 85.5 289.5Q49 299 49 323Q49 356 63.5 398.5Q78 441 101 485Q124 529 149.5 569Q175 609 196.5 638.5Q218 668 229 679Q249 699 263.5 709Q278 719 303 719Q322 719 336.5 705.5Q351 692 363 676Q384 648 411 599.5Q438 551 466.5 490.5Q495 430 522 365.5Q549 301 571 240.5Q593 180 607 132ZM203 359Q247 359 306 366.5Q365 374 421 384Q389 458 355 522.5Q321 587 292 625Q257 581 227 530.5Q197 480 176.5 436.5Q156 393 151 368L153 363Q163 361 175.5 360Q188 359 203 359Z'],
    [762, 'M275 -55 220 7Q273 54 325 113.5Q377 173 424.5 238.5Q472 304 510 368.5Q548 433 572.5 490.5Q597 548 603 592L540 532Q515 508 487.5 487Q460 466 425 466Q405 466 392.5 474.5Q380 483 360 507L311 567L232 483Q207 455 178 455Q163 455 148 465Q133 475 122 498L29 683L106 727L192 557L275 655Q289 672 298.5 676.5Q308 681 318 681Q331 681 340.5 672.5Q350 664 359 653L435 557L571 682Q588 699 600.5 703.5Q613 708 631 708Q642 708 657 702Q672 696 683 680Q694 664 694 634Q694 567 667.5 491Q641 415 597 337.5Q553 260 498 187Q443 114 385.5 52Q328 -10 275 -55Z'],
  ],
};
// Рисува буквата i от набора в canvas: x, y — долу вляво, size — височина на главна буква в пиксели.
function a1Glyph(ctx, set, i, x, y, size) {
  const [, d] = A1_GLYPHS[set][i], k = size / 714;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, -k); ctx.fill(new Path2D(d)); ctx.restore();
  return A1_GLYPHS[set][i][0] * k;
}

// (агент 1) Свитък с азбука, разгънат на поставка: глаголица (Ⰰ Ⰱ Ⰲ Ⰳ) или кирилица (А Б В Г).
// Подписите под буквите са еднакви (аз, буки, веди, глаголи), за да се сравнят двете азбуки.
// При клик свитъкът се разгъва докрай и буквите се показват една след друга.
export function alphabetScroll(kind = 'cyrillic') {
  const g = new THREE.Group();
  const W = 0.86, H = 0.4, names = ['аз', 'буки', 'веди', 'глаголи'];
  const draw = (n) => (x, w, h) => {
    x.fillStyle = '#efe0bb'; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(120,90,40,0.18)'; for (let i = 0; i < 40; i++) x.fillRect((i * 97) % w, (i * 53) % h, 3, 3);
    const cw = w / 4;
    for (let i = 0; i < 4; i++) {
      x.fillStyle = i < n ? '#5a1f14' : 'rgba(90,31,20,0.25)';
      if (kind === 'glagolitic') { const gw = A1_GLYPHS.glagolitic[i][0] * 120 / 714; a1Glyph(x, 'glagolitic', i, cw * i + (cw - gw) / 2, 150, 120); }
      else { x.font = 'bold 150px Georgia, "Times New Roman", serif'; x.textAlign = 'center'; x.fillText('АБВГ'[i], cw * i + cw / 2, 152); }
      x.fillStyle = '#6b5a3a'; x.font = 'italic 26px Georgia, serif'; x.textAlign = 'center'; x.fillText(names[i], cw * i + cw / 2, 205);
    }
  };
  const m = paint(512, 232, draw(4), { side: THREE.DoubleSide });
  const holder = new THREE.Group(); holder.position.set(0, 0.07, 0); holder.rotation.x = -0.3; g.add(holder);
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(W, H), m); sheet.position.y = H / 2 + 0.03; holder.add(sheet);
  const rollM = col(0xe2cf9f, { rough: 0.9 }), knob = DARKWOOD();
  const rollers = [-1, 1].map((s) => {
    const r = new THREE.Group(); holder.add(r);
    at(r, cyl(0.035, 0.035, H + 0.02, rollM), 0, H / 2 + 0.03, 0);
    for (const y of [0.01, H + 0.05]) at(r, cyl(0.02, 0.02, 0.05, knob, 8), 0, y, 0);
    return { r, s };
  });
  at(g, box(W + 0.16, 0.05, 0.3, DARKWOOD()), 0, 0.025, 0.02);
  const open = (o) => {   // o от 0,4 до 1: каква част от листа се вижда
    sheet.scale.x = o; m.map.repeat.x = o; m.map.offset.x = (1 - o) / 2;
    for (const { r, s } of rollers) r.position.x = s * (W * o / 2 + 0.03);
  };
  open(0.55);
  g.userData.act = (p) => {
    open(0.55 + 0.45 * ease(seg(p, 0, 0.25)) * (1 - ease(seg(p, 0.85, 1))));
    m.userData.redraw(draw(p < 0.85 ? Math.min(4, Math.floor(seg(p, 0.2, 0.7) * 4) + 1) : 4));
  };
  return g;
}

// (агент 1) Древни писмена на поставка:
//   cuneiform  — малка глинена плочка с клинове; при клик тръстикова пръчица натиска нови клинове;
//   rosetta    — тъмен камък с отчупен ъгъл и три пояса знаци (йероглифи, демотическо писмо, гръцки); поясите светват един след друг;
//   phoenician — каменна плоча с финикийски букви; при клик под всяка буква се появява звукът ѝ (Б, Г, Д, М).
export function writingTablet(kind = 'cuneiform') {
  const g = new THREE.Group();
  at(g, box(kind === 'cuneiform' ? 0.42 : 0.62, 0.05, 0.28, DARKWOOD()), 0, 0.025, 0);
  const lean = new THREE.Group(); lean.position.set(0, 0.05, -0.03); lean.rotation.x = -0.2; g.add(lean);
  if (kind === 'cuneiform') {
    const Wt = 0.3, Ht = 0.4;
    const wedges = [];
    for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) if ((r * 7 + c * 3) % 5 !== 0) wedges.push([22 + c * 32 + (r % 2) * 6, 40 + r * 54, (r + c) % 3]);
    const draw = (n) => (x, w, h) => {
      x.fillStyle = '#b5814f'; x.fillRect(0, 0, w, h);
      x.fillStyle = 'rgba(90,55,25,0.15)'; for (let i = 0; i < 60; i++) x.fillRect((i * 71) % w, (i * 37) % h, 4, 4);
      x.strokeStyle = 'rgba(80,45,20,0.35)'; x.lineWidth = 2; for (let r = 1; r < 6; r++) { x.beginPath(); x.moveTo(8, r * 54 + 8); x.lineTo(w - 8, r * 54 + 8); x.stroke(); }
      wedges.slice(0, n).forEach(([cx, cy, t]) => {
        x.fillStyle = '#5e3a1c'; x.beginPath();
        if (t === 1) { x.moveTo(cx, cy - 12); x.lineTo(cx + 14, cy - 18); x.lineTo(cx + 14, cy - 6); }   // клин наляво
        else { x.moveTo(cx - 8, cy - 22); x.lineTo(cx + 8, cy - 22); x.lineTo(cx, cy - 8); }               // клин надолу
        x.fill(); x.fillRect(t === 1 ? cx + 12 : cx - 1.5, t === 1 ? cy - 13.5 : cy - 10, t === 1 ? 14 : 3, t === 1 ? 3 : 12);
      });
    };
    const m = paint(256, 340, draw(wedges.length));
    const clay = col(0xa87447, { rough: 1 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(Wt, Ht, 0.06), [clay, clay, clay, clay, m, clay]);
    body.position.y = Ht / 2; lean.add(body);
    for (const sy of [0, Ht]) { at(lean, cyl(0.03, 0.03, Wt, clay, 10), 0, sy, 0, 0, 0, Math.PI / 2); }   // заоблени ръбове
    const stylus = new THREE.Group(); lean.add(stylus); stylus.visible = false;
    at(stylus, cyl(0.008, 0.01, 0.3, col(0xc9b27a, { rough: 0.8 }), 6), 0, 0.15, 0);
    const n0 = wedges.length - 7;
    g.userData.act = (p) => {
      const k = seg(p, 0.1, 0.85), n = p < 0.95 ? n0 + Math.floor(k * 7) : wedges.length;
      m.userData.redraw(draw(n));
      stylus.visible = p > 0.05 && p < 0.95;
      const [cx, cy] = wedges[Math.min(wedges.length - 1, n)];
      stylus.position.set(-Wt / 2 + (cx / 256) * Wt, Ht - (cy / 340) * Ht, 0.035 + 0.03 * Math.abs(Math.sin(k * 7 * Math.PI)));
      stylus.rotation.set(0.5, 0, -0.5);
    };
    return g;
  }
  if (kind === 'rosetta') {
    const Wr = 0.46, Hr = 0.62;
    const bands = [[0.05, 0.36], [0.38, 0.66], [0.68, 0.96]];
    const draw = (hi) => (x, w, h) => {
      x.fillStyle = '#34383b'; x.fillRect(0, 0, w, h);
      bands.forEach(([a, b], i) => {
        if (i === hi) { x.fillStyle = 'rgba(255,220,140,0.22)'; x.fillRect(6, a * h, w - 12, (b - a) * h); }
        x.fillStyle = i === hi ? '#fff3cf' : '#b9bcbe'; x.strokeStyle = x.fillStyle; x.lineWidth = 2.5;
        const rows = Math.floor((b - a) * h / 22);
        for (let r = 0; r < rows; r++) {
          const y = a * h + 18 + r * 22;
          if (i === 0) {   // йероглифи: птица, око, вълна, човече, кошница
            for (let c = 0; c < 9; c++) {
              const cx = 18 + c * 26 + (r % 2) * 6, t = (c + r * 2) % 5; x.beginPath();
              if (t === 0) { x.ellipse(cx, y - 4, 7, 4, 0, 0, Math.PI * 2); x.moveTo(cx + 6, y - 7); x.lineTo(cx + 11, y - 9); x.stroke(); }
              else if (t === 1) { x.ellipse(cx, y - 5, 8, 4, 0, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.arc(cx, y - 5, 2, 0, Math.PI * 2); x.fill(); }
              else if (t === 2) { x.moveTo(cx - 9, y - 4); for (let j = 0; j < 4; j++) x.lineTo(cx - 6 + j * 5, y - (j % 2 ? 8 : 2)); x.stroke(); }
              else if (t === 3) { x.arc(cx, y - 11, 3, 0, Math.PI * 2); x.moveTo(cx, y - 8); x.lineTo(cx, y); x.moveTo(cx - 5, y - 5); x.lineTo(cx + 5, y - 5); x.stroke(); }
              else { x.arc(cx, y - 4, 7, 0, Math.PI); x.stroke(); }
            }
          } else if (i === 1) {   // демотическо писмо: къси криви черти
            x.beginPath();
            for (let c = 0; c < 22; c++) { const cx = 12 + c * 11; x.moveTo(cx, y - 2); x.quadraticCurveTo(cx + 4, y - 12 + ((c * 7 + r) % 5), cx + 7, y - 3); }
            x.stroke();
          } else {   // гръцки букви
            x.font = 'bold 17px serif'; x.textAlign = 'left';
            const L = 'ΒΑΣΙΛΕΥΟΝΤΟΣΤΟΥΝΕΟΥΚΑΙΠΑΡΑΛΑΒΟΝΤΟΣ';
            x.fillText(L.slice((r * 5) % 12, (r * 5) % 12 + 22), 10, y);
          }
        }
      });
    };
    const m = paint(256, 360, draw(-1));
    const stone = col(0x2f3336, { rough: 0.7 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(Wr, Hr, 0.12), [stone, stone, stone, stone, m, stone]);
    body.position.y = Hr / 2; lean.add(body);
    // Горният ръб е неравен: камъкът е отчупен (затова и йероглифите са непълни).
    lean.add(shapeMesh([[-Wr / 2, Hr - 0.002], [-Wr / 2 + 0.07, Hr + 0.025], [-0.02, Hr + 0.04], [0.08, Hr + 0.08], [Wr / 2, Hr + 0.11], [Wr / 2, Hr - 0.002]], 0.12, stone, 0.004));
    g.userData.act = (p) => m.userData.redraw(draw(p > 0.05 && p < 0.95 ? Math.min(2, Math.floor(seg(p, 0.05, 0.95) * 3)) : -1));
    return g;
  }
  // финикийска плоча
  const Wp = 0.56, Hp = 0.34, sounds = ['Б', 'Г', 'Д', 'М'];
  const draw = (n) => (x, w, h) => {
    x.fillStyle = '#d9c9a0'; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(110,90,60,0.2)'; for (let i = 0; i < 50; i++) x.fillRect((i * 89) % w, (i * 43) % h, 3, 3);
    const cw = w / 4;
    for (let i = 0; i < 4; i++) {
      const cx = w - cw * i - cw / 2;   // отдясно наляво
      x.fillStyle = '#4a3a26';
      const gw = A1_GLYPHS.phoenician[i][0] * 90 / 714;
      a1Glyph(x, 'phoenician', i, cx - gw / 2, 110, 90);
      if (i < n) { x.fillStyle = '#9c3b26'; x.font = 'bold 44px Arial, sans-serif'; x.textAlign = 'center'; x.fillText(sounds[i], cx, 170); }
    }
  };
  const m = paint(512, 192, draw(0));
  const lime = col(0xcfbf96, { rough: 1 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(Wp, Hp, 0.06), [lime, lime, lime, lime, m, lime]);
  body.position.y = Hp / 2; lean.add(body);
  g.userData.act = (p) => m.userData.redraw(draw(p < 0.92 ? Math.min(4, Math.floor(seg(p, 0.05, 0.75) * 4) + (p > 0.05 ? 1 : 0)) : 0));
  return g;
}
// (агент 2) Народен певец на ниска поставка: бяла риза, черен елек, червен пояс и калпак.
// При клик той вдига ръка и от него излитат знаци за песен (♪), които избледняват.
export function folkSinger() {
  const g = new THREE.Group();
  at(g, cyl(0.16, 0.17, 0.03, DARKWOOD(), 20), 0, 0.015, 0);
  const f = new THREE.Group(); f.position.y = 0.03; g.add(f);
  const shirt = col(0xf4f1e8, { rough: 0.85 }), black = col(0x1e1e22, { rough: 0.8 }), skin = col(0xe2bf98, { rough: 0.7 });
  for (const s of [-1, 1]) { at(f, cyl(0.028, 0.025, 0.2, shirt, 8), s * 0.04, 0.1, 0); at(f, box(0.05, 0.03, 0.08, black), s * 0.04, 0.015, 0.015); }   // крака и цървули
  at(f, cyl(0.075, 0.07, 0.2, shirt, 12), 0, 0.3, 0);               // риза
  at(f, cyl(0.078, 0.078, 0.04, col(0xb3221c, { rough: 0.8 }), 12), 0, 0.215, 0);   // червен пояс
  const vest = cyl(0.08, 0.08, 0.16, black, 12, ); at(f, vest, 0, 0.32, -0.004); vest.scale.z = 0.9;
  at(f, box(0.05, 0.16, 0.01, shirt), 0, 0.32, 0.075);                // ризата се вижда отпред
  at(f, sph(0.055, skin, 12, 8), 0, 0.46, 0);                          // глава
  at(f, sph(0.02, col(0x4a3020), 8, 6), 0, 0.43, 0.045).scale.set(1.6, 0.6, 0.6);   // мустак
  at(f, cyl(0.05, 0.058, 0.07, col(0x2a2420, { rough: 1 }), 12), 0, 0.525, 0);   // калпак
  const arms = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * 0.085, 0.39, 0); f.add(a); at(a, box(0.035, 0.17, 0.035, shirt), 0, -0.08, 0); at(a, sph(0.02, skin, 8, 6), 0, -0.17, 0); return a; });
  arms[0].rotation.z = -0.15; arms[1].rotation.z = 0.15;
  const noteMat = (ch) => paint(64, 64, (x, w, h) => { x.fillStyle = '#7a1e1e'; x.font = 'bold 54px serif'; x.textAlign = 'center'; x.fillText(ch, w / 2, 52); }, { transparent: true, side: THREE.DoubleSide });
  const notes = ['♪', '♫', '♪'].map((ch, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.16), noteMat(ch)); m.material.depthWrite = false; m.visible = false; m.position.set(0.05, 0.5, 0.06); f.add(m); return m; });
  g.userData.act = (p) => {
    arms[1].rotation.z = 0.15 + 2.2 * ease(seg(p, 0.05, 0.25)) * (1 - ease(seg(p, 0.8, 0.97)));
    notes.forEach((n, i) => { const q = seg(p, 0.15 + i * 0.18, 0.55 + i * 0.18); n.visible = q > 0 && q < 1; n.position.set(0.06 + 0.12 * q + i * 0.02, 0.48 + 0.25 * q, 0.06); n.material.opacity = 1 - q; });
  };
  return g;
}
// (агент 2) Хайдушко леговище: скала с вход на пещера в гората, огън пред входа и два бора.
// При клик огънят се разгаря и пушекът се вдига.
export function haidutCamp() {
  const g = new THREE.Group();
  const rock = col(0x8f8a80, { rough: 1 }), dark = col(0x77726a, { rough: 1 });
  for (const [x, y, z, sx, sy, sz, m] of [[0, 0.45, -0.2, 1.2, 0.75, 0.7, rock], [-0.75, 0.3, -0.1, 0.6, 0.45, 0.55, dark], [0.75, 0.32, -0.15, 0.65, 0.5, 0.55, dark], [0.2, 0.95, -0.35, 0.7, 0.4, 0.5, dark]]) {
    const r = sph(1, m, 9, 7); r.scale.set(sx, sy, sz); at(g, r, x, y, z);
  }
  // тъмен вход на пещерата
  const mouth = shapeMesh([[-0.28, 0], [0.28, 0], [0.24, 0.3], [0.12, 0.45], [-0.1, 0.46], [-0.24, 0.32]], 0.02, col(0x1a1612, { rough: 1 }), 0);
  at(g, mouth, 0, 0.01, 0.46);
  // два бора
  for (const [x, z, s] of [[-1.15, 0.2, 1], [1.2, 0.0, 1.15]]) {
    at(g, cyl(0.04, 0.06, 0.4, DARKWOOD(), 6), x, 0.2 * s, z);
    for (let i = 0; i < 3; i++) at(g, new THREE.Mesh(G(`pine${i}`, () => new THREE.ConeGeometry(0.3 - i * 0.07, 0.42, 8)), col(0x2e5a2e, { rough: 0.9 })), x, (0.45 + i * 0.25) * s, z);
  }
  // огнище: камъни в кръг, дърва и пламък
  const fire = new THREE.Group(); fire.position.set(0.05, 0, 0.85); g.add(fire);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; at(fire, sph(0.05, dark, 6, 5), Math.cos(a) * 0.17, 0.03, Math.sin(a) * 0.17); }
  for (const a of [0.3, 1.9, -1.2]) at(fire, box(0.26, 0.035, 0.035, DARKWOOD()), 0, 0.04, 0, 0, a, 0.15);
  const fl = flame(fire, 0, 0.05, 0, 2.2); const light = lightAt(fire, 0, 0.3, 0.1, 0xffa040, 3);
  const smokeM = new THREE.MeshStandardMaterial({ color: 0xcfcac2, transparent: true, opacity: 0, roughness: 1, depthWrite: false });
  const puffs = [0, 1, 2].map(() => { const s = sph(0.07, smokeM.clone(), 8, 6); fire.add(s); return s; });
  let t = 0;
  const set = (on, p) => {
    t += 0.016;
    burn(fl, light, on, t); fl.scale.multiplyScalar(2.2);
    puffs.forEach((s, i) => { const q = (p * 2 + i / 3) % 1; s.position.set(Math.sin(q * 5 + i) * 0.05, 0.3 + q * 0.8, 0); s.scale.setScalar(0.6 + q * 1.4); s.material.opacity = 0.45 * (1 - q) * (on > 0.6 ? 1 : 0); });
  };
  set(0.6, 0);
  g.userData.act = (p) => set(0.6 + 0.6 * bump(p, 0.05, 0.95), p);
  return g;
}
// (агент 1) Линия на времето за 3. клас с трите събития от урока: 681, 864 и 1878 г. (отляво надясно, по века).
TIMELINES.bg3 = { ends: ['VI в.', 'XX в.'], marks: [[0.12, '681'], [0.24, '864'], [0.92, '1878']] };

// (агент 1) Скрижалите: две каменни плочи със заоблен връх, една до друга на поставка, с числата I–X.
// При клик редовете светват един след друг, сякаш се четат.
export function twoTablets() {
  const g = new THREE.Group();
  at(g, box(0.62, 0.05, 0.22, DARKWOOD()), 0, 0.025, 0);
  const nums = [['I', 'II', 'III', 'IV', 'V'], ['VI', 'VII', 'VIII', 'IX', 'X']];
  const mats = nums.map((col5) => {
    const draw = (n) => (x, w, h) => {
      x.fillStyle = '#c9c1ad'; x.fillRect(0, 0, w, h);
      x.fillStyle = 'rgba(90,80,60,0.18)'; for (let i = 0; i < 40; i++) x.fillRect((i * 67) % w, (i * 41) % h, 3, 3);
      x.font = 'bold 34px Georgia, serif'; x.textAlign = 'center';
      col5.forEach((t, i) => { x.fillStyle = i < n ? '#7a2a10' : '#4a4232'; x.fillText(t, w / 2, 70 + i * 42); });
    };
    const m = paint(128, 300, draw(0)); m.userData.draw = draw; return m;
  });
  const stone = col(0xb8b09b, { rough: 0.95 });
  mats.forEach((m, i) => {
    const s = (i ? 1 : -1);
    const W = 0.24, H = 0.42, R = W / 2;
    const shape = new THREE.Shape(); shape.moveTo(-R, 0); shape.lineTo(R, 0); shape.lineTo(R, H - R); shape.absarc(0, H - R, R, 0, Math.PI, false); shape.lineTo(-R, 0);
    const slab = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: false }), stone);
    const t = new THREE.Group(); t.position.set(s * 0.135, 0.05, -0.03); t.rotation.set(-0.12, -s * 0.08, 0); g.add(t);
    t.add(slab);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.03, H - 0.05), m); face.position.set(0, (H - 0.05) / 2 + 0.01, 0.052); t.add(face);
  });
  g.userData.act = (p) => {
    const n = p < 0.95 ? Math.floor(seg(p, 0.05, 0.85) * 10) + 1 : 0;
    mats.forEach((m, i) => m.userData.redraw(m.userData.draw(Math.max(0, Math.min(5, n - i * 5)))));
  };
  return g;
}

// (агент 1) Анубис: черен чакал с дълга муцуна и щръкнали уши, легнал върху черна кутия със златни ръбове
// (както е при гробниците на фараоните). При клик чакалът вдига глава, а очите и златото проблясват.
export function anubis() {
  const g = new THREE.Group();
  const black = col(0x1c1c1e, { rough: 0.45 }), gold = GOLD();
  const glow = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.3, emissive: 0xffc040, emissiveIntensity: 0 });
  // Кутията.
  const CW = 0.62, CH = 0.2, CD = 0.24;
  at(g, box(CW, CH, CD, black), 0, CH / 2, 0);
  for (const y of [0.012, CH - 0.012]) at(g, box(CW + 0.01, 0.02, CD + 0.01, gold), 0, y, 0);
  for (let i = 0; i < 4; i++) at(g, box(0.05, CH - 0.06, 0.005, glow), -0.21 + i * 0.14, CH / 2, CD / 2 + 0.004);
  // Чакалът: тяло, задни бедра, предни лапи напред, шия и глава с муцуна и уши.
  const j = new THREE.Group(); j.position.y = CH; g.add(j);
  const body = sph(0.1, black, 14, 10); body.scale.set(1.9, 0.75, 0.8); at(j, body, -0.06, 0.07, 0);
  const hip = sph(0.075, black, 12, 8); hip.scale.set(1.2, 1, 1); at(j, hip, -0.2, 0.07, 0);
  for (const z of [-0.045, 0.045]) at(j, box(0.17, 0.035, 0.04, black), 0.16, 0.02, z);
  const tail = box(0.14, 0.03, 0.03, black); at(j, tail, -0.3, 0.02, 0.05, 0, 0.3, 0);
  const neck = new THREE.Group(); neck.position.set(0.08, 0.1, 0); j.add(neck);
  at(neck, box(0.06, 0.16, 0.07, black), 0.02, 0.07, 0, 0, 0, -0.25);
  const head = new THREE.Group(); head.position.set(0.05, 0.17, 0); neck.add(head);
  const skull = sph(0.05, black, 12, 8); skull.scale.set(1.1, 0.9, 0.85); head.add(skull);
  const snout = new THREE.Mesh(G('anubisSnout', () => new THREE.ConeGeometry(0.03, 0.12, 8)), black); at(head, snout, 0.09, -0.01, 0, 0, 0, -Math.PI / 2);
  for (const z of [-0.025, 0.025]) { const ear = new THREE.Mesh(G('anubisEar', () => new THREE.ConeGeometry(0.018, 0.09, 4)), black); at(head, ear, -0.01, 0.075, z, 0, 0, 0.12); }
  for (const z of [-0.032, 0.032]) at(head, sph(0.008, glow, 6, 4), 0.035, 0.012, z);
  const collar = tor(0.04, 0.008, gold, Math.PI * 2, 6, 16); at(neck, collar, 0.03, 0.1, 0, Math.PI / 2, 0, 0.25);
  g.userData.act = (p) => {
    const k = bump(p, 0.05, 0.95);
    neck.rotation.z = 0.25 * k; head.rotation.y = -0.5 * k;
    glow.emissiveIntensity = 0.8 * k;
  };
  return g;
}
// (агент 2) Писмо-протест с много подписи на стойка (писмото на 43-мата депутати, 19 март 1943 г.).
// При клик подписите светват един след друг.
export function petition() {
  const g = new THREE.Group();
  const N = 43;
  const draw = (k) => (x, w, h) => {
    x.fillStyle = '#f4f0e4'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#222'; x.textAlign = 'center';
    x.font = 'bold 26px Georgia, serif'; x.fillText('ПИСМО', w / 2, 40);
    x.font = '17px Georgia, serif'; x.fillText('19 март 1943 г.', w / 2, 64);
    x.fillStyle = '#6a6a6a'; for (let i = 0; i < 6; i++) x.fillRect(24, 82 + i * 12, w - 48 - (i * 23) % 40, 4);
    const lit = Math.floor(k * (N + 1));
    x.lineWidth = 2; x.lineCap = 'round';
    for (let i = 0; i < N; i++) {   // подписи в 4 колони
      const cx = 22 + (i % 4) * 56, cy = 172 + Math.floor(i / 4) * 13;
      if (i < lit) { x.fillStyle = 'rgba(255,210,90,0.8)'; x.fillRect(cx - 3, cy - 8, 50, 12); }
      x.strokeStyle = i < lit ? '#7a1e1e' : '#1a2a6a';
      x.beginPath(); x.moveTo(cx, cy); for (let j = 1; j <= 6; j++) x.lineTo(cx + j * 7, cy - ((i * 3 + j) % 3) * 3); x.stroke();
    }
  };
  const m = paint(256, 320, draw(0));
  for (const s of [-1, 1]) at(g, box(0.025, 0.56, 0.025, WOOD()), s * 0.16, 0.28, -0.06, -0.12);
  at(g, box(0.38, 0.47, 0.02, DARKWOOD()), 0, 0.33, -0.035, -0.12);
  at(g, new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.44), m), 0, 0.33, -0.024, -0.12);
  at(g, box(0.4, 0.03, 0.05, WOOD()), 0, 0.1, -0.005, -0.12);
  g.userData.act = (p) => m.userData.redraw(draw(p < 0.95 ? ease(seg(p, 0.05, 0.85)) * 1.0001 : 0));
  return g;
}

// (агент 1) Тракийски златен ритон: извит златен рог, който завършва отпред с глава на елен (като в Панагюрското съкровище).
// Стои на поставка. При клик ритонът се накланя, сякаш от него се налива вино, и проблясва.
export function rhyton() {
  const g = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.85, roughness: 0.28, emissive: 0xffd070, emissiveIntensity: 0 });
  at(g, box(0.5, 0.05, 0.26, DARKWOOD()), 0, 0.025, 0);
  const holder = new THREE.Group(); holder.position.set(0, 0.05, 0); g.add(holder);
  at(holder, box(0.03, 0.18, 0.03, DARKWOOD()), -0.1, 0.09, 0);
  const horn = new THREE.Group(); horn.position.set(0.02, 0.12, 0); holder.add(horn);
  // Рогът: крива от широкия отвор горе вляво до тясната част долу вдясно.
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.12, 0.32, 0), new THREE.Vector3(-0.1, 0.18, 0), new THREE.Vector3(-0.02, 0.07, 0), new THREE.Vector3(0.1, 0.03, 0)]);
  const N = 24, pts = curve.getPoints(N);
  for (let i = 0; i < N; i++) {
    const a = pts[i], b = pts[i + 1], r = 0.075 - 0.045 * (i / N);
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.97, r, a.distanceTo(b) * 1.15, 16, 1, i === 0), gold);
    seg.position.copy(a).add(b).multiplyScalar(0.5); seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), a.clone().sub(b).normalize()); horn.add(seg);
  }
  at(horn, tor(0.075, 0.01, gold, Math.PI * 2, 6, 24), -0.12, 0.325, 0, Math.PI / 2, 0, 0.1);   // устието
  for (let i = 0; i < 3; i++) at(horn, tor(0.068 - i * 0.008, 0.006, gold, Math.PI * 2, 6, 20), -0.115 + i * 0.008, 0.27 - i * 0.04, 0, Math.PI / 2, 0, 0.2 + i * 0.2);   // пояси с украса
  // Главата на елена с рога.
  const head = new THREE.Group(); head.position.set(0.12, 0.04, 0); horn.add(head);
  const skull = sph(0.045, gold, 12, 8); skull.scale.set(1.5, 0.9, 0.9); head.add(skull);
  at(head, sph(0.025, gold, 10, 6), 0.07, -0.01, 0);
  for (const z of [-0.02, 0.02]) {
    at(head, cyl(0.006, 0.008, 0.1, gold, 5), -0.01, 0.07, z, 0, 0, -0.3);
    at(head, cyl(0.005, 0.006, 0.05, gold, 5), 0.01, 0.1, z, 0, 0, 0.6);
    at(head, cyl(0.004, 0.005, 0.04, gold, 5), -0.04, 0.11, z, 0, 0, -0.9);
  }
  g.userData.act = (p) => { const k = bump(p, 0.05, 0.95); horn.rotation.z = -0.5 * k; gold.emissiveIntensity = 0.35 * k; };
  return g;
}
// (агент 2) „Св. София“ в Константинопол (537 г.): квадратна сграда, огромен плосък купол на барабан с прозорци,
// два полукупола отпред и отзад, тежки подпори. Без минаретата – те са добавени след 1453 г.
// При клик камерата отива до храма, а прозорците под купола светват, сякаш куполът „виси“ на светлина.
export function hagiaSophia() {
  const g = new THREE.Group();
  const wall = col(0xd9b08c, { rough: 0.9 }), roof = col(0x8e9aa4, { rough: 0.6 }), dark = col(0x3a2c22);
  at(g, box(1.9, 0.6, 2.3, wall), 0, 0.3, 0);                              // основна сграда
  at(g, box(2.4, 0.38, 1.9, wall), 0, 0.19, 0);                               // ниски странични кораби
  for (const [x, z] of [[-0.75, -0.75], [0.75, -0.75], [-0.75, 0.75], [0.75, 0.75]]) at(g, box(0.4, 0.85, 0.4, wall), x, 0.425, z);   // подпори
  at(g, cyl(0.62, 0.64, 0.16, wall, 28), 0, 0.68, 0);                       // барабан
  const glow = new THREE.MeshStandardMaterial({ color: 0x3a2c22, emissive: 0xffe2a0, emissiveIntensity: 0, roughness: 0.6 });
  for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; const w = box(0.07, 0.09, 0.02, glow); at(g, w, Math.sin(a) * 0.635, 0.69, Math.cos(a) * 0.635, 0, a, 0); }
  const dome = new THREE.Mesh(G('hsDome', () => new THREE.SphereGeometry(0.64, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2)), roof); dome.scale.y = 0.5; at(g, dome, 0, 0.76, 0);
  at(g, cyl(0.02, 0.03, 0.12, col(0xd4af37, { metal: 0.8, rough: 0.3 }), 8), 0, 1.14, 0);   // връх на купола
  for (const s of [-1, 1]) {   // полукуполи отпред и отзад
    const half = new THREE.Mesh(G('hsHalf', () => new THREE.SphereGeometry(0.5, 20, 8, 0, Math.PI, 0, Math.PI / 2)), roof);
    half.scale.y = 0.5; g.add(half); half.position.set(0, 0.6, s * 0.6); half.rotation.y = s > 0 ? 0 : Math.PI;
  }
  // Храмът е обърнат с дългата страна към зрителя: така се виждат куполът и двата полукупола един до друг.
  for (const s of [-1, 0, 1]) at(g, box(0.02, s ? 0.24 : 0.3, s ? 0.16 : 0.24, dark), -1.21, s ? 0.12 : 0.15, s * 0.5);   // врати
  g.rotation.y = Math.PI / 2;
  g.userData.act = (p, ctx) => { ctx?.look?.(p); glow.emissiveIntensity = 0.9 * bump(p, 0.2, 0.8); };
  return g;
}
// (агент 2) „За буквите“: отворена книга на аналой; вляво заглавие „О писменехъ“, вдясно големи букви.
// При клик буквите светват една след друга.
export function letterBook() {
  const g = new THREE.Group();
  const L = ['А', 'Б', 'В', 'Г', 'Д', 'Е'];
  const draw = (k) => (x, w, h) => {
    x.fillStyle = '#efe3c2'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#c9b88e'; x.fillRect(w / 2 - 2, 0, 4, h);
    x.fillStyle = '#8e1b24'; x.textAlign = 'center'; x.font = 'bold 22px Georgia, serif';
    x.fillText('О ПИСМЕ-', w / 4, 52); x.fillText('НЕХЪ', w / 4, 80);
    x.fillStyle = '#6a5a48'; for (let i = 0; i < 6; i++) x.fillRect(22, 104 + i * 14, w / 2 - 44 - (i * 13) % 20, 4);
    const lit = Math.floor(k * (L.length + 1));
    x.font = 'bold 46px Georgia, serif';
    L.forEach((c, i) => { const cx = w * 0.62 + (i % 2) * w * 0.22, cy = 62 + Math.floor(i / 2) * 64;
      if (i < lit) { x.fillStyle = 'rgba(255,210,90,0.8)'; x.fillRect(cx - 26, cy - 42, 52, 54); }
      x.fillStyle = i < lit ? '#8e1b24' : '#2a2218'; x.fillText(c, cx, cy); });
  };
  const m = paint(256, 220, draw(0));
  at(g, cyl(0.025, 0.035, 0.34, DARKWOOD(), 8), 0, 0.17, -0.02);              // стойка на аналоя
  at(g, box(0.26, 0.02, 0.18, DARKWOOD()), 0, 0.01, -0.02);
  const top = new THREE.Group(); top.position.set(0, 0.38, 0); top.rotation.x = 0.8; g.add(top);   // наклонена към зрителя
  at(top, box(0.48, 0.02, 0.34, col(0x5a2a1a, { rough: 0.7 })), 0, 0, 0);    // корица
  const pages = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.32), m); pages.rotation.x = -Math.PI / 2; pages.position.y = 0.012; top.add(pages);
  g.userData.act = (p) => m.userData.redraw(draw(p < 0.95 ? ease(seg(p, 0.05, 0.85)) * 1.0001 : 0));
  return g;
}
// (агент 1) Писмо от фронта: плик с марка и печат, изправен на дървена стойка. При клик листът излиза от плика
// и се вижда почеркът: „Мили мои, жив и здрав съм…“.
export function frontLetter() {
  const g = new THREE.Group();
  const paper = col(0xeadfc4, { rough: 0.9 });
  at(g, box(0.5, 0.04, 0.2, DARKWOOD()), 0, 0.02, 0);                                   // стойка
  at(g, box(0.5, 0.06, 0.03, DARKWOOD()), 0, 0.07, 0.07);
  const env = new THREE.Group(); env.position.set(0, 0.04, 0); env.rotation.x = -0.25; g.add(env);
  const front = paint(256, 160, (x, w, h) => {
    x.fillStyle = '#e3d3ad'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#b9a57a'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(w / 2, h * 0.55); x.lineTo(w, 0); x.stroke();
    x.fillStyle = '#b8323a'; x.fillRect(w - 52, 12, 38, 44);                              // марка
    x.fillStyle = '#f4e6c8'; x.fillRect(w - 47, 17, 28, 34);
    x.fillStyle = '#b8323a'; x.font = 'bold 16px Georgia, serif'; x.textAlign = 'center'; x.fillText('10', w - 33, 40);
    x.strokeStyle = 'rgba(40,40,70,0.75)'; x.lineWidth = 3; x.beginPath(); x.arc(w - 62, 50, 22, 0, Math.PI * 2); x.stroke();   // печат
    x.fillStyle = '#2b2f55'; x.font = 'italic 20px Georgia, serif'; x.textAlign = 'left';
    x.fillText('До семейството', 40, 110); x.fillText('с. Горно село', 60, 136);
  });
  const envMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.29), front); envMesh.position.set(0, 0.17, 0.006); env.add(envMesh);
  at(env, box(0.46, 0.29, 0.008, paper), 0, 0.17, -0.002);
  const sheetMat = paint(200, 240, (x, w, h) => {
    x.fillStyle = '#f6efdc'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#2b2f55'; x.font = 'italic 22px Georgia, serif'; x.fillText('Мили мои,', 18, 36);
    x.font = 'italic 17px Georgia, serif'; x.fillText('жив и здрав съм.', 18, 66); x.fillText('Не се тревожете.', 18, 92);
    x.strokeStyle = 'rgba(43,47,85,0.6)'; x.lineWidth = 2;
    for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(18, 122 + i * 18); x.lineTo(w - 20 - (i * 23) % 50, 122 + i * 18); x.stroke(); }
  });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.43), sheetMat); env.add(sheet);
  const y0 = 0.19, y1 = 0.42; sheet.position.set(0, y0, -0.008);
  g.userData.act = (p) => { const k = ease(bump(p, 0.05, 0.95)); sheet.position.y = y0 + (y1 - y0) * k; sheet.position.z = -0.008 + 0.03 * k; };
  return g;
}
