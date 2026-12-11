// Модели за земята в опростените сцени (lowfi.js): знамена от различни епохи, оръдия, огнище, вода,
// планини, ниви, пещери, пирамиди, кораби, стари коли, танк, ракета, гробница, релси, язовир, сцена и др.
// Всеки модел връща група, а действието му е в userData.act(p, ctx) — p върви от 0 до 1.
// Всички модели са опростени възстановки с малко полигони. Текстурите са нарисувани в canvas.
import { THREE } from '../../kit.js';
import { col } from './city.js';
import { ease, seg, bump, G, box, cyl, sph, tor, lathe, at, shapeMesh, paint, GOLD, BRONZE, IRON, WOOD, DARKWOOD, STONE, lion } from './props.js';

const GRASS = () => col(0x7aa356, { rough: 1 });
const EARTH = () => col(0x8a6a48, { rough: 1 });
const ROCK = () => col(0x8f8a80, { rough: 0.95 });
const look = (ctx, p) => ctx?.look?.(p);
// Водна повърхност, която се движи при действие.
function waterMat() {
  return paint(256, 256, (x, w, h) => {
    x.fillStyle = '#4f8fb8'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(255,255,255,0.35)'; x.lineWidth = 3;
    for (let i = 0; i < 18; i++) { x.beginPath(); const y = (i * 37) % h, xx = (i * 61) % w; x.moveTo(xx, y); x.quadraticCurveTo(xx + 12, y - 5, xx + 24, y); x.stroke(); }
  }, { rough: 0.25 });
}
function scroll(m, dx, dy) { const t = m.map; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.offset.set(dx, dy); }
// Неровна земя (хълм, планина) от конус с разместени върхове.
function hill(r, h, mat, seed = 1, segs = 10) {
  const geo = new THREE.ConeGeometry(r, h, segs, 4); const p = geo.attributes.position;
  let s = seed * 9301 + 49297; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < h / 2 - 0.01 && y > -h / 2 + 0.01) { p.setX(i, p.getX(i) * (0.85 + rnd() * 0.3)); p.setZ(i, p.getZ(i) * (0.85 + rnd() * 0.3)); p.setY(i, y + (rnd() - 0.5) * h * 0.08); } }
  geo.computeVertexNormals(); geo.translate(0, h / 2, 0);
  return new THREE.Mesh(geo, mat);
}

// ---------- знамена ----------
// Платна на знамената. Рисуват се наново (без чужди файлове). Цветовете са опростени.
const FLAGS = {
  bg: (x, w, h) => ['#ffffff', '#00966e', '#d62612'].forEach((c, i) => { x.fillStyle = c; x.fillRect(0, (i * h) / 3, w, h / 3 + 1); }),
  april: (x, w, h) => { x.fillStyle = '#1f7a3a'; x.fillRect(0, 0, w, h); lion(x, w * 0.5, h * 0.42, h * 0.32, '#e0b84a'); x.fillStyle = '#e0b84a'; x.font = `bold ${Math.round(h * 0.11)}px Georgia`; x.textAlign = 'center'; x.fillText('СВОБОДА ИЛИ СМЪРТ', w / 2, h * 0.9); },
  rebel: (x, w, h) => { x.fillStyle = '#1f7a3a'; x.fillRect(0, 0, w, h); lion(x, w * 0.5, h * 0.5, h * 0.36, '#e0b84a'); },
  samara: (x, w, h) => { ['#f4f1e6', '#b0182e', '#2a4fa0'].forEach((c, i) => { x.fillStyle = c; x.fillRect(0, (i * h) / 3, w, h / 3 + 1); }); x.fillStyle = '#e0b84a'; x.fillRect(w * 0.46, h * 0.15, w * 0.08, h * 0.7); x.fillRect(w * 0.36, h * 0.33, w * 0.28, h * 0.1); x.strokeStyle = '#e0b84a'; x.lineWidth = 6; x.strokeRect(4, 4, w - 8, h - 8); },
  cross: (x, w, h) => { x.fillStyle = '#8e1b24'; x.fillRect(0, 0, w, h); x.fillStyle = '#e0b84a'; x.fillRect(w * 0.44, h * 0.12, w * 0.12, h * 0.76); x.fillRect(w * 0.28, h * 0.32, w * 0.44, h * 0.12); },
  knight: (x, w, h) => { x.fillStyle = '#1f3f9a'; x.fillRect(0, 0, w, h); x.fillStyle = '#e0b84a'; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(0, h * (0.2 + i * 0.3)); x.lineTo(w / 2, h * (0.05 + i * 0.3)); x.lineTo(w, h * (0.2 + i * 0.3)); x.lineTo(w, h * (0.3 + i * 0.3)); x.lineTo(w / 2, h * (0.15 + i * 0.3)); x.lineTo(0, h * (0.3 + i * 0.3)); x.fill(); } },
  green: (x, w, h) => { x.fillStyle = '#2f9a4a'; x.fillRect(0, 0, w, h); },
  us13: (x, w, h) => { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#b22234'; x.fillRect(0, (i * h) / 13, w, h / 13 + 1); } x.fillStyle = '#3c3b6e'; x.fillRect(0, 0, w * 0.4, h * 0.54); x.fillStyle = '#fff'; for (let i = 0; i < 13; i++) { const a = (i / 13) * Math.PI * 2; star(x, w * 0.2 + Math.cos(a) * h * 0.17, h * 0.27 + Math.sin(a) * h * 0.17, h * 0.035); } },
  es: (x, w, h) => { x.fillStyle = '#c60b1e'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffc400'; x.fillRect(0, h / 4, w, h / 2); },
  algeria: (x, w, h) => { x.fillStyle = '#006233'; x.fillRect(0, 0, w / 2, h); x.fillStyle = '#ffffff'; x.fillRect(w / 2, 0, w / 2, h); x.fillStyle = '#d21034'; x.beginPath(); x.arc(w / 2, h / 2, h * 0.25, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(w / 2 + h * 0.07, h / 2, h * 0.2, 0, 7); x.fill(); x.fillStyle = '#d21034'; star(x, w / 2 + h * 0.12, h / 2, h * 0.1); },
  ottoman: (x, w, h) => { x.fillStyle = '#c8102e'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.beginPath(); x.arc(w * 0.42, h / 2, h * 0.25, 0, 7); x.fill(); x.fillStyle = '#c8102e'; x.beginPath(); x.arc(w * 0.47, h / 2, h * 0.2, 0, 7); x.fill(); x.fillStyle = '#fff'; star(x, w * 0.62, h / 2, h * 0.12); },
  ussr: (x, w, h) => { x.fillStyle = '#cc0000'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd700'; star(x, w * 0.16, h * 0.16, h * 0.07); x.strokeStyle = '#ffd700'; x.lineWidth = 6; x.beginPath(); x.arc(w * 0.17, h * 0.38, h * 0.1, 3.6, 0.9); x.stroke(); x.beginPath(); x.moveTo(w * 0.1, h * 0.5); x.lineTo(w * 0.22, h * 0.3); x.stroke(); },
  italy: (x, w, h) => ['#009246', '#ffffff', '#ce2b37'].forEach((c, i) => { x.fillStyle = c; x.fillRect((i * w) / 3, 0, w / 3 + 1, h); }),
  germany1871: (x, w, h) => ['#000000', '#ffffff', '#dd0000'].forEach((c, i) => { x.fillStyle = c; x.fillRect(0, (i * h) / 3, w, h / 3 + 1); }),
  romania: (x, w, h) => ['#002b7f', '#fcd116', '#ce1126'].forEach((c, i) => { x.fillStyle = c; x.fillRect((i * w) / 3, 0, w / 3 + 1, h); }),
  serbia: (x, w, h) => ['#c6363c', '#0c4076', '#ffffff'].forEach((c, i) => { x.fillStyle = c; x.fillRect(0, (i * h) / 3, w, h / 3 + 1); }),
  greece: (x, w, h) => { for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#0d5eaf'; x.fillRect(0, (i * h) / 9, w, h / 9 + 1); } x.fillStyle = '#0d5eaf'; x.fillRect(0, 0, h * 5 / 9, h * 5 / 9); x.fillStyle = '#fff'; x.fillRect(h * 2 / 9, 0, h / 9, h * 5 / 9); x.fillRect(0, h * 2 / 9, h * 5 / 9, h / 9); },
  ghana: (x, w, h) => { ['#ce1126', '#fcd116', '#006b3f'].forEach((c, i) => { x.fillStyle = c; x.fillRect(0, (i * h) / 3, w, h / 3 + 1); }); x.fillStyle = '#000'; star(x, w / 2, h / 2, h * 0.15); },
  nigeria: (x, w, h) => ['#008751', '#ffffff', '#008751'].forEach((c, i) => { x.fillStyle = c; x.fillRect((i * w) / 3, 0, w / 3 + 1, h); }),
  senegal: (x, w, h) => { ['#00853f', '#fdef42', '#e31b23'].forEach((c, i) => { x.fillStyle = c; x.fillRect((i * w) / 3, 0, w / 3 + 1, h); }); x.fillStyle = '#00853f'; star(x, w / 2, h / 2, h * 0.14); },
  montenegro: (x, w, h) => { x.fillStyle = '#e8b830'; x.fillRect(0, 0, w, h); x.fillStyle = '#c40308'; x.fillRect(w * 0.05, h * 0.07, w * 0.9, h * 0.86); x.fillStyle = '#e8b830'; x.beginPath(); x.arc(w / 2, h / 2, h * 0.22, 0, 7); x.fill(); },
  crusader: (x, w, h) => { x.fillStyle = '#f4f1e6'; x.fillRect(0, 0, w, h); x.fillStyle = '#c0201a'; x.fillRect(w * 0.42, 0, w * 0.16, h); x.fillRect(0, h * 0.38, w, h * 0.24); },
  mali: (x, w, h) => ['#14b53a', '#fcd116', '#ce1126'].forEach((c, i) => { x.fillStyle = c; x.fillRect((i * w) / 3, 0, w / 3 + 1, h); }),
};
function star(x, cx, cy, r) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? r * 0.42 : r; x.lineTo(cx + Math.cos(a) * k, cy + Math.sin(a) * k); } x.closePath(); x.fill(); }
// Изправен лъв, нарисуван с прости форми.
function flagCloth(kind, w = 1.2, h = 0.8) {
  const m = paint(300, 200, FLAGS[kind] || FLAGS.bg, { side: THREE.DoubleSide });
  const geo = new THREE.PlaneGeometry(w, h, 12, 2); geo.translate(w / 2, 0, 0);
  const mesh = new THREE.Mesh(geo, m);
  const x0 = Array.from({ length: geo.attributes.position.count }, (_, i) => geo.attributes.position.getX(i));
  mesh.userData.wave = (t, amp = 1) => { const q = geo.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, Math.sin(x0[i] * 7 - t * 5) * x0[i] * 0.12 * amp); q.needsUpdate = true; };
  mesh.userData.wave(0, 0.4);
  return mesh;
}
// Знаме на пилон с каменна основа. kind — виж FLAGS; tug — бунчук (конска опашка на копие); lowered — знамето се сваля.
export function flag(kind = 'bg', { lowered = false } = {}) {
  const g = new THREE.Group();
  at(g, cyl(0.18, 0.22, 0.14, STONE(), 10), 0, 0.07, 0);
  const H = 2.4;
  at(g, cyl(0.025, 0.03, H, kind === 'tug' ? WOOD() : col(0xd8d8d8, { metal: 0.5, rough: 0.4 }), 8), 0, 0.14 + H / 2, 0);
  if (kind === 'tug') {
    at(g, new THREE.Mesh(G('tugTip', () => new THREE.ConeGeometry(0.05, 0.24, 6)), GOLD()), 0, 0.14 + H + 0.12, 0);
    at(g, sph(0.07, GOLD(), 10, 8), 0, 0.14 + H - 0.02, 0);
    const tail = new THREE.Group(); tail.position.y = 0.14 + H - 0.08; g.add(tail);
    const hair = col(0xe8e0cc, { rough: 1 });
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; const s = cyl(0.06, 0.012, 1.0, hair, 5); s.position.set(Math.sin(a) * 0.06, -0.5, Math.cos(a) * 0.06); s.rotation.set(Math.cos(a) * 0.12, 0, -Math.sin(a) * 0.12); tail.add(s); }
    g.userData.act = (p) => { tail.rotation.z = Math.sin(p * Math.PI * 5) * 0.35 * bump(p, 0, 1); tail.rotation.x = Math.cos(p * Math.PI * 4) * 0.2 * bump(p, 0, 1); };
    return g;
  }
  at(g, sph(0.045, GOLD(), 10, 8), 0, 0.14 + H + 0.03, 0);
  const cloth = flagCloth(kind); const top = 0.14 + H - 0.42;
  cloth.position.set(0.03, top, 0); g.add(cloth);
  if (lowered) {
    g.userData.act = (p) => { const k = ease(seg(p, 0.05, 0.6)) * (1 - ease(seg(p, 0.85, 1))); cloth.position.y = top - (H - 0.6) * k; cloth.userData.wave(p * 6, 1 - k * 0.7); };
    return g;
  }
  g.userData.act = (p) => cloth.userData.wave(p * 8, 0.4 + 1.6 * bump(p, 0, 1));
  return g;
}
// Редица знамена. kind: africa (нови държави в Африка, 1960 г.), europe19 (нови държави в Европа през XIX в.).
export function flagRow(kind = 'africa') {
  const g = new THREE.Group();
  const list = kind === 'balkans' ? ['bg', 'serbia', 'greece', 'montenegro'] : kind === 'europe19' ? ['italy', 'germany1871', 'romania', 'serbia', 'greece'] : ['ghana', 'nigeria', 'senegal', 'mali', 'algeria'];
  const cloths = list.map((k, i) => {
    const x = (i - (list.length - 1) / 2) * 0.75;
    at(g, cyl(0.06, 0.08, 0.08, STONE(), 8), x, 0.04, 0);
    at(g, cyl(0.015, 0.018, 1.9, col(0xd8d8d8, { metal: 0.5 }), 6), x, 1.0, 0);
    const c = flagCloth(k, 0.55, 0.37); c.position.set(x + 0.02, 1.7, 0); g.add(c); return c;
  });
  g.userData.act = (p) => cloths.forEach((c, i) => c.userData.wave(p * 8 + i, 0.4 + 1.6 * bump(p, 0, 1)));
  return g;
}

// ---------- оръдия и огън ----------
// kind: bronze (бронзово на лафет, XVIII–XIX в.), cherry (черешово топче — дърво с железни обръчи), steel (стоманено, 1877 г.).
export function cannon(kind = 'bronze') {
  const g = new THREE.Group();
  const w = kind === 'steel' ? col(0x4a5038, { rough: 0.8 }) : WOOD();
  const gun = new THREE.Group(); g.add(gun);
  if (kind === 'cherry') {
    at(gun, box(1.2, 0.12, 0.5, w), 0, 0.3, 0);
    for (const x of [-0.45, 0.45]) at(gun, box(0.12, 0.3, 0.5, w), x, 0.15, 0);
    const barrel = cyl(0.13, 0.16, 1.3, col(0x8a4a2a, { rough: 0.8 }), 12); at(gun, barrel, 0.05, 0.5, 0, 0, 0, Math.PI / 2 - 0.12);
    for (let i = 0; i < 6; i++) { const x = -0.5 + i * 0.21; at(gun, tor(0.165 - i * 0.005, 0.02, IRON(), Math.PI * 2, 6, 16), x, 0.5 - (x - 0.05) * 0.12, 0, 0, Math.PI / 2, 0); }
  } else {
    for (const s of [-1, 1]) {
      const wheel = new THREE.Group(); wheel.position.set(0.1, 0.4, s * 0.38); gun.add(wheel);
      at(wheel, tor(0.38, 0.035, w, Math.PI * 2, 6, 24));
      for (let i = 0; i < 6; i++) at(wheel, box(0.04, 0.74, 0.03, w), 0, 0, 0, 0, 0, (i * Math.PI) / 6);
      at(wheel, cyl(0.07, 0.07, 0.08, IRON(), 10), 0, 0, 0, Math.PI / 2);
    }
    at(gun, cyl(0.04, 0.04, 0.84, IRON(), 6), 0.1, 0.4, 0, Math.PI / 2);
    at(gun, box(1.4, 0.12, 0.2, w), -0.5, 0.25, 0, 0, 0, -0.25);
    const metal = kind === 'steel' ? col(0x3a3e36, { metal: 0.6, rough: 0.45 }) : BRONZE();
    const barrel = lathe([[0, -0.7], [0.15, -0.7], [0.17, -0.6], [0.15, -0.55], [0.12, 0.3], [0.1, 0.6], [0.12, 0.65], [0.07, 0.66], [0, 0.66]], metal, 16);
    barrel.rotation.z = -Math.PI / 2 + 0.12; barrel.position.set(0.25, 0.58, 0); gun.add(barrel);
  }
  const muzzle = kind === 'cherry' ? new THREE.Vector3(0.72, 0.58, 0) : new THREE.Vector3(0.95, 0.66, 0);
  const smoke = sph(0.25, new THREE.MeshStandardMaterial({ color: 0xe2ded6, transparent: true, opacity: 0, depthWrite: false }), 12, 8); smoke.position.copy(muzzle); g.add(smoke);
  const flash = sph(0.14, new THREE.MeshBasicMaterial({ color: 0xffc040, transparent: true, opacity: 0 }), 10, 8); flash.position.copy(muzzle); g.add(flash);
  g.userData.act = (p) => {
    const kick = Math.sin(Math.PI * seg(p, 0.15, 0.5)); gun.position.x = -0.15 * kick;
    flash.material.opacity = p > 0.15 && p < 0.25 ? 1 : 0;
    smoke.material.opacity = 0.75 * seg(p, 0.15, 0.22) * (1 - seg(p, 0.4, 0.95));
    smoke.scale.setScalar(0.4 + 1.6 * seg(p, 0.15, 0.95)); smoke.position.set(muzzle.x + 0.25 * seg(p, 0.15, 0.95), muzzle.y + 0.4 * seg(p, 0.2, 0.95), 0);
  };
  return g;
}
// Огнище: камъни в кръг, дърва и огън. altar — огънят на Веста върху кръгъл олтар.
export function hearth(kind = 'stones') {
  const g = new THREE.Group();
  let base = 0;
  if (kind === 'altar') { at(g, cyl(0.3, 0.34, 0.6, col(0xe8e2d4, { rough: 0.6 }), 18), 0, 0.3, 0); at(g, cyl(0.36, 0.36, 0.06, col(0xd8d2c4), 18), 0, 0.63, 0); base = 0.66; }
  else for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; const s = sph(0.12, ROCK(), 7, 5); s.scale.y = 0.7; at(g, s, Math.sin(a) * 0.45, 0.06, Math.cos(a) * 0.45); }
  for (let i = 0; i < 4; i++) at(g, cyl(0.04, 0.05, kind === 'altar' ? 0.45 : 0.6, DARKWOOD(), 6), 0, base + 0.06, 0, Math.PI / 2, (i * Math.PI) / 4, 0);
  const fire = new THREE.Group(); fire.position.y = base + 0.08; g.add(fire);
  const fm = [0xff7a1a, 0xffb030, 0xffe080].map((c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9 }));
  const tongues = [];
  for (let i = 0; i < 7; i++) { const t = new THREE.Mesh(G('tongue', () => new THREE.ConeGeometry(0.1, 0.5, 7).translate(0, 0.25, 0)), fm[i % 3]); t.position.set(Math.sin(i * 2.2) * 0.1, 0, Math.cos(i * 2.2) * 0.1); fire.add(t); tongues.push(t); }
  const light = new THREE.PointLight(0xff9a40, 0, 5); light.position.y = base + 0.6; g.add(light);
  const set = (k, t) => { tongues.forEach((m, i) => { m.scale.set(k, k * (0.8 + Math.sin(t * 9 + i * 1.7) * 0.25), k); }); light.intensity = 3 * k; };
  const rest = kind === 'altar' ? 0.75 : 0.4;
  set(rest, 0);
  g.userData.act = (p) => set(rest + 0.8 * bump(p, 0.05, 0.95), p * 20);
  return g;
}

// ---------- вода, планини, ниви, пещери ----------
// kind: river (река), sea (море), strait (проток между два бряга), canal (прав канал), lake (езеро), island (река с остров).
export function water(kind = 'river') {
  const g = new THREE.Group();
  const wm = waterMat();
  const W = 3.2, D = kind === 'sea' ? 2.2 : 1.8;
  // suez — прав канал в пустинята (пясък от двете страни); bosphorus — проток между два бряга с град (купол и минаре).
  const desert = kind === 'suez';
  at(g, box(W, 0.06, D, desert ? SAND() : GRASS()), 0, 0.03, 0);
  const narrow = kind === 'canal' || kind === 'suez';
  const geo = kind === 'lake' ? new THREE.CircleGeometry(0.9, 28) : new THREE.PlaneGeometry(W, kind === 'sea' ? D * 0.75 : narrow ? 0.6 : kind === 'bosphorus' ? 0.6 : 0.8);
  const surf = new THREE.Mesh(geo, wm); surf.rotation.x = -Math.PI / 2; surf.position.set(0, 0.065, kind === 'sea' ? -D * 0.12 : 0); g.add(surf);
  if (narrow) for (const s of [-1, 1]) at(g, box(W, 0.1, 0.08, STONE()), 0, 0.08, s * 0.34);
  if (desert) for (const [x, z] of [[-1.0, -0.65], [0.6, -0.7], [-0.3, 0.68], [1.1, 0.62]]) { const d = hill(0.35, 0.16, SAND(), x * 7 + 3, 8); d.scale.z = 0.5; at(g, d, x, 0.06, z); }
  if (kind === 'bosphorus') {
    for (const s of [-1, 1]) { const h = hill(0.8, 0.35, GRASS(), s + 3, 8); h.scale.set(1.7, 1, 0.5); at(g, h, s * 0.9, 0.06, s * 0.6); }
    const town = new THREE.Group(); town.position.set(0.55, 0.06, -0.6); g.add(town);
    const wall = col(0xe8dcc0, { rough: 0.9 });
    at(town, box(0.5, 0.22, 0.3, wall), 0, 0.3, 0);
    const dome = new THREE.Mesh(G('bdome', () => new THREE.SphereGeometry(0.17, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2)), col(0x8a9aa8, { rough: 0.6 })); at(town, dome, 0, 0.41, 0);
    at(town, cyl(0.03, 0.035, 0.6, wall, 8), 0.32, 0.5, 0); at(town, new THREE.Mesh(G('mcone', () => new THREE.ConeGeometry(0.04, 0.12, 8)), col(0x8a9aa8)), 0.32, 0.86, 0);
    for (const [x, z] of [[-0.45, 0.1], [0.55, 0.12], [-0.6, -0.15]]) at(town, box(0.16, 0.16, 0.16, wall), x, 0.26, z);
  }
  if (kind === 'strait') { for (const s of [-1, 1]) { const h = hill(0.8, 0.5, GRASS(), s + 3, 8); h.scale.set(1.5, 1, 0.6); at(g, h, s * 1.1, 0.06, s * 0.55); } }
  if (kind === 'island') { const h = hill(0.35, 0.18, GRASS(), 4, 8); h.scale.z = 0.5; at(g, h, 0.3, 0.06, 0); }
  if (kind === 'sea') { const h = hill(0.7, 0.3, col(0xd8c890, { rough: 1 }), 5, 8); h.scale.set(2.2, 1, 0.4); at(g, h, 0, 0.0, D * 0.42); }
  // Лодка, която плава по водата при клик (не излиза от водата).
  const boat = new THREE.Group(); g.add(boat);
  const hull = lathe([[0, 0], [0.12, 0.02], [0.14, 0.1], [0, 0.1]], WOOD(), 10); hull.scale.set(1, 1, 3); boat.add(hull);
  at(boat, cyl(0.012, 0.012, 0.5, WOOD(), 5), 0, 0.33, 0); const sail = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.32), col(0xf2ead8, { side: THREE.DoubleSide })); at(boat, sail, 0, 0.36, 0.0, 0, Math.PI / 2);
  boat.rotation.y = Math.PI / 2;
  const lane = kind === 'lake' ? null : kind === 'sea' ? -0.2 : kind === 'island' ? -0.28 : 0;
  const placeBoat = (k) => {
    if (lane === null) { const a = Math.PI * 2 * k - Math.PI / 2; boat.position.set(Math.cos(a) * 0.55, 0.065, Math.sin(a) * 0.55); boat.rotation.y = -a; }
    else { boat.position.set(-1.1 + 2.2 * k, 0.065 + Math.sin(k * 30) * 0.01, lane); boat.rotation.y = Math.PI / 2; }
  };
  placeBoat(0.15);
  g.userData.act = (p) => { placeBoat(0.15 + 0.7 * Math.sin(Math.PI * ease(p)) ); scroll(wm, p * 0.6, p * 0.2); };
  return g;
}
// Планина или хълм. kind: peak (връх със сняг), pass (проход между два върха), hill (зелен хълм),
// shipka (връх с паметник-кула), range (планина с няколко върха).
export function mountain(kind = 'peak') {
  const g = new THREE.Group();
  const snow = col(0xf4f6f8, { rough: 0.8 });
  const add = (x, z, r, h, seed, white = true) => {
    const m = hill(r, h, ROCK(), seed); at(g, m, x, 0, z);
    if (white) { const c = hill(r * 0.36, h * 0.36, snow, seed + 7, 10); at(g, c, x, h * 0.64, z); }
    return m;
  };
  if (kind === 'pass') { add(-0.9, 0, 0.9, 1.6, 1); add(0.9, 0.05, 0.85, 1.5, 2); at(g, box(0.5, 0.02, 2.0, EARTH()), 0, 0.01, 0); }
  else if (kind === 'hill') { const h = hill(1.4, 0.8, GRASS(), 3, 12); h.scale.z = 0.7; g.add(h); for (const [x, z] of [[-0.5, 0.3], [0.4, 0.4]]) { at(g, cyl(0.03, 0.04, 0.3, DARKWOOD(), 5), x, 0.55, z); at(g, sph(0.15, col(0x3f6e2f), 8, 6), x, 0.8, z); } }
  else if (kind === 'range') { add(-1, -0.1, 0.8, 1.4, 4); add(0, -0.3, 1, 1.9, 5); add(1.05, 0, 0.8, 1.3, 6); }
  else if (kind === 'shipka') {
    add(0, 0, 1.3, 1.6, 7, false);
    const t = new THREE.Group(); t.position.y = 1.55; g.add(t);
    at(t, box(0.36, 0.7, 0.36, col(0xc8c0b0, { rough: 0.8 })), 0, 0.35, 0); at(t, box(0.44, 0.06, 0.44, col(0xb0a898)), 0, 0.73, 0);
    at(t, box(0.3, 0.3, 0.3, col(0xc8c0b0, { rough: 0.8 })), 0, 0.9, 0);
  } else add(0, 0, 1.2, 2.0, 8);
  g.userData.act = (p, ctx) => look(ctx, p);
  return g;
}
// Нива или поляна. kind: wheat (жито — класовете се люлеят), meadow (поляна с цветя и дъб), battle (бойно поле с палатки).
export function field(kind = 'wheat') {
  const g = new THREE.Group();
  at(g, box(2.6, 0.04, 1.6, kind === 'wheat' || kind === 'cotton' ? EARTH() : GRASS()), 0, 0.02, 0);
  const sway = [];
  if (kind === 'wheat') {
    const straw = col(0xd8b860, { rough: 0.8 });
    for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) {
      const s = new THREE.Group(); s.position.set(-1.15 + i * 0.21, 0.04, -0.65 + j * 0.21); g.add(s);
      at(s, cyl(0.008, 0.01, 0.5, straw, 4), 0, 0.25, 0); const e = sph(0.025, col(0xc89a3a), 5, 4); e.scale.y = 2.4; at(s, e, 0, 0.53, 0);
      sway.push(s);
    }
  } else {
    const fl = [0xf2efe6, 0xe8c040, 0xc0402a, 0x8a5ac8];
    if (kind !== 'cotton') for (let i = 0; i < 40; i++) { const f = new THREE.Group(); f.position.set(-1.2 + ((i * 37) % 24) / 10, 0.04, -0.7 + ((i * 53) % 14) / 10); g.add(f); at(f, cyl(0.005, 0.005, 0.14, col(0x3f6e2f), 3), 0, 0.07, 0); at(f, sph(0.025, col(fl[i % 4]), 6, 4), 0, 0.15, 0); sway.push(f); }
    if (kind === 'meadow') { at(g, cyl(0.08, 0.11, 0.9, DARKWOOD(), 7), 0.8, 0.45, -0.4); const c = sph(0.45, col(0x3f6e2f), 10, 8); c.scale.y = 0.75; at(g, c, 0.8, 1.05, -0.4); }
    if (kind === 'cotton') for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) {   // памукови храсти с бели кълба
      const b = new THREE.Group(); b.position.set(-1.1 + i * 0.27, 0.04, -0.55 + j * 0.36); g.add(b);
      const leaf = sph(0.11, col(0x4f7a32, { rough: 0.9 }), 7, 5); leaf.scale.y = 0.8; at(b, leaf, 0, 0.14, 0);
      for (let k = 0; k < 4; k++) at(b, sph(0.035, col(0xfafaf4, { rough: 1 }), 6, 4), Math.cos(k * 1.7) * 0.08, 0.2 + (k % 2) * 0.04, Math.sin(k * 1.7) * 0.08);
      sway.push(b);
    }
    if (kind === 'battle') for (const [x, z] of [[-0.7, -0.4], [0.6, -0.45]]) { const t = new THREE.Mesh(G('tent', () => new THREE.ConeGeometry(0.35, 0.5, 4)), col(0xe8e0c8, { rough: 0.9 })); at(g, t, x, 0.29, z, 0, Math.PI / 4); }
  }
  g.userData.act = (p) => sway.forEach((s, i) => { s.rotation.z = Math.sin(p * Math.PI * 4 + i * 0.4) * 0.25 * bump(p, 0, 1); });
  return g;
}
// Пещера: скала с тъмен вход. При клик вътре светва огън. rockChurch — скала с врати на скални църкви.
export function cave(kind = 'cave') {
  const g = new THREE.Group();
  const rock = col(0xa89c88, { rough: 0.95 });
  const m = hill(1.4, 1.6, rock, kind === 'cave' ? 2 : 9, 9); m.scale.set(1.3, 1, 0.7); g.add(m);
  const dark = new THREE.MeshBasicMaterial({ color: 0x15110c });
  const doors = kind === 'cave' ? [[0, 0.0, 0.5, 0.65]] : [[-0.5, 0.45, 0.22, 0.34], [0.1, 0.65, 0.22, 0.34], [0.6, 0.4, 0.2, 0.3]];
  const glow = [];
  for (const [x, y, w, h] of doors) {
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h * 0.6); s.absarc(0, h * 0.6, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0);
    const d = new THREE.Mesh(new THREE.ShapeGeometry(s), dark.clone());
    const z = 0.7 * (1 - (y + h / 2) / 1.6) * 1.3 * 0.7 + 0.12;
    d.position.set(x, y, z + 0.33); d.rotation.x = -0.35; g.add(d); glow.push(d.material);
    if (kind === 'rockChurch') { at(g, box(0.02, 0.1, 0.01, col(0x5a3a22)), x, y + h + 0.08, z + 0.3, -0.35); at(g, box(0.07, 0.02, 0.01, col(0x5a3a22)), x, y + h + 0.1, z + 0.3, -0.35); }
  }
  const light = new THREE.PointLight(0xff9a40, 0, 3); light.position.set(0, 0.3, 0.9); g.add(light);
  g.userData.act = (p, ctx) => { const k = bump(p, 0.1, 0.9) * (0.85 + Math.sin(p * 40) * 0.15); glow.forEach((m) => m.color.setRGB(0.08 + 0.7 * k, 0.07 + 0.35 * k, 0.05 + 0.1 * k)); light.intensity = 2 * k; if (kind === 'rockChurch') look(ctx, p); };
  return g;
}

// ---------- древни постройки ----------
const SAND = () => col(0xd8bd84, { rough: 0.95 });
export function pyramid(kind = 'one') {
  const g = new THREE.Group();
  at(g, box(kind === 'giza' ? 3.6 : 2.2, 0.03, 2.2, col(0xe2c890, { rough: 1 })), 0, 0.015, 0);
  const one = (x, z, s) => { const p = new THREE.Mesh(G('pyr', () => new THREE.ConeGeometry(0.71, 1, 4).translate(0, 0.5, 0)), SAND()); p.scale.set(s * 1.5, s * 1.4, s * 1.5); at(g, p, x, 0.03, z, 0, Math.PI / 4); return p; };
  if (kind === 'giza') { one(-1.1, -0.2, 0.9); one(0.1, -0.35, 1.0); one(1.15, 0.2, 0.55); } else one(0, 0, 1);
  g.userData.act = (p, ctx) => look(ctx, p);
  return g;
}
export function ziggurat() {
  const g = new THREE.Group();
  const brick = col(0xb88a5a, { rough: 0.95 });
  [[2.2, 0.45], [1.6, 0.4], [1.0, 0.35]].reduce((y, [w, h]) => { at(g, box(w, h, w * 0.8, brick), 0, y + h / 2, 0); return y + h; }, 0);
  at(g, box(0.4, 0.3, 0.35, col(0x8a5a3a)), 0, 1.35, 0);
  for (let i = 0; i < 8; i++) at(g, box(0.36, 0.06, 0.12, brick), 0, 0.06 + i * 0.11, 0.9 + 0.0 - i * 0.065 + 0.0);
  g.userData.act = (p, ctx) => look(ctx, p);
  return g;
}
export function sphinx() {
  const g = new THREE.Group();
  const s = SAND();
  at(g, box(2.4, 0.2, 1.0, col(0xe2c890, { rough: 1 })), 0, 0.1, 0);
  const body = sph(1, s, 14, 10); body.scale.set(0.95, 0.3, 0.33); at(g, body, -0.25, 0.42, 0);
  for (const z of [-0.2, 0.2]) at(g, box(0.7, 0.18, 0.18, s), 0.85, 0.29, z);
  at(g, box(0.4, 0.5, 0.45, s), 0.55, 0.85, 0);
  const head = new THREE.Group(); head.position.set(0.62, 1.2, 0); g.add(head);
  const nemes = paint(64, 64, (x) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#c8a870' : '#a8884a'; x.fillRect(0, i * 8, 64, 8); } });
  at(head, shapeMesh([[-0.3, -0.35], [0.3, -0.35], [0.2, 0.22], [-0.2, 0.22]], 0.3, nemes, 0.02), -0.05, 0, 0, 0, Math.PI / 2);
  at(head, box(0.18, 0.3, 0.26, s), 0.12, -0.02, 0);
  at(head, box(0.06, 0.08, 0.06, s), 0.23, -0.04, 0);
  const all = [...g.children]; const turn = new THREE.Group(); turn.rotation.y = -0.9; all.forEach((o) => turn.add(o)); g.add(turn);
  g.userData.act = (p, ctx) => look(ctx, p);
  return g;
}
// Саркофаг с мумия — капакът се вдига и се вижда мумията.
export function sarcophagus() {
  const g = new THREE.Group();
  at(g, box(2.0, 0.3, 0.8, col(0x8a7a5a, { rough: 0.9 })), 0, 0.15, 0);
  const paintM = paint(256, 96, (x, w, h) => { x.fillStyle = '#2a5aa8'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8a83a'; for (let i = 0; i < w; i += 16) x.fillRect(i, 0, 8, h); x.fillStyle = '#e0b84a'; x.beginPath(); x.ellipse(w * 0.85, h / 2, 30, 38, 0, 0, 7); x.fill(); x.fillStyle = '#1a1a1a'; x.fillRect(w * 0.83, h * 0.38, 12, 6); });
  const bodyS = [[-0.9, -0.2], [0.75, -0.25], [0.95, -0.12], [0.95, 0.12], [0.75, 0.25], [-0.9, 0.2]];
  const base = shapeMesh(bodyS, 0.3, col(0xd8a83a, { rough: 0.6 }), 0.02); base.rotation.x = Math.PI / 2; base.position.y = 0.45; g.add(base);
  const mummy = sph(0.2, col(0xe8dcc0, { rough: 1 }), 12, 8); mummy.scale.set(4.2, 0.6, 0.9); at(g, mummy, 0, 0.55, 0);
  const lid = new THREE.Group(); lid.position.set(0, 0.62, -0.25); g.add(lid);
  const lidM = shapeMesh(bodyS, 0.1, paintM, 0.02); lidM.rotation.x = Math.PI / 2; lidM.position.z = 0.25; lid.add(lidM);
  g.userData.act = (p) => { lid.rotation.x = -1.3 * bump(p, 0.05, 0.95); };
  return g;
}
export function lighthouse() {
  const g = new THREE.Group();
  const m = col(0xe8e2d4, { rough: 0.7 });
  at(g, box(1.2, 0.9, 1.2, m), 0, 0.45, 0); at(g, cyl(0.42, 0.5, 0.9, m, 8), 0, 1.35, 0); at(g, cyl(0.25, 0.3, 0.6, m, 12), 0, 2.1, 0);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; at(g, cyl(0.03, 0.03, 0.35, m, 5), Math.sin(a) * 0.22, 2.58, Math.cos(a) * 0.22); }
  at(g, new THREE.Mesh(G('lhRoof', () => new THREE.ConeGeometry(0.3, 0.3, 12)), m), 0, 2.9, 0);
  const fire = sph(0.16, new THREE.MeshBasicMaterial({ color: 0xffa030, transparent: true, opacity: 0.4 }), 10, 8); at(g, fire, 0, 2.55, 0);
  const light = new THREE.PointLight(0xffb040, 0, 8); light.position.y = 2.6; g.add(light);
  g.userData.act = (p) => { const k = bump(p, 0.05, 0.95); fire.material.opacity = 0.4 + 0.6 * k; fire.scale.setScalar(1 + 0.6 * k + Math.sin(p * 40) * 0.1 * k); light.intensity = 5 * k; };
  return g;
}
export function kaaba() {
  const g = new THREE.Group();
  at(g, box(2.4, 0.04, 2.0, col(0xf0eee8, { rough: 0.6 })), 0, 0.02, 0);
  at(g, box(1.1, 1.3, 0.95, col(0x141414, { rough: 0.8 })), 0, 0.69, 0);
  at(g, box(1.12, 0.12, 0.97, col(0xc8a03a, { metal: 0.6, rough: 0.4 })), 0, 1.05, 0);
  at(g, box(0.28, 0.5, 0.02, col(0xc8a03a, { metal: 0.6 })), 0.25, 0.55, 0.49);
  g.userData.act = (p, ctx) => look(ctx, p);
  return g;
}
// Готическа катедрала: кораб, две кули с остри покриви, роза-прозорец и заострен портал.
export function gothic() {
  const g = new THREE.Group();
  const st = col(0xc8bfae, { rough: 0.85 }), roof = col(0x4a5058, { rough: 0.7 });
  at(g, box(1.4, 1.4, 2.4, st), 0, 0.7, -0.6);
  at(g, shapeMesh([[-0.75, 0], [0.75, 0], [0, 0.75]], 2.4, roof, 0), 0, 1.4, -0.6);
  for (const s of [-1, 1]) { at(g, box(0.55, 2.4, 0.55, st), s * 0.55, 1.2, 0.6); at(g, new THREE.Mesh(G('spire', () => new THREE.ConeGeometry(0.36, 1.1, 4)), roof), s * 0.55, 2.95, 0.6, 0, Math.PI / 4); }
  at(g, box(0.6, 1.5, 0.5, st), 0, 0.75, 0.62);
  const rose = paint(128, 128, (x, w) => { x.fillStyle = '#2a3a6a'; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); const c = ['#c8302a', '#e8b82a', '#2a6ac8', '#3a9a5a']; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; x.fillStyle = c[i % 4]; x.beginPath(); x.arc(64 + Math.cos(a) * 36, 64 + Math.sin(a) * 36, 16, 0, 7); x.fill(); } x.fillStyle = '#e8b82a'; x.beginPath(); x.arc(64, 64, 14, 0, 7); x.fill(); }, { transparent: true });
  at(g, new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), rose), 0, 1.15, 0.876);
  const door = new THREE.Shape(); door.moveTo(-0.17, 0); door.lineTo(0.17, 0); door.lineTo(0.17, 0.4); door.quadraticCurveTo(0.17, 0.62, 0, 0.75); door.quadraticCurveTo(-0.17, 0.62, -0.17, 0.4); door.lineTo(-0.17, 0);
  at(g, new THREE.Mesh(new THREE.ShapeGeometry(door), col(0x4a3020)), 0, 0.0, 0.876);
  g.userData.act = (p, ctx) => look(ctx, p);
  return g;
}
// Вратата на църквата във Витенберг — на нея се появява лист с тезисите.
export function churchDoor() {
  const g = new THREE.Group();
  const st = col(0xc8bfae, { rough: 0.85 });
  at(g, box(2.0, 2.4, 0.4, st), 0, 1.2, 0);
  for (const s of [-1, 1]) at(g, box(0.48, 1.5, 0.06, col(0x5a3a22, { rough: 0.8 })), s * 0.25, 0.75, 0.21);
  const arch = new THREE.Mesh(G('dArch', () => new THREE.CylinderGeometry(0.5, 0.5, 0.06, 16, 1, false, -Math.PI / 2, Math.PI)), col(0x5a3a22)); arch.rotation.x = Math.PI / 2; arch.position.set(0, 1.5, 0.21); g.add(arch);
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.44), paint(96, 132, (x, w, h) => { x.fillStyle = '#f2ead8'; x.fillRect(0, 0, w, h); x.fillStyle = '#3a2a1a'; for (let i = 0; i < 14; i++) x.fillRect(8, 10 + i * 8, w - 16 - (i % 3) * 8, 3); }));
  sheet.position.set(0.25, 1.0, 0.25); g.add(sheet);
  const hammer = new THREE.Group(); hammer.position.set(0.55, 1.1, 0.4); g.add(hammer);
  at(hammer, box(0.04, 0.3, 0.04, WOOD()), 0, -0.15, 0); at(hammer, box(0.14, 0.06, 0.06, IRON()));
  hammer.visible = false;
  g.userData.act = (p) => { hammer.visible = p > 0.1 && p < 0.85; hammer.rotation.z = Math.abs(Math.sin(p * Math.PI * 8)) * 0.8; sheet.scale.setScalar(1 + 0.12 * bump(p)); };
  return g;
}

// ---------- XIX–XX в. ----------
export function brandenburg() {
  const g = new THREE.Group();
  const st = col(0xd8cfb8, { rough: 0.8 });
  at(g, box(3.0, 0.12, 0.8, st), 0, 0.06, 0);
  for (let i = 0; i < 6; i++) at(g, cyl(0.1, 0.11, 1.5, st, 12), -1.25 + i * 0.5, 0.87, 0);
  at(g, box(3.0, 0.35, 0.8, st), 0, 1.79, 0);
  at(g, box(1.0, 0.25, 0.5, st), 0, 2.09, 0);
  const q = new THREE.Group(); q.position.set(0, 2.22, 0); g.add(q);
  const green = col(0x4a8a6a, { metal: 0.5, rough: 0.5 });
  // Квадрига: четири коня един до друг (тяло, шия, глава, крака) и колесница с богинята отзад.
  for (let i = 0; i < 4; i++) {
    const hx = -0.27 + i * 0.18, hr = new THREE.Group(); hr.position.set(hx, 0, 0.05); hr.rotation.y = (i - 1.5) * 0.08; q.add(hr);
    at(hr, box(0.09, 0.1, 0.26, green), 0, 0.17, 0);                       // тяло
    at(hr, box(0.06, 0.16, 0.07, green), 0, 0.27, 0.12, 0.5);              // шия
    at(hr, box(0.05, 0.06, 0.12, green), 0, 0.34, 0.18, 0.3);              // глава
    for (const lz of [-0.1, 0.1]) for (const lx of [-0.03, 0.03]) at(hr, box(0.02, 0.13, 0.02, green), lx, 0.065, lz + (lz > 0 ? 0.02 * Math.sign(i - 1.5) : 0));
  }
  at(q, box(0.3, 0.12, 0.2, green), 0, 0.08, -0.22);                       // колесница
  at(q, cyl(0.04, 0.06, 0.3, green, 6), 0, 0.29, -0.24); at(q, sph(0.04, green, 8, 6), 0, 0.47, -0.24);   // богинята
  at(q, cyl(0.008, 0.008, 0.45, green, 4), 0.08, 0.42, -0.24);             // жезълът ѝ
  g.userData.act = (p, ctx) => look(ctx, p);
  return g;
}
// Берлинската стена (wall) или парче от нея на поставка (piece, за масата).
export function berlinWall(kind = 'wall') {
  const g = new THREE.Group();
  const graff = paint(256, 256, (x, w, h) => {
    x.fillStyle = '#c8c4bc'; x.fillRect(0, 0, w, h);
    const c = ['#e8402a', '#2a8ae8', '#f2c81a', '#3ab85a', '#c83ab8', '#ffffff'];
    for (let i = 0; i < 26; i++) { x.strokeStyle = c[i % 6]; x.lineWidth = 6 + (i % 4) * 3; x.beginPath(); x.moveTo((i * 47) % w, (i * 83) % h); x.quadraticCurveTo((i * 31) % w, (i * 19) % h, (i * 71) % w, (i * 37) % h); x.stroke(); }
  });
  if (kind === 'piece') {
    at(g, box(0.3, 0.05, 0.18, col(0x2a2a2a)), 0, 0.025, 0);
    const s = box(0.22, 0.36, 0.08, [col(0xb8b4ac), col(0xb8b4ac), col(0xb8b4ac), col(0xb8b4ac), graff, col(0xb8b4ac)]); s.position.y = 0.23; g.add(s);
    g.userData.act = (p) => { s.rotation.y = Math.PI * 2 * ease(p); };
    return g;
  }
  for (let i = 0; i < 5; i++) {
    const seg2 = new THREE.Group(); seg2.position.x = -1.2 + i * 0.6; g.add(seg2);
    at(seg2, box(0.58, 2.0, 0.12, [col(0xb8b4ac), col(0xb8b4ac), col(0xb8b4ac), col(0xb8b4ac), graff, col(0xb8b4ac)]), 0, 1.0, 0);
    at(seg2, box(0.58, 0.08, 0.6, col(0xb8b4ac)), 0, 0.04, 0.18);
    at(seg2, cyl(0.1, 0.1, 0.58, col(0xb8b4ac), 10), 0, 2.05, 0, 0, 0, Math.PI / 2);
  }
  g.userData.act = (p, ctx) => look(ctx, p);
  return g;
}
// Руини на град (Сталинград): стени с празни прозорци.
export function ruins() {
  const g = new THREE.Group();
  const brick = col(0x9a8070, { rough: 0.95 });
  const wall = (x, z, w, h, ry) => {
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h * 0.6); s.lineTo(w * 0.2, h); s.lineTo(-w * 0.1, h * 0.75); s.lineTo(-w / 2, h * 0.85); s.lineTo(-w / 2, 0);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const hole = new THREE.Path(); const cx = -w / 4 + i * w / 2, cy = h * 0.25 + j * h * 0.35; hole.moveTo(cx - 0.12, cy); hole.lineTo(cx + 0.12, cy); hole.lineTo(cx + 0.12, cy + 0.22); hole.lineTo(cx - 0.12, cy + 0.22); s.holes.push(hole); }
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.15, bevelEnabled: false }); const m = new THREE.Mesh(geo, brick); m.position.set(x, 0, z); m.rotation.y = ry; g.add(m);
  };
  wall(-0.6, 0, 1.4, 1.8, 0.1); wall(0.7, -0.4, 1.2, 1.4, -0.4);
  for (let i = 0; i < 12; i++) { const r = box(0.15 + (i % 3) * 0.08, 0.1, 0.12, brick); at(g, r, -1 + (i % 6) * 0.4, 0.05 + Math.floor(i / 6) * 0.08, 0.4 + (i % 2) * 0.2, 0, i); }
  g.userData.act = (p, ctx) => look(ctx, p);
  return g;
}

// ---------- кораби ----------
// kind: trireme (триера с три реда весла), greek (елински кораб с платно), dromon (византийски военен кораб),
// landing (десантна лодка, 1944 г.).
export function ship(kind = 'greek') {
  const g = new THREE.Group();
  const wm = waterMat();
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.4), wm); sea.rotation.x = -Math.PI / 2; sea.position.y = 0.02; g.add(sea);
  const s = new THREE.Group(); s.position.y = 0.02; g.add(s);
  const oars = [];
  if (kind === 'landing') {
    const steel = col(0x5a6650, { metal: 0.4, rough: 0.6 });
    at(s, box(1.8, 0.4, 0.8, steel), 0, 0.2, 0);
    const ramp = new THREE.Group(); ramp.position.set(0.9, 0.05, 0); s.add(ramp); at(ramp, box(0.06, 0.5, 0.78, steel), 0, 0.25, 0);
    at(s, box(0.3, 0.3, 0.4, steel), -0.75, 0.5, 0);
    g.userData.act = (p) => { const k = bump(p, 0.05, 0.95); s.position.x = 0.3 * k; ramp.rotation.z = -1.2 * seg(p, 0.35, 0.55) * (1 - seg(p, 0.8, 0.95)); s.rotation.x = Math.sin(p * 12) * 0.03; scroll(wm, -p * 0.5, 0); };
    return g;
  }
  const hullC = kind === 'dromon' ? 0x5a3a22 : kind === 'trireme' ? 0x3a2a1e : 0x7a5233;
  const L = kind === 'greek' ? 1.8 : 2.6;
  const hull = lathe([[0, 0], [0.18, 0.02], [0.24, 0.18], [0.26, 0.32], [0, 0.32]], col(hullC, { rough: 0.8 }), 14); hull.scale.set(1, 1, L / 0.5); hull.rotation.y = Math.PI / 2; s.add(hull);
  at(s, box(L * 0.9, 0.03, 0.4, WOOD()), 0, 0.33, 0);
  // Изкривени нос и кърма.
  const stern = tor(0.2, 0.04, col(hullC), Math.PI * 0.6, 6, 10); at(s, stern, -L / 2 + 0.05, 0.4, 0, 0, 0, Math.PI * 0.2);
  if (kind === 'trireme') { at(s, new THREE.Mesh(G('ram', () => new THREE.ConeGeometry(0.06, 0.3, 6)), BRONZE()), L / 2 + 0.05, 0.06, 0, 0, 0, -Math.PI / 2); const eye = paint(32, 32, (x) => { x.fillStyle = '#f2efe6'; x.beginPath(); x.arc(16, 16, 14, 0, 7); x.fill(); x.fillStyle = '#1a1a1a'; x.beginPath(); x.arc(16, 16, 7, 0, 7); x.fill(); }, { transparent: true }); for (const z of [-1, 1]) at(s, new THREE.Mesh(new THREE.CircleGeometry(0.06, 12), eye), L / 2 - 0.22, 0.2, z * 0.25, 0, z > 0 ? 0.3 : Math.PI - 0.3); }
  if (kind !== 'greek') {
    const rows = kind === 'trireme' ? 3 : 1;
    for (let r = 0; r < rows; r++) for (let i = 0; i < 9; i++) for (const z of [-1, 1]) {
      const o = new THREE.Group(); o.position.set(-L * 0.35 + i * L * 0.085, 0.12 + r * 0.08, z * 0.25); s.add(o);
      at(o, cyl(0.008, 0.008, 0.6, WOOD(), 4), 0, -0.1, z * 0.25, z * 1.1, 0, 0); oars.push([o, z, r]);
    }
  }
  const mast = kind === 'dromon' ? [[-0.4, 1.2], [0.5, 1.0]] : [[0, 1.3]];
  const sails = mast.map(([x, h]) => {
    at(s, cyl(0.02, 0.025, h, WOOD(), 6), x, 0.33 + h / 2, 0);
    const sail = kind === 'dromon'
      ? new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-0.4, 0), new THREE.Vector2(0.35, 0.05), new THREE.Vector2(-0.1, 0.8)])), col(0xd8c8a8, { side: THREE.DoubleSide }))
      : new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7, 4, 2), paint(64, 64, (x2, w, hh) => { x2.fillStyle = '#efe6d0'; x2.fillRect(0, 0, w, hh); if (kind === 'trireme') { x2.fillStyle = '#a8322a'; x2.fillRect(0, hh * 0.4, w, hh * 0.2); } }, { side: THREE.DoubleSide }));
    sail.position.set(x, 0.33 + h * 0.55, 0.0); sail.rotation.y = Math.PI / 2 - 0.8; s.add(sail); return sail;
  });
  if (kind === 'dromon') { at(s, cyl(0.03, 0.05, 0.3, BRONZE(), 8), L / 2 - 0.1, 0.42, 0, 0, 0, -1.2); }
  g.userData.act = (p) => {
    const k = bump(p, 0, 1);
    s.rotation.x = Math.sin(p * Math.PI * 4) * 0.06 * k; s.position.x = 0.25 * Math.sin(Math.PI * ease(p));
    for (const [o, z, r] of oars) o.rotation.y = z * Math.sin(p * Math.PI * 8 + r) * 0.35 * k;
    sails.forEach((sl) => { sl.scale.z = 1 + 0.15 * k; });
    scroll(wm, -p * 0.6, 0);
  };
  return g;
}

// ---------- превозни средства и техника ----------
function wheel(g, x, y, z, r, m, spokes = 0) {
  const w = new THREE.Group(); w.position.set(x, y, z); g.add(w);
  at(w, tor(r, r * (spokes ? 0.1 : 0.22), col(0x1e1e1e, { rough: 0.9 }), Math.PI * 2, 6, 20));
  for (let i = 0; i < spokes; i++) at(w, box(0.015, r * 2, 0.012, m), 0, 0, 0, 0, 0, (i * Math.PI) / spokes);
  if (!spokes) at(w, cyl(r * 0.8, r * 0.8, 0.06, m, 16), 0, 0, 0, Math.PI / 2);
  return w;
}
// Стара кола: fordT (Форд Т, 1908 г.) или benz (триколката на Бенц, 1886 г.).
export function oldCar(kind = 'fordT') {
  const g = new THREE.Group();
  const c = new THREE.Group(); g.add(c);
  const black = col(0x1a1a1e, { rough: 0.35, metal: 0.4 });
  const wheels = [];
  if (kind === 'benz') {
    at(c, box(0.9, 0.06, 0.5, DARKWOOD()), 0, 0.5, 0);
    at(c, box(0.45, 0.3, 0.5, DARKWOOD()), -0.15, 0.68, 0);
    at(c, box(0.4, 0.06, 0.45, col(0x8a2a2a, { rough: 0.8 })), -0.15, 0.86, 0);
    for (const z of [-0.32, 0.32]) wheels.push(wheel(c, -0.25, 0.42, z, 0.4, IRON(), 8));
    wheels.push(wheel(c, 0.5, 0.25, 0, 0.24, IRON(), 6));
    at(c, cyl(0.012, 0.012, 0.5, IRON(), 5), 0.35, 0.65, 0, 0, 0, 0.5);
  } else {
    at(c, box(1.2, 0.08, 0.6, black), 0, 0.42, 0);
    at(c, box(0.4, 0.3, 0.5, black), 0.4, 0.6, 0);
    at(c, box(0.5, 0.36, 0.6, black), -0.15, 0.64, 0);
    at(c, box(0.55, 0.04, 0.62, black), -0.15, 1.12, 0);
    for (const [x, z] of [[-0.4, -0.29], [0.1, -0.29], [-0.4, 0.29], [0.1, 0.29]]) at(c, cyl(0.012, 0.012, 0.32, black, 4), x, 0.96, z);
    const glass = new THREE.MeshStandardMaterial({ color: 0xbfd8e8, transparent: true, opacity: 0.35, roughness: 0.05 }); at(c, box(0.02, 0.28, 0.56, glass), 0.12, 0.96, 0);
    for (const s of [-1, 1]) at(c, cyl(0.05, 0.05, 0.04, col(0xd8d8c8, { metal: 0.6 }), 10), 0.62, 0.66, s * 0.2, 0, 0, Math.PI / 2);
    for (const [x, z] of [[0.42, -0.32], [0.42, 0.32], [-0.42, -0.32], [-0.42, 0.32]]) wheels.push(wheel(c, x, 0.3, z, 0.3, col(0xc8b89a, { rough: 0.6 }), 10));
  }
  g.userData.act = (p) => { const d = 0.5 * Math.sin(Math.PI * ease(p)); c.position.x = d; wheels.forEach((w) => { w.rotation.z = -d * 4; }); };
  return g;
}
export function tractor() {
  const g = new THREE.Group(); const c = new THREE.Group(); g.add(c);
  const red = col(0xb8261e, { rough: 0.5, metal: 0.3 });
  at(c, box(0.9, 0.35, 0.4, red), 0.2, 0.6, 0);
  at(c, box(0.4, 0.5, 0.6, red), -0.35, 0.75, 0);
  at(c, cyl(0.04, 0.04, 0.4, IRON(), 6), 0.45, 0.95, 0);
  at(c, box(0.3, 0.06, 0.3, col(0x3a3a3a)), -0.35, 1.05, 0);
  const wheels = [];
  for (const z of [-0.42, 0.42]) wheels.push(wheel(c, -0.35, 0.45, z, 0.45, col(0xd8a82a), 0));
  for (const z of [-0.3, 0.3]) wheels.push(wheel(c, 0.5, 0.24, z, 0.22, col(0xd8a82a), 0));
  g.userData.act = (p) => { const d = 0.5 * Math.sin(Math.PI * ease(p)); c.position.x = d; wheels.forEach((w) => { w.rotation.z = -d * 3; }); c.position.y = Math.abs(Math.sin(p * 40)) * 0.01; };
  return g;
}
// Танк от Втората световна война: grey (германски) или green (съветски).
export function tank2(kind = 'grey') {
  const g = new THREE.Group(); const c = new THREE.Group(); g.add(c);
  const m = col(kind === 'green' ? 0x4f5a3a : 0x6a6e70, { rough: 0.7, metal: 0.3 });
  for (const z of [-0.42, 0.42]) { at(c, box(1.9, 0.38, 0.26, col(0x2a2a28, { rough: 0.9 })), 0, 0.2, z); for (let i = 0; i < 5; i++) at(c, cyl(0.15, 0.15, 0.28, col(0x3a3a38), 12), -0.72 + i * 0.36, 0.17, z, Math.PI / 2); }
  const hull = shapeMesh([[-0.95, 0.3], [0.8, 0.3], [1.0, 0.45], [0.75, 0.7], [-0.9, 0.7]], 0.7, m, 0.01); hull.position.y = 0; c.add(hull);
  const tur = new THREE.Group(); tur.position.set(-0.05, 0.7, 0); c.add(tur);
  at(tur, cyl(0.34, 0.4, 0.3, m, 10), 0, 0.15, 0);
  at(tur, cyl(0.045, 0.055, 1.2, m, 8), 0.85, 0.16, 0, 0, 0, Math.PI / 2);
  g.userData.act = (p) => { const d = 0.45 * Math.sin(Math.PI * ease(p)); c.position.x = d; tur.rotation.y = Math.sin(Math.PI * 2 * seg(p, 0.2, 0.8)) * 0.4; };
  return g;
}
// Космическа ракета на площадка — излита малко с пламък и се връща.
export function rocket() {
  const g = new THREE.Group();
  at(g, box(1.6, 0.12, 1.6, col(0x8a8a88, { rough: 0.9 })), 0, 0.06, 0);
  const r = new THREE.Group(); r.position.y = 0.12; g.add(r);
  const white = col(0xeeeeea, { rough: 0.5 }), grey = col(0x8a9a8a, { rough: 0.5 });
  at(r, lathe([[0, 0], [0.18, 0], [0.2, 0.3], [0.2, 2.0], [0.15, 2.3], [0.14, 2.6], [0.1, 2.8], [0, 3.0]], white, 16));
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; const b = new THREE.Group(); b.position.set(Math.sin(a) * 0.26, 0, Math.cos(a) * 0.26); r.add(b); at(b, lathe([[0, 0], [0.12, 0], [0.13, 0.3], [0.1, 1.2], [0.04, 1.4], [0, 1.45]], grey, 10)); }
  at(r, cyl(0.21, 0.21, 0.06, col(0xb8261e), 16), 0, 2.0, 0);
  const fm = new THREE.MeshBasicMaterial({ color: 0xffa030, transparent: true, opacity: 0.9 });
  const fl = new THREE.Mesh(G('rflame', () => new THREE.ConeGeometry(0.35, 1.0, 12).translate(0, -0.5, 0)), fm); fl.rotation.x = Math.PI; fl.rotation.x = 0; fl.scale.y = -1; r.add(fl); fl.visible = false;
  const smoke = sph(0.5, new THREE.MeshStandardMaterial({ color: 0xe8e4dc, transparent: true, opacity: 0, depthWrite: false }), 12, 8); smoke.scale.y = 0.4; at(g, smoke, 0, 0.2, 0);
  g.userData.act = (p) => {
    const up = bump(p, 0.2, 0.95); r.position.y = 0.12 + 0.8 * up; fl.visible = p > 0.1 && p < 0.85; fl.scale.set(1, -(0.6 + Math.sin(p * 60) * 0.1), 1);
    smoke.material.opacity = 0.7 * bump(p, 0.1, 1); smoke.scale.set(1 + 1.5 * p, 0.4, 1 + 1.5 * p);
  };
  return g;
}
// Капсулата „Восток“ (за масата) — топка с антени.
export function capsule() {
  const g = new THREE.Group();
  at(g, cyl(0.16, 0.18, 0.05, IRON(), 16), 0, 0.025, 0);
  const c = new THREE.Group(); c.position.y = 0.22; g.add(c);
  at(c, sph(0.16, col(0x8a8478, { rough: 0.6, metal: 0.4 }), 18, 12));
  at(c, cyl(0.07, 0.07, 0.03, col(0x2a3a4a, { rough: 0.1 }), 14), 0, 0.03, 0.15, Math.PI / 2);
  for (let i = 0; i < 3; i++) at(c, cyl(0.004, 0.004, 0.18, IRON(), 4), Math.sin(i * 2.1) * 0.1, 0.18, Math.cos(i * 2.1) * 0.1, 0.4 * Math.cos(i * 2.1), 0, -0.4 * Math.sin(i * 2.1));
  g.userData.act = (p) => { c.rotation.y = Math.PI * 2 * ease(p); c.position.y = 0.22 + 0.08 * bump(p); };
  return g;
}

// ---------- места и постройки ----------
// Тракийска гробница: могила с каменен вход. При клик вратата се отваря и вътре светва.
export function tomb() {
  const g = new THREE.Group();
  const m = new THREE.Mesh(G('tombMound', () => new THREE.SphereGeometry(1.4, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2)), GRASS()); m.scale.y = 0.55; g.add(m);
  const st = col(0xd8d0c0, { rough: 0.8 });
  at(g, box(0.9, 0.8, 0.5, st), 0, 0.4, 1.2); at(g, box(1.0, 0.12, 0.55, st), 0, 0.85, 1.2);
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.55), new THREE.MeshBasicMaterial({ color: 0x15110c })); inside.position.set(0, 0.3, 1.456); g.add(inside);
  const door = new THREE.Group(); door.position.set(-0.2, 0, 1.47); g.add(door);
  at(door, box(0.4, 0.56, 0.03, col(0xb8b0a0, { rough: 0.9 })), 0.2, 0.3, 0);
  g.userData.act = (p, ctx) => { door.rotation.y = -1.4 * bump(p, 0.05, 0.95); const k = bump(p, 0.2, 0.8); inside.material.color.setRGB(0.08 + 0.6 * k, 0.07 + 0.45 * k, 0.05 + 0.15 * k); };
  return g;
}
// Колиба от клони (хайдушко леговище) или плевня (колхоз).
export function shelter(kind = 'hut') {
  const g = new THREE.Group();
  if (kind === 'barn') {
    const w = col(0x8a4a2a, { rough: 0.9 });
    at(g, box(2.0, 1.0, 1.2, w), 0, 0.5, 0);
    const roof = new THREE.Mesh(G('barnRoof', () => new THREE.CylinderGeometry(0.0001, 0.85, 0.6, 4, 1).rotateY(Math.PI / 4).scale(1.75, 1, 1)), col(0x5a5a5a)); at(g, roof, 0, 1.3, 0); roof.scale.set(1.2, 1, 0.8);
    at(g, box(0.6, 0.7, 0.04, col(0x5a2a1a)), 0, 0.35, 0.62);
    for (let i = 0; i < 3; i++) { const h = cyl(0.18, 0.22, 0.3, col(0xd8b860, { rough: 1 }), 10); at(g, h, -1.3 + 0, 0.15, -0.3 + i * 0.3); }
  } else {
    const br = col(0x5a4a32, { rough: 1 });
    for (let i = 0; i < 9; i++) { const x = -0.8 + i * 0.2; at(g, cyl(0.03, 0.04, 1.4, br, 5), x, 0.55, 0.0, -0.6, 0, 0); }
    at(g, cyl(0.04, 0.04, 1.8, br, 5), 0, 1.1, -0.35, 0, 0, Math.PI / 2);
    for (const s of [-1, 1]) at(g, cyl(0.04, 0.05, 1.2, br, 5), s * 0.85, 0.55, -0.35);
    const leaves = col(0x4a6a2a, { rough: 1 }); for (let i = 0; i < 6; i++) { const l = sph(0.25, leaves, 7, 5); l.scale.y = 0.5; at(g, l, -0.6 + i * 0.24, 0.9 - (i % 2) * 0.1, -0.1); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; at(g, sph(0.07, ROCK(), 6, 4), Math.sin(a) * 0.2, 0.04, 0.8 + Math.cos(a) * 0.2); }
    const all = [...g.children]; const turn = new THREE.Group(); turn.rotation.y = 0.7; all.forEach((o) => turn.add(o)); g.add(turn);
  }
  g.userData.act = (p, ctx) => look(ctx, p);
  return g;
}
// Релси с траверси. camp — релси към лагер: порта и бодлива тел.
export function rails(kind = 'line') {
  const g = new THREE.Group();
  const L = 3.2;
  at(g, box(L, 0.06, 0.9, col(0x8a7a68, { rough: 1 })), 0, 0.03, 0);
  for (let i = 0; i < 14; i++) at(g, box(0.12, 0.05, 0.75, col(0x4a3a2a)), -L / 2 + 0.1 + i * 0.23, 0.08, 0);
  for (const z of [-0.22, 0.22]) at(g, box(L, 0.05, 0.04, IRON()), 0, 0.125, z);
  if (kind === 'camp') {
    const st = col(0x7a4a3a, { rough: 0.9 });
    at(g, box(0.6, 1.4, 1.4, st), 1.3, 0.7, -0.95); at(g, box(0.6, 1.4, 1.4, st), 1.3, 0.7, 0.95); at(g, box(0.6, 0.5, 3.3, st), 1.3, 1.65, 0);
    at(g, box(0.4, 0.5, 0.4, st), 1.3, 2.15, 0);
    for (let i = 0; i < 5; i++) { at(g, cyl(0.03, 0.03, 1.0, col(0x8a8a88), 5), -1.4 + i * 0.6, 0.5, -0.65, 0.15); for (let k = 0; k < 4; k++) at(g, box(0.6, 0.008, 0.008, IRON()), -1.1 + i * 0.6, 0.25 + k * 0.22, -0.6 - k * 0.03); }
  }
  if (kind === 'camp') { const all = [...g.children]; const turn = new THREE.Group(); turn.rotation.y = -0.45; all.forEach((o) => turn.add(o)); g.add(turn); }
  // Вагонетка, която минава по релсите при клик (не излиза извън тях).
  const cart = new THREE.Group(); cart.position.set(-1.1, 0.15, 0); (kind === 'camp' ? g.children[0] : g).add(cart);
  at(cart, box(0.5, 0.25, 0.5, col(0x5a4a3a, { rough: 0.8 })), 0, 0.17, 0);
  for (const x of [-0.17, 0.17]) for (const z of [-0.22, 0.22]) at(cart, cyl(0.07, 0.07, 0.04, IRON(), 10), x, 0.03, z, Math.PI / 2);
  g.userData.act = (p) => { cart.position.x = -1.1 + 1.6 * Math.sin(Math.PI * ease(p)); };
  return g;
}
// Язовирна стена — водата прелива при клик.
export function dam() {
  const g = new THREE.Group();
  const con = col(0xc8c4bc, { rough: 0.8 });
  for (const s of [-1, 1]) { const h = hill(0.9, 1.4, GRASS(), s + 5, 8); h.scale.z = 0.8; at(g, h, s * 1.4, 0, 0); }
  const wall = new THREE.Mesh(G('damWall', () => new THREE.CylinderGeometry(2.2, 2.2, 1.2, 24, 1, true, -0.55, 1.1)), new THREE.MeshStandardMaterial({ color: 0xc8c4bc, roughness: 0.8, side: THREE.DoubleSide }));
  wall.position.set(0, 0.6, -1.6); g.add(wall);
  at(g, box(2.4, 0.08, 0.3, con), 0, 1.22, 0.45);
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), waterMat()); lake.rotation.x = -Math.PI / 2; lake.position.set(0, 1.0, -0.4); g.add(lake);
  const wm = waterMat(); const fall = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 1.15), wm); fall.position.set(0, 0.6, 0.66); fall.rotation.x = -0.2; fall.visible = false; g.add(fall);
  g.userData.act = (p) => { fall.visible = p > 0.08 && p < 0.92; scroll(wm, 0, p * 3); };
  return g;
}
// Барикада от 1848 г.: павета, бъчви, колело и знаме.
export function barricade() {
  const g = new THREE.Group();
  for (let i = 0; i < 22; i++) { const s = box(0.2, 0.12, 0.15, col(0x8a8580, { rough: 0.95 })); at(g, s, -1 + (i % 11) * 0.2, 0.06 + Math.floor(i / 11) * 0.12, (i % 3) * 0.1, 0, i * 0.4); }
  for (const x of [-0.6, 0.5]) at(g, cyl(0.2, 0.2, 0.5, WOOD(), 10), x, 0.45, -0.1, Math.PI / 2 * (x > 0 ? 1 : 0));
  const w = new THREE.Group(); w.position.set(0.1, 0.5, -0.05); w.rotation.set(0.2, 0, 0.3); g.add(w); at(w, tor(0.35, 0.03, WOOD(), Math.PI * 2, 5, 18)); for (let i = 0; i < 6; i++) at(w, box(0.025, 0.68, 0.02, WOOD()), 0, 0, 0, 0, 0, (i * Math.PI) / 6);
  at(g, box(0.9, 0.08, 0.5, DARKWOOD()), -0.2, 0.55, 0.05, 0, 0.3, 0.15);
  at(g, cyl(0.02, 0.02, 1.6, WOOD(), 5), -0.3, 1.0, 0);
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.4, 8, 1).translate(0.3, 0, 0), paint(96, 64, (x, ww, h) => ['#1f3f9a', '#ffffff', '#c0201a'].forEach((c, i) => { x.fillStyle = c; x.fillRect((i * ww) / 3, 0, ww / 3 + 1, h); }), { side: THREE.DoubleSide }));
  cloth.position.set(-0.28, 1.6, 0); g.add(cloth);
  g.userData.act = (p) => { cloth.rotation.y = Math.sin(p * 20) * 0.3 * bump(p, 0, 1); };
  return g;
}
// Път: roman (павиран римски път), asphalt (нов път с маркировка), autobahn (магистрала с две платна).
export function road(kind = 'asphalt') {
  const g = new THREE.Group();
  at(g, box(3.2, 0.04, 1.6, GRASS()), 0, 0.02, 0);
  const W = kind === 'autobahn' ? 1.3 : 0.8;
  const surf = kind === 'roman' ? paint(256, 64, (x, w, h) => { x.fillStyle = '#7a746a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { x.fillStyle = ['#a8a296', '#968f84', '#b4aea2'][i % 3]; x.beginPath(); x.ellipse((i * 29) % w, (i * 17) % h, 10, 7, i, 0, 7); x.fill(); } })
    : paint(256, 64, (x, w, h) => { x.fillStyle = '#3a3c40'; x.fillRect(0, 0, w, h); x.fillStyle = '#f2efe6'; x.fillRect(0, 2, w, 2); x.fillRect(0, h - 4, w, 2); if (kind === 'autobahn') { x.fillStyle = '#8a8c90'; x.fillRect(0, h / 2 - 3, w, 6); } for (let i = 0; i < w; i += 32) { x.fillStyle = '#f2efe6'; x.fillRect(i, kind === 'autobahn' ? h / 4 : h / 2 - 1, 16, 2); if (kind === 'autobahn') x.fillRect(i, (3 * h) / 4, 16, 2); } });
  const r = new THREE.Mesh(new THREE.PlaneGeometry(3.2, W), surf); r.rotation.x = -Math.PI / 2; r.position.y = 0.045; g.add(r);
  if (kind === 'roman') for (const s of [-1, 1]) at(g, box(3.2, 0.08, 0.08, STONE()), 0, 0.06, s * (W / 2 + 0.04));
  const car = new THREE.Group(); g.add(car);
  if (kind !== 'roman') { at(car, box(0.4, 0.14, 0.2, col(kind === 'autobahn' ? 0x3a4a6a : 0x2a62c8, { metal: 0.4, rough: 0.4 })), 0, 0.14, 0); at(car, box(0.22, 0.1, 0.18, col(0x9fc3d8, { rough: 0.1 })), -0.03, 0.26, 0); for (const x of [-0.13, 0.13]) for (const z of [-0.1, 0.1]) at(car, cyl(0.05, 0.05, 0.04, col(0x1a1a1a), 10), x, 0.06, z, Math.PI / 2); }
  else { at(car, box(0.36, 0.2, 0.26, WOOD()), 0, 0.24, 0); for (const z of [-0.15, 0.15]) at(car, tor(0.12, 0.02, WOOD()), 0, 0.12, z); }
  car.position.set(-1.3, 0.045, kind === 'autobahn' ? 0.3 : 0.12);
  g.userData.act = (p) => { car.position.x = -1.3 + 2.6 * Math.sin(Math.PI * ease(p)); };
  return g;
}
// Камбана на дървена рамка: liberty (с пукнатина) или monastery.
export function bell(kind = 'monastery') {
  const g = new THREE.Group();
  for (const x of [-0.55, 0.55]) at(g, box(0.12, 1.7, 0.12, DARKWOOD()), x, 0.85, 0);
  at(g, box(1.3, 0.14, 0.16, DARKWOOD()), 0, 1.72, 0);
  const b = new THREE.Group(); b.position.y = 1.62; g.add(b);
  const m = kind === 'liberty' ? col(0x6a5a3a, { metal: 0.7, rough: 0.4 }) : BRONZE();
  at(b, lathe([[0, 0], [0.12, 0], [0.18, -0.15], [0.24, -0.5], [0.34, -0.72], [0.36, -0.76], [0, -0.76]], m, 22));
  at(b, sph(0.06, m, 8, 6), 0, -0.72, 0);
  if (kind === 'liberty') { const crack = box(0.02, 0.4, 0.01, col(0x1a1a1a)); at(b, crack, 0.04, -0.45, 0.29, 0.25, 0, 0.1); }
  const rings = [0, 1, 2].map(() => { const r = tor(0.4, 0.008, new THREE.MeshBasicMaterial({ color: 0xc89a3a, transparent: true, opacity: 0, depthWrite: false })); r.rotation.x = Math.PI / 2; g.add(r); return r; });
  g.userData.act = (p) => { b.rotation.z = Math.sin(p * Math.PI * 4) * 0.35 * bump(p, 0, 1); rings.forEach((r, i) => { const k = (p * 2 + i / 3) % 1; r.scale.setScalar(0.6 + k * 1.8); r.position.y = 1.2; r.material.opacity = (1 - k) * 0.7 * bump(p, 0.05, 1); }); };
  return g;
}
// Сцена с червена завеса, която се отваря. opera — със златна рамка.
export function stage(kind = 'theatre') {
  const g = new THREE.Group();
  at(g, box(2.6, 0.4, 1.4, WOOD()), 0, 0.2, 0);
  const frame = kind === 'opera' ? col(0xc8a03a, { metal: 0.6, rough: 0.4 }) : DARKWOOD();
  for (const s of [-1, 1]) at(g, box(0.16, 1.9, 0.16, frame), s * 1.25, 1.15, 0.6);
  at(g, box(2.66, 0.3, 0.18, frame), 0, 2.1, 0.6);
  const back = paint(128, 96, (x, w, h) => { x.fillStyle = '#5a7aa8'; x.fillRect(0, 0, w, h); x.fillStyle = '#6a9a5a'; x.fillRect(0, h * 0.6, w, h * 0.4); x.fillStyle = '#e8c860'; x.beginPath(); x.arc(w * 0.7, h * 0.3, 10, 0, 7); x.fill(); });
  at(g, new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.6), back), 0, 1.2, -0.65);
  const red = col(0xa8161e, { rough: 0.8, side: THREE.DoubleSide });
  const cur = [-1, 1].map((s) => { const c = new THREE.Group(); c.position.set(s * 1.17, 0.4, 0.5); g.add(c); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.17, 1.55, 6, 1).translate(-s * 0.585, 0.775, 0), red); c.add(m); return c; });
  const actors = [[-0.4, 0x2a62c8], [0.4, 0xc0402a]].map(([x, c]) => { const a = new THREE.Group(); a.position.set(x, 0.4, 0); g.add(a); at(a, cyl(0.1, 0.14, 0.5, col(c), 8), 0, 0.25, 0); at(a, sph(0.09, col(0xe0b08a), 10, 8), 0, 0.6, 0); return a; });
  g.userData.act = (p) => { const k = ease(seg(p, 0.05, 0.3)) * (1 - ease(seg(p, 0.8, 1))); cur.forEach((c) => { c.scale.x = 1 - 0.8 * k; }); actors.forEach((a, i) => { a.rotation.y = Math.sin(p * 10 + i) * 0.4 * k; }); };
  return g;
}
// Килия: стени, легло и решетка на прозореца.
export function cell() {
  const g = new THREE.Group();
  const wall = col(0xb8b2a6, { rough: 0.95 });
  at(g, box(2.2, 0.04, 1.6, col(0x8a8680, { rough: 1 })), 0, 0.02, 0);
  at(g, box(2.2, 1.6, 0.1, wall), 0, 0.8, -0.75); at(g, box(0.1, 1.6, 1.6, wall), -1.05, 0.8, 0);
  at(g, box(0.5, 0.4, 0.02, col(0x8fb8d8)), 0.4, 1.15, -0.69);
  for (let i = 0; i < 5; i++) at(g, cyl(0.012, 0.012, 0.42, IRON(), 5), 0.2 + i * 0.1, 1.15, -0.67);
  at(g, box(1.0, 0.08, 0.5, col(0x6a6e74)), -0.4, 0.3, -0.4); at(g, box(1.0, 0.05, 0.5, col(0xd8d4c8)), -0.4, 0.36, -0.4);
  const light = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.8), new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: 0, depthWrite: false })); light.rotation.x = -Math.PI / 2; light.position.set(0.4, 0.05, -0.2); g.add(light);
  g.userData.act = (p, ctx) => { look(ctx, p); light.material.opacity = 0.5 * bump(p); };
  return g;
}
// Троянският кон: дървен кон на колела. При клик се търкаля напред.
export function trojanHorse() {
  const g = new THREE.Group(); const c = new THREE.Group(); g.add(c);
  const w = col(0x9a6a3a, { rough: 0.85 });
  at(c, box(1.6, 0.12, 0.7, DARKWOOD()), 0, 0.3, 0);
  const wheels = []; for (const x of [-0.6, 0.6]) for (const z of [-0.38, 0.38]) { const wh = new THREE.Group(); wh.position.set(x, 0.2, z); c.add(wh); at(wh, cyl(0.2, 0.2, 0.06, DARKWOOD(), 12), 0, 0, 0, Math.PI / 2); wheels.push(wh); }
  const body = sph(0.4, w, 12, 8); body.scale.set(1.6, 0.8, 0.8); at(c, body, 0, 1.2, 0);
  for (const [x, z] of [[-0.45, -0.2], [-0.45, 0.2], [0.45, -0.2], [0.45, 0.2]]) at(c, cyl(0.08, 0.07, 0.75, w, 6), x, 0.72, z);
  at(c, cyl(0.16, 0.22, 0.7, w, 8), 0.65, 1.55, 0, 0, 0, -0.6);
  const head = box(0.45, 0.22, 0.24, w); at(c, head, 0.95, 1.85, 0, 0, 0, -0.3);
  for (const z of [-0.08, 0.08]) at(c, new THREE.Mesh(G('hEar', () => new THREE.ConeGeometry(0.04, 0.14, 5)), w), 0.82, 2.0, z);
  at(c, cyl(0.03, 0.06, 0.5, col(0x5a3a1a), 5), -0.75, 1.0, 0, 0, 0, -0.4);
  g.userData.act = (p) => { const d = 0.45 * Math.sin(Math.PI * ease(p)); c.position.x = d; wheels.forEach((wh) => { wh.rotation.z = -d * 5; }); };
  return g;
}
// Музейна витрина със стъкло и находки.
export function vitrine() {
  const g = new THREE.Group();
  at(g, box(1.2, 0.8, 0.6, col(0x8a6a4a, { rough: 0.7 })), 0, 0.4, 0);
  at(g, box(1.16, 0.02, 0.56, col(0xf2eee4, { rough: 0.9 })), 0, 0.81, 0);   // светло дъно, за да личат находките
  const glass = new THREE.MeshStandardMaterial({ color: 0xcfe6f0, transparent: true, opacity: 0.3, roughness: 0.05, metalness: 0.1, depthWrite: false });
  at(g, box(1.2, 0.6, 0.6, glass), 0, 1.1, 0);
  // Метална рамка по ръбовете на стъклото и табелка отпред — така витрината се познава като витрина.
  const fr = col(0x9a9ea4, { metal: 0.7, rough: 0.35 });
  for (const x of [-0.6, 0.6]) for (const z of [-0.3, 0.3]) at(g, box(0.025, 0.6, 0.025, fr), x, 1.1, z);
  for (const y of [0.8, 1.4]) { for (const z of [-0.3, 0.3]) at(g, box(1.22, 0.025, 0.025, fr), 0, y, z); for (const x of [-0.6, 0.6]) at(g, box(0.025, 0.025, 0.62, fr), x, y, 0); }
  const tag = paint(128, 32, (x, w, h) => { x.fillStyle = '#f4f1e6'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2a2a'; x.font = 'bold 20px Georgia'; x.textAlign = 'center'; x.fillText('МУЗЕЙ', w / 2, 23); });
  at(g, box(0.34, 0.09, 0.01, tag), 0, 0.6, 0.305);
  const finds = new THREE.Group(); finds.position.y = 0.8; g.add(finds);
  at(finds, lathe([[0, 0], [0.08, 0], [0.12, 0.1], [0.08, 0.25], [0.05, 0.3], [0, 0.3]], col(0xb8703f, { rough: 0.8 }), 14), -0.35, 0, 0);
  const coin = cyl(0.07, 0.07, 0.015, GOLD(), 16); at(finds, coin, 0, 0.09, 0.05, Math.PI / 2 - 0.4);
  const blade = box(0.3, 0.02, 0.05, col(0x6a5a4a, { metal: 0.5 })); at(finds, blade, 0.33, 0.02, 0, 0, 0.4);
  const light = new THREE.PointLight(0xfff2d0, 0, 2); light.position.set(0, 1.35, 0.2); g.add(light);
  g.userData.act = (p, ctx) => { look(ctx, p); light.intensity = 2 * bump(p); coin.rotation.z = p * Math.PI * 2; };
  return g;
}
// Летва за скок на височина — летвата трепти, когато я докосне скачач.
export function highJump() {
  const g = new THREE.Group();
  const blue = col(0x2a62c8, { rough: 0.6 });
  at(g, box(2.4, 0.3, 1.4, blue), 0, 0.15, -0.9);
  for (const x of [-1.0, 1.0]) { at(g, cyl(0.12, 0.14, 0.04, IRON(), 12), x, 0.02, 0.2); at(g, cyl(0.025, 0.025, 2.4, col(0xe8e8e4, { metal: 0.3 }), 6), x, 1.22, 0.2); }
  const bar = new THREE.Group(); bar.position.set(0, 2.09, 0.2); g.add(bar);
  for (let i = 0; i < 8; i++) at(bar, cyl(0.02, 0.02, 0.25, col(i % 2 ? 0xd0201a : 0xf2f2ee), 6), -0.875 + i * 0.25, 0, 0, 0, 0, Math.PI / 2);
  g.userData.act = (p) => { bar.position.y = 2.09 + Math.sin(p * Math.PI * 10) * 0.05 * (1 - p); bar.rotation.z = Math.sin(p * Math.PI * 8) * 0.03 * (1 - p); };
  return g;
}
// Манекен с дреха: folk (народна носия), toga (тога на патриций), cassock (расо), redshirt (червената риза на Гарибалди).
export function garment(kind = 'folk') {
  const g = new THREE.Group();
  at(g, cyl(0.2, 0.24, 0.05, DARKWOOD(), 16), 0, 0.025, 0); at(g, cyl(0.025, 0.025, 0.5, DARKWOOD(), 8), 0, 0.3, 0);
  const d = new THREE.Group(); d.position.y = 0.5; g.add(d);
  const tex = {
    folk: (x, w, h) => { x.fillStyle = '#f6f2e8'; x.fillRect(0, 0, w, h); x.fillStyle = '#1e1e22'; x.fillRect(0, h * 0.35, w, h * 0.65); x.fillStyle = '#c0201a'; x.fillRect(w * 0.35, h * 0.35, w * 0.3, h * 0.65); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#e8b82a' : '#c0201a'; x.fillRect(0, h * 0.06 + i * 4, w, 3); } x.fillStyle = '#c8a03a'; x.fillRect(0, h * 0.33, w, h * 0.04); },
    toga: (x, w, h) => { x.fillStyle = '#f2efe6'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(0,0,0,0.12)'; x.lineWidth = 4; for (let i = 0; i < 10; i++) { x.beginPath(); x.moveTo(i * 30, 0); x.quadraticCurveTo(i * 30 + 40, h / 2, i * 30 - 10, h); x.stroke(); } x.fillStyle = '#6a1e6a'; x.fillRect(w * 0.2, 0, 14, h); },
    cassock: (x, w, h) => { x.fillStyle = '#6a4a2e'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8c8a0'; x.fillRect(0, h * 0.4, w, 6); },
    redshirt: (x, w, h) => { x.fillStyle = '#c0201a'; x.fillRect(0, 0, w, h * 0.5); x.fillStyle = '#5a6a8a'; x.fillRect(0, h * 0.5, w, h * 0.5); x.fillStyle = '#1e1e22'; x.fillRect(0, h * 0.48, w, h * 0.04); x.fillStyle = '#f2efe6'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(w * 0.75, h * 0.1 + i * 25, 3, 0, 7); x.fill(); } },
  }[kind];
  const m = paint(256, 256, tex, { side: THREE.DoubleSide });
  const long = kind === 'cassock' || kind === 'toga' || kind === 'folk';
  const body = lathe(long ? [[0.0, 0.0], [0.26, 0.0], [0.22, 0.4], [0.17, 0.72], [0.2, 0.92], [0.22, 1.08], [0.1, 1.18], [0.06, 1.22], [0, 1.22]]
    : [[0.0, 0.6], [0.2, 0.6], [0.17, 0.75], [0.2, 0.92], [0.22, 1.08], [0.1, 1.18], [0.06, 1.22], [0, 1.22]], m, 22);
  d.add(body); if (!long) at(d, cyl(0.025, 0.025, 0.6, DARKWOOD(), 8), 0, 0.3, 0);
  for (const s of [-1, 1]) { const arm = cyl(0.06, 0.05, 0.5, m, 8); at(d, arm, s * 0.25, 0.85, 0, 0, 0, s * 0.25); }
  at(d, sph(0.09, col(0xd8cfc0, { rough: 0.8 }), 10, 8), 0, 1.32, 0);
  g.userData.act = (p) => { d.rotation.y = Math.PI * 2 * ease(p); };
  return g;
}
// Ограда от бодлива тел на колове — телта трепти при клик.
export function barbedWire() {
  const g = new THREE.Group();
  at(g, box(3.0, 0.04, 0.8, col(0x8a7a5a, { rough: 1 })), 0, 0.02, 0);
  const wood = col(0x6a5a44, { rough: 0.95 }), wire = col(0x5a5e64, { metal: 0.7, rough: 0.4 });
  for (let i = 0; i < 5; i++) at(g, cyl(0.04, 0.05, 1.5, wood, 6), -1.3 + i * 0.65, 0.75, 0);
  const wires = [];
  for (let k = 0; k < 5; k++) {
    const w = new THREE.Group(); w.position.y = 0.25 + k * 0.28; g.add(w); wires.push(w);
    at(w, box(2.6, 0.012, 0.012, wire));
    for (let i = 0; i < 26; i++) at(w, box(0.012, 0.05, 0.012, wire), -1.25 + i * 0.1, 0, 0, 0.8, 0, 0.8);
  }
  g.userData.act = (p) => wires.forEach((w, k) => { w.position.z = Math.sin(p * 40 + k) * 0.02 * bump(p, 0, 1); });
  return g;
}

// ---------- стъпка 3: места на събития ----------
// Йерусалим: крепостна стена с порта, а зад нея сгради и златен купол. При клик над стената се вдига знаме с червен кръст.
export function domeCity() {
  const g = new THREE.Group();
  const wall = col(0xd8c8a0, { rough: 0.95 }), white = col(0xeee6d4, { rough: 0.9 });
  at(g, box(2.4, 0.6, 0.25, wall), 0, 0.3, 0.4);
  for (let i = 0; i < 12; i++) at(g, box(0.12, 0.1, 0.25, wall), -1.13 + i * 0.205, 0.65, 0.4);
  for (const x of [-1.15, 1.15]) at(g, box(0.35, 0.85, 0.35, wall), x, 0.425, 0.4);
  at(g, box(0.3, 0.38, 0.02, col(0x3a2a1e)), 0.5, 0.19, 0.53);
  for (const [x, z, w, h] of [[-0.8, -0.2, 0.4, 0.8], [-0.35, -0.45, 0.35, 0.95], [0.8, -0.3, 0.45, 0.85], [0.95, 0.05, 0.3, 0.7]]) at(g, box(w, h, 0.35, white), x, h / 2, z);
  const oct = cyl(0.42, 0.42, 0.9, col(0x3f6fb0, { rough: 0.6 }), 8); at(g, oct, 0.15, 0.45, -0.2);
  at(g, cyl(0.26, 0.26, 0.2, white, 16), 0.15, 1.0, -0.2);
  at(g, new THREE.Mesh(G('goldDome', () => new THREE.SphereGeometry(0.27, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2)), GOLD()), 0.15, 1.1, -0.2);
  const pole = new THREE.Group(); pole.position.set(-0.4, 0.7, 0.4); g.add(pole);
  at(pole, cyl(0.015, 0.015, 0.9, WOOD(), 6), 0, 0.45, 0);
  const cloth = flagCloth('crusader', 0.5, 0.33); cloth.position.set(0.015, 0.7, 0); pole.add(cloth);
  pole.scale.y = 0.001; pole.visible = false;
  g.userData.act = (p, ctx) => { look(ctx, p); const k = ease(seg(p, 0.15, 0.55)) * (1 - ease(seg(p, 0.85, 1))); pole.visible = k > 0.01; pole.scale.y = Math.max(0.001, k); cloth.userData.wave(p * 8, 1); };
  return g;
}
// Санкт Петербург: дълга жълта сграда със златен шпил на брега на река. При клик по реката минава кораб.
export function spireCity() {
  const g = new THREE.Group();
  at(g, box(2.6, 0.03, 0.6, col(0x4f86b8, { rough: 0.3, metal: 0.1 })), 0, 0.015, 0.45);
  const yellow = paint(256, 64, (x, w, h) => { x.fillStyle = '#e8c860'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; for (let i = 0; i < 14; i++) { x.fillRect(8 + i * 18, 18, 10, 26); } x.fillRect(0, 0, w, 5); x.fillRect(0, h - 6, w, 6); });
  at(g, box(1.8, 0.45, 0.4, yellow), -0.2, 0.225, -0.3);
  at(g, box(1.84, 0.04, 0.44, col(0x7a8a7a)), -0.2, 0.47, -0.3);
  const tower = col(0xe8c860, { rough: 0.8 });
  at(g, box(0.34, 0.75, 0.34, tower), 0.85, 0.375, -0.3); at(g, box(0.26, 0.3, 0.26, tower), 0.85, 0.9, -0.3);
  at(g, cyl(0.1, 0.13, 0.25, GOLD(), 8), 0.85, 1.17, -0.3);
  const sp = new THREE.Mesh(G('spire', () => new THREE.ConeGeometry(0.06, 1.1, 8)), GOLD()); at(g, sp, 0.85, 1.84, -0.3);
  at(g, box(0.01, 0.12, 0.01, GOLD()), 0.85, 2.44, -0.3);
  const boat = new THREE.Group(); boat.position.set(-1.1, 0.03, 0.45); g.add(boat);
  at(boat, box(0.4, 0.08, 0.13, WOOD()), 0, 0.04, 0); at(boat, cyl(0.01, 0.01, 0.4, DARKWOOD(), 5), 0, 0.28, 0);
  const sail = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.26), col(0xf4f1e6, { rough: 0.9, side: THREE.DoubleSide })); at(boat, sail, 0.0, 0.3, 0, 0, -0.8);
  g.userData.act = (p) => { boat.position.x = -1.1 + 2.2 * ease(seg(p, 0.05, 0.9)) * (p < 0.97 ? 1 : 0); };
  return g;
}
// Огледалната зала във Версай: стена с огледала в позлатени рамки и полилеи. При клик огледалата проблясват едно след друго.
export function mirrorHall() {
  const g = new THREE.Group();
  at(g, box(2.4, 0.04, 1.0, col(0x8a5a32, { rough: 0.6 })), 0, 0.02, 0);
  at(g, box(2.4, 1.3, 0.1, col(0xf2e8d0, { rough: 0.8 })), 0, 0.67, -0.45);
  const mirrors = [];
  for (let i = 0; i < 7; i++) {
    const x = -1.02 + i * 0.34;
    at(g, box(0.26, 0.9, 0.03, GOLD()), x, 0.62, -0.39);
    const m = col(0xd6e6f0, { rough: 0.15, metal: 0.25 }); m.emissive = new THREE.Color(0xfff2c0); m.emissiveIntensity = 0; mirrors.push(m);
    at(g, box(0.21, 0.84, 0.01, m), x, 0.62, -0.37);
  }
  for (const x of [-0.6, 0.6]) {
    const ch = new THREE.Group(); ch.position.set(x, 1.15, 0.0); g.add(ch);
    at(ch, cyl(0.004, 0.004, 0.3, GOLD(), 4), 0, 0.15, 0); at(ch, tor(0.12, 0.012, GOLD(), Math.PI * 2, 6, 18), 0, 0, 0, Math.PI / 2);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; at(ch, sph(0.02, col(0xfff6d8, { rough: 0.2 }), 6, 4), Math.cos(a) * 0.12, 0.03, Math.sin(a) * 0.12); }
  }
  g.userData.act = (p, ctx) => { look(ctx, p); mirrors.forEach((m, i) => { m.emissiveIntensity = 0.9 * bump(p, 0.05 + i * 0.08, 0.35 + i * 0.08); }); };
  return g;
}
// Опакован обект (Кристо): голяма форма, покрита със сребрист плат и вързана с въжета. При клик платът се издува от вятъра.
export function wrapped() {
  const g = new THREE.Group();
  const cloth = col(0xd4d6d8, { rough: 0.55, metal: 0.25 }), rope = col(0x3a5a8a, { rough: 0.8 });
  const body = new THREE.Group(); g.add(body);
  at(body, box(1.3, 0.9, 0.8, cloth), 0, 0.45, 0);
  const roof = shapeMesh([[-0.68, 0], [0.68, 0], [0, 0.45]], 0.8, cloth, 0.03); at(body, roof, 0, 0.9, -0.4);
  for (let i = 0; i < 9; i++) at(body, box(0.03, 0.88, 0.82, col(0xc4c6c8, { rough: 0.6, metal: 0.2 })), -0.6 + i * 0.15, 0.45, 0);
  for (const y of [0.25, 0.55, 0.85]) at(body, box(1.34, 0.025, 0.84, rope), 0, y, 0);
  for (const x of [-0.4, 0, 0.4]) at(body, box(0.025, 0.92, 0.84, rope), x, 0.45, 0);
  g.userData.act = (p) => { const k = bump(p, 0, 1); body.scale.set(1 + 0.04 * k * Math.sin(p * 20), 1 + 0.03 * k, 1 + 0.05 * k * Math.sin(p * 17 + 1)); };
  return g;
}
// Трибуна за митинг: стъпала, катедра, червени платна и два прожектора. При клик лъчите на прожекторите се местят.
export function tribune() {
  const g = new THREE.Group();
  const st = col(0xb8b2a6, { rough: 0.9 });
  for (let i = 0; i < 3; i++) at(g, box(1.6 - i * 0.3, 0.18, 0.9 - i * 0.2, st), 0, 0.09 + i * 0.18, -i * 0.06);
  at(g, box(0.4, 0.4, 0.25, DARKWOOD()), 0, 0.74, 0.0);
  for (const x of [-0.6, 0.6]) { at(g, cyl(0.02, 0.02, 1.6, IRON(), 6), x, 0.8, -0.4); at(g, box(0.35, 0.9, 0.015, col(0xb0181e, { rough: 0.8 })), x, 1.1, -0.38); }
  const beams = [];
  for (const s of [-1, 1]) {
    const L = new THREE.Group(); L.position.set(s * 1.05, 0, 0.2); g.add(L);
    at(L, cyl(0.03, 0.04, 0.6, IRON(), 6), 0, 0.3, 0);
    const head = new THREE.Group(); head.position.y = 0.65; L.add(head);
    at(head, cyl(0.1, 0.08, 0.16, IRON(), 12), 0, 0, 0, 0.3);
    const bm = new THREE.MeshBasicMaterial({ color: 0xfff4c0, transparent: true, opacity: 0.18, depthWrite: false });
    const beam = new THREE.Mesh(G('beam', () => { const c = new THREE.ConeGeometry(0.35, 2.4, 14, 1, true); c.translate(0, -1.2, 0); return c; }), bm);
    beam.rotation.x = Math.PI; head.add(beam); head.rotation.z = -s * 0.25; beams.push([head, bm, s]);
  }
  g.userData.act = (p) => beams.forEach(([h, m, s]) => { h.rotation.z = -s * (0.25 + 0.4 * Math.sin(p * Math.PI * 3) * bump(p, 0, 1)); m.opacity = 0.18 + 0.25 * bump(p, 0, 1); });
  return g;
}
// Окоп от Първата световна война: насип от торби с пясък, дъски и бодлива тел отпред. При клик над окопа се вдига сигнална ракета.
export function trench() {
  const g = new THREE.Group();
  at(g, box(2.4, 0.06, 1.2, EARTH()), 0, 0.03, 0);
  at(g, box(2.2, 0.02, 0.35, col(0x3a2a1a, { rough: 1 })), 0, 0.065, -0.1);
  for (let i = 0; i < 10; i++) at(g, box(0.2, 0.02, 0.3, WOOD()), -1.0 + i * 0.22, 0.08, -0.1);
  const bag = col(0xc8b48a, { rough: 1 });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - r; i++) { const b = sph(0.14, bag, 8, 6); b.scale.set(1, 0.6, 0.7); at(g, b, -0.96 + r * 0.12 + i * 0.24, 0.12 + r * 0.12, 0.18); }
  for (let i = 0; i < 5; i++) { const x = -1.0 + i * 0.5; at(g, cyl(0.02, 0.02, 0.45, WOOD(), 5), x, 0.25, 0.5); }
  for (const y of [0.2, 0.32, 0.44]) at(g, cyl(0.006, 0.006, 2.0, IRON(), 4), 0, y, 0.5, 0, 0, Math.PI / 2);
  for (let i = 0; i < 4; i++) at(g, tor(0.1, 0.005, IRON(), Math.PI * 2, 4, 10), -0.75 + i * 0.5, 0.32, 0.5, 0, Math.PI / 2, 0);
  const flare = sph(0.06, new THREE.MeshBasicMaterial({ color: 0xffe080 }), 8, 6); flare.visible = false; g.add(flare);
  g.userData.act = (p) => { flare.visible = p > 0.08 && p < 0.92; const k = seg(p, 0.08, 0.92); flare.position.set(-0.3 + 0.8 * k, 0.3 + 2.0 * Math.sin(Math.PI * k), -0.1); };
  return g;
}
// Портите на корабостроителницата в Гданск: тухлени стълбове, желязна врата, транспарант и кран отзад. При клик портите се отварят.
export function shipyardGate() {
  const g = new THREE.Group();
  const brick = col(0x9a4a32, { rough: 0.9 });
  for (const x of [-0.95, 0.95]) at(g, box(0.3, 1.2, 0.3, brick), x, 0.6, 0);
  const ban = paint(512, 64, (x, w, h) => { x.fillStyle = '#f4f1e6'; x.fillRect(0, 0, w, h); x.fillStyle = '#c0201a'; x.font = 'bold 40px Arial'; x.textAlign = 'center'; x.fillText('СТАЧКА', w / 2, 46); });
  at(g, box(2.2, 0.18, 0.04, ban), 0, 1.3, 0.0);
  const leaves = [-1, 1].map((s) => {
    const L = new THREE.Group(); L.position.set(s * 0.8, 0, 0); g.add(L);
    const steel = col(0x3a5a4a, { metal: 0.5, rough: 0.5 });
    at(L, box(0.8, 0.05, 0.04, steel), -s * 0.4, 0.15, 0); at(L, box(0.8, 0.05, 0.04, steel), -s * 0.4, 0.95, 0);
    for (let i = 0; i < 7; i++) at(L, box(0.03, 0.85, 0.03, steel), -s * (0.06 + i * 0.115), 0.55, 0);
    return [L, s];
  });
  const fl = [0xd0201a, 0xf2efe6, 0xe8c040];
  for (let i = 0; i < 10; i++) at(g, sph(0.05, col(fl[i % 3], { rough: 0.8 }), 6, 4), -1.05 + (i % 5) * 0.06 + (i > 4 ? 1.85 : 0), 0.06, 0.25);
  const crane = new THREE.Group(); crane.position.set(0.9, 0, -0.9); g.add(crane);
  const cy = col(0x2a4a7a, { metal: 0.4 });
  at(crane, box(0.12, 2.2, 0.12, cy), 0, 1.1, 0); at(crane, box(1.4, 0.08, 0.08, cy), -0.4, 2.2, 0); at(crane, cyl(0.006, 0.006, 0.8, IRON(), 4), -0.95, 1.8, 0);
  g.userData.act = (p, ctx) => { look(ctx, p); const k = ease(seg(p, 0.1, 0.45)) * (1 - ease(seg(p, 0.7, 0.95))); leaves.forEach(([L, s]) => { L.rotation.y = s * 1.3 * k; }); };
  return g;
}

// ---------- сгради и паметници, които трябва да се различават една от друга ----------
const MARBLE = () => col(0xece6d8, { rough: 0.7 });
const GLASS = () => col(0x7fa8c8, { rough: 0.15, metal: 0.4 });
// Знаме на ЕС (без чужди файлове).
function euCloth(w = 0.5, h = 0.34) {
  const m = paint(150, 100, (x, W, H) => { x.fillStyle = '#003399'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffcc00'; for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; star(x, W / 2 + Math.cos(a) * H * 0.33, H / 2 + Math.sin(a) * H * 0.33, H * 0.055); } }, { side: THREE.DoubleSide });
  const geo = new THREE.PlaneGeometry(w, h); geo.translate(w / 2, 0, 0);
  return new THREE.Mesh(geo, m);
}
// Колона с надпис, който се чете при клик (редовете светват отгоре надолу).
// kind: greek — гръцки (Омуртаг); cyrillic — старобългарски (Иван Асен II, 1230 г.); latin — римски пътен камък.
const SCRIPTS = {
  greek: { text: 'ΚΑΝΑΣΥΒΙΓΙ ΩΜΟΡΤΑΓ ΙΣ ΤΟΝ ΠΑΛΕΟΝ ΟΙΚΟΝ ΑΥΤΟΥ ΜΕΝΟΝ ΕΠΗΙΣΕΝ ΥΠΕΡΦΗΜΟΝ ΟΙΚΟΝ ΙΣ ΤΟΝ ΔΑΝΟΥΒΙΝ', stone: '#e6dcc6', ink: '#5b4c38', h: 1.0 },
  cyrillic: { text: 'ВЪ ЛѢТО ҂ЅѰЛИ ИНДИКТА Г АЗЪ ІѠАННЪ АСѢНЬ ВЪ ХРИСТА БОГА ВѢРЕНЪ ЦРЬ И САМОДРЪЖЬЦЬ БЛЪГАРОМЪ СЫНЪ СТАРААГО АСѢНЯ ЦРѢ', stone: '#ddd6c8', ink: '#4a3a2a', h: 1.0 },
  latin: { text: 'IMP CAESARI DIVI F AVGVSTO PONT MAX TRIB POT VIAM MVNIVIT M P XII', stone: '#cfc6b4', ink: '#4a4030', h: 0.8 },
};
export function inscribed(kind = 'greek') {
  const s = SCRIPTS[kind] || SCRIPTS.greek, g = new THREE.Group();
  const words = s.text.split(' '), rows = [];
  for (let i = 0; i < words.length; i += 2) rows.push(words.slice(i, i + 2).join(' '));
  const draw = (k) => (x, w, h) => {
    x.fillStyle = s.stone; x.fillRect(0, 0, w, h);
    x.font = 'bold 26px serif'; x.textAlign = 'center';
    const lit = Math.floor(k * (rows.length + 1));
    rows.forEach((t, i) => {
      const y = 34 + i * (h - 40) / rows.length;
      for (const cx of [w * 0.25, w * 0.75]) {   // надписът се вижда отпред, както и да е завъртяна колоната
        if (i < lit) { x.fillStyle = 'rgba(255,210,90,0.75)'; x.fillRect(cx - w * 0.24, y - 24, w * 0.48, 32); }
        x.fillStyle = s.ink; x.fillText(t, cx, y);
      }
    });
  };
  const m = paint(512, 320, draw(0), { rough: 0.85 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, s.h, 20), m); shaft.position.y = 0.12 + s.h / 2; shaft.rotation.y = -Math.PI / 2; g.add(shaft);
  at(g, box(0.34, 0.12, 0.34, col(0xb8b0a0, { rough: 0.9 })), 0, 0.06, 0);
  if (kind !== 'latin') at(g, box(0.3, 0.07, 0.3, col(0xe9dcc0, { rough: 0.8 })), 0, 0.12 + s.h + 0.035, 0);
  g.userData.act = (p) => m.userData.redraw(draw(p < 0.97 ? ease(seg(p, 0.05, 0.9)) : 0));
  return g;
}
// Райхстагът в Берлин: портик с шест колони, четири ъглови кули и стъклен купол. При клик камерата го приближава.
export function reichstag() {
  const g = new THREE.Group();
  const st = col(0xb8ad94, { rough: 0.9 }), dark = col(0x6a6455, { rough: 0.9 });
  at(g, box(3.0, 0.15, 1.5, dark), 0, 0.075, 0);
  at(g, box(2.6, 1.0, 1.2, st), 0, 0.65, -0.05);
  for (const x of [-1.15, 1.15]) for (const z of [-0.5, 0.45]) at(g, box(0.42, 1.35, 0.42, st), x, 0.82, z);   // ъглови кули
  for (const x of [-1.15, 1.15]) for (const z of [-0.5, 0.45]) at(g, box(0.46, 0.08, 0.46, dark), x, 1.53, z);
  for (let i = 0; i < 6; i++) at(g, cyl(0.06, 0.07, 0.85, MARBLE(), 12), -0.55 + i * 0.22, 0.6, 0.62);   // колони на входа
  at(g, box(1.4, 0.14, 0.3, st), 0, 1.09, 0.6);
  const ped = shapeMesh([[-0.72, 0], [0.72, 0], [0, 0.28]], 0.28, st); ped.position.set(0, 1.16, 0.6); g.add(ped);
  for (let i = 0; i < 4; i++) at(g, box(1.5 - i * 0.1, 0.06, 0.12, dark), 0, 0.18 + i * 0.06, 0.95 - i * 0.1);   // стъпала
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) at(g, box(0.1, 0.18, 0.02, dark), -0.9 + i * 0.36, 0.45 + r * 0.38, 0.555);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), GLASS()); dome.position.y = 1.15; g.add(dome);
  for (let i = 0; i < 8; i++) at(g, box(0.015, 0.44, 0.015, IRON()), Math.cos(i * 0.785) * 0.3, 1.33, Math.sin(i * 0.785) * 0.3, 0, -i * 0.785, 0.7);
  g.userData.act = (p, ctx) => look(ctx, p);
  return g;
}
// Борсата и банката (1929 г.). exchange — фасада с колони и табло, на което линията пада; bank — малка банка
// със затворена врата и табела „ЗАТВОРЕНО“, която се люлее.
export function finance(kind = 'exchange') {
  const g = new THREE.Group();
  if (kind === 'exchange') {
    const st = MARBLE();
    at(g, box(2.4, 0.15, 1.2, col(0x9a9486)), 0, 0.075, 0);
    at(g, box(2.2, 1.6, 0.9, col(0xd8d0bf, { rough: 0.85 })), 0, 0.95, -0.15);
    for (let i = 0; i < 6; i++) at(g, cyl(0.07, 0.08, 1.2, st, 12), -0.85 + i * 0.34, 0.75, 0.42);
    at(g, box(2.3, 0.18, 0.5, st), 0, 1.44, 0.3);
    const ped = shapeMesh([[-1.15, 0], [1.15, 0], [0, 0.32]], 0.45, st); ped.position.set(0, 1.53, 0.3); g.add(ped);
    const draw = (k) => (x, w, h) => {
      x.fillStyle = '#1a1f24'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#f2efe6'; x.font = 'bold 26px Arial'; x.textAlign = 'center'; x.fillText('БОРСА', w / 2, 30);
      x.strokeStyle = '#3a4a3a'; x.lineWidth = 1; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(10, 50 + i * 16); x.lineTo(w - 10, 50 + i * 16); x.stroke(); }
      x.strokeStyle = k > 0 ? '#e0443e' : '#4ad07a'; x.lineWidth = 5; x.beginPath();
      const pts = [[14, 100], [60, 86], [100, 70], [140, 58], [180, 50]];
      const fall = [[200, 56], [215, 90], [230, 112], [244, 118]];
      pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
      fall.forEach(([a, b], i) => { if (k > (i + 1) / (fall.length + 1)) x.lineTo(a, b); });
      x.stroke();
    };
    const m = paint(256, 128, draw(0));
    at(g, new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), m), 0, 1.0, 0.31);
    g.userData.act = (p, ctx) => { look(ctx, p); m.userData.redraw(draw(p < 0.97 ? seg(p, 0.15, 0.7) : 0)); };
  } else {
    const brick = col(0x9a5a40, { rough: 0.9 }), trim = col(0xe0d8c8, { rough: 0.8 });
    at(g, box(1.5, 1.3, 1.0, brick), 0, 0.65, 0);
    at(g, box(1.6, 0.1, 1.1, trim), 0, 1.35, 0);
    const sign = paint(256, 64, (x, w, h) => { x.fillStyle = '#f2ead6'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2a2a'; x.font = 'bold 40px Georgia'; x.textAlign = 'center'; x.fillText('БАНКА', w / 2, 47); });
    at(g, box(1.0, 0.25, 0.04, sign), 0, 1.12, 0.51);
    at(g, box(0.4, 0.7, 0.04, DARKWOOD()), 0, 0.35, 0.51);
    for (const r of [-0.4, 0.4]) at(g, box(0.5, 0.06, 0.03, WOOD()), 0, 0.45 + r * 0.3, 0.54, 0, 0, r);   // заковани дъски
    for (const x of [-0.5, 0.5]) at(g, box(0.28, 0.32, 0.03, GLASS()), x, 0.7, 0.51);
    const hang = new THREE.Group(); hang.position.set(0, 0.62, 0.56); g.add(hang);
    const closed = paint(256, 96, (x, w, h) => { x.fillStyle = '#f4f1e6'; x.fillRect(0, 0, w, h); x.fillStyle = '#c0201a'; x.font = 'bold 40px Arial'; x.textAlign = 'center'; x.fillText('ЗАТВОРЕНО', w / 2, 62); });
    at(hang, box(0.42, 0.16, 0.015, closed), 0, -0.1, 0);
    g.userData.act = (p, ctx) => { look(ctx, p); hang.rotation.z = Math.sin(p * Math.PI * 5) * 0.3 * bump(p, 0, 1); };
  }
  return g;
}
// Сгради на ЕС. parliament — Европейският парламент в Страсбург: стъклена кръгла кула и полукръгла зала, със знамето на ЕС;
// court — Съдът на ЕС в Люксембург: ниска тъмна сграда и две златисти кули. При клик знамето се развява / камерата приближава.
export function euBuilding(kind = 'parliament') {
  const g = new THREE.Group();
  let cloth = null;
  if (kind === 'parliament') {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.7, 1.9, 24, 1, true, Math.PI * 0.1, Math.PI * 1.8), col(0x8fb4d0, { rough: 0.15, metal: 0.4, side: THREE.DoubleSide }));
    tower.position.set(0.3, 0.95, -0.2); g.add(tower);
    for (let i = 0; i < 6; i++) at(g, tor(0.67, 0.012, IRON(), Math.PI * 1.8, 4, 24), 0.3, 0.2 + i * 0.32, -0.2, Math.PI / 2, 0, Math.PI * 0.6);
    const hall = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.7, 24, 1, false, Math.PI / 2, Math.PI), col(0xa9c4d8, { rough: 0.2, metal: 0.3 }));
    hall.position.set(-0.5, 0.35, 0.3); g.add(hall);
    const pole = new THREE.Group(); pole.position.set(1.25, 0, 0.6); g.add(pole);
    at(pole, cyl(0.02, 0.025, 1.6, IRON(), 6), 0, 0.8, 0);
    cloth = euCloth(); cloth.position.set(0.02, 1.4, 0); pole.add(cloth);
  } else {
    at(g, box(2.4, 0.5, 1.0, col(0x3a3a38, { rough: 0.6 })), 0, 0.25, 0.3);
    for (let i = 0; i < 8; i++) at(g, box(0.18, 0.2, 0.02, col(0xc9a24a, { metal: 0.5, rough: 0.4 })), -1.0 + i * 0.285, 0.28, 0.81);
    for (const x of [-0.45, 0.45]) {
      at(g, box(0.55, 2.0, 0.55, col(0xb8923a, { metal: 0.5, rough: 0.45 })), x, 1.0, -0.4);
      for (let i = 0; i < 9; i++) at(g, box(0.56, 0.02, 0.56, col(0x5a4a2a)), x, 0.3 + i * 0.2, -0.4);
    }
    const pole = new THREE.Group(); pole.position.set(1.0, 0.5, 0.6); g.add(pole);
    at(pole, cyl(0.015, 0.02, 1.0, IRON(), 6), 0, 0.5, 0);
    cloth = euCloth(0.4, 0.27); cloth.position.set(0.02, 0.85, 0); pole.add(cloth);
  }
  g.userData.act = (p, ctx) => {
    look(ctx, p);
    const q = cloth.geometry.attributes.position;
    for (let i = 0; i < q.count; i++) q.setZ(i, Math.sin(q.getX(i) * 9 - p * 30) * q.getX(i) * 0.15 * bump(p, 0, 1));
    q.needsUpdate = true;
  };
  return g;
}
// Колонадата на Бернини: дъга от два реда колони с покрив и статуи отгоре. При клик камерата я приближава.
export function colonnade() {
  const g = new THREE.Group();
  const st = MARBLE(), R = 1.6, N = 9, arc = Math.PI * 0.7;
  for (let r = 0; r < 2; r++) for (let i = 0; i < N; i++) {
    const a = -arc / 2 + (i * arc) / (N - 1), rr = R - r * 0.3;
    at(g, cyl(0.06, 0.07, 1.1, st, 10), Math.sin(a) * rr, 0.6, -Math.cos(a) * rr + R * 0.8);
  }
  for (let i = 0; i < N - 1; i++) {
    const a = -arc / 2 + ((i + 0.5) * arc) / (N - 1);
    at(g, box(0.7, 0.14, 0.5, st), Math.sin(a) * (R - 0.15), 1.22, -Math.cos(a) * (R - 0.15) + R * 0.8, 0, -a, 0);
    const s = new THREE.Group(); s.position.set(Math.sin(a) * (R - 0.05), 1.29, -Math.cos(a) * (R - 0.05) + R * 0.8); g.add(s);
    at(s, cyl(0.04, 0.05, 0.18, st, 8), 0, 0.09, 0); at(s, sph(0.035, st, 8, 6), 0, 0.21, 0);   // статуя
  }
  at(g, box(3.1, 0.08, 1.3, col(0xb8b0a0, { rough: 0.9 })), 0, 0.04, -0.08);
  g.userData.act = (p, ctx) => look(ctx, p);
  return g;
}
// Извита (спираловидна) барокова колона с позлатен капител. При клик се завърта, за да се види извивката.
export function twistedColumn() {
  const g = new THREE.Group();
  const H = 1.4, geo = new THREE.CylinderGeometry(0.09, 0.1, H, 16, 48), q = geo.attributes.position;
  for (let i = 0; i < q.count; i++) { const y = q.getY(i), a = (y / H) * Math.PI * 6; q.setX(i, q.getX(i) + Math.cos(a) * 0.05); q.setZ(i, q.getZ(i) + Math.sin(a) * 0.05); }
  geo.computeVertexNormals();
  const shaft = new THREE.Mesh(geo, col(0x6a3a22, { rough: 0.5, metal: 0.2 }));
  const part = new THREE.Group(); g.add(part);
  shaft.position.y = 0.2 + H / 2; part.add(shaft);
  at(part, box(0.36, 0.2, 0.36, MARBLE()), 0, 0.1, 0);
  at(part, cyl(0.2, 0.14, 0.18, GOLD(), 12), 0, 0.2 + H + 0.09, 0);
  at(part, box(0.4, 0.06, 0.4, GOLD()), 0, 0.2 + H + 0.21, 0);
  g.userData.act = (p) => { part.rotation.y = Math.PI * 2 * ease(seg(p, 0.05, 0.95)); };
  return g;
}
// Речен параход с колела отстрани (като „Радецки“, 1876 г.) върху ивица вода. При клик колелата се въртят,
// от комина излиза дим и параходът тръгва малко напред и се връща.
export function steamer() {
  const g = new THREE.Group();
  const wm = waterMat();
  const river = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.3), wm); river.rotation.x = -Math.PI / 2; river.position.y = 0.02; g.add(river);
  const s = new THREE.Group(); s.position.y = 0.02; g.add(s);
  const hull = col(0x2a2a2a, { rough: 0.7 }), white = col(0xf2efe6, { rough: 0.8 }), red = col(0xa8322a, { rough: 0.8 });
  at(s, box(2.0, 0.2, 0.5, hull), 0, 0.1, 0);
  const bow = shapeMesh([[0, 0], [0.35, 0], [0, 0.2]], 0.5, hull, 0); bow.rotation.set(0, 0, 0); bow.position.set(1.0, 0, 0); s.add(bow);
  at(s, box(2.1, 0.03, 0.56, WOOD()), 0, 0.215, 0);                       // палуба
  at(s, box(0.9, 0.22, 0.4, white), -0.25, 0.34, 0);                      // каюта
  for (let i = 0; i < 5; i++) at(s, box(0.08, 0.08, 0.41, col(0x2a3a4a)), -0.6 + i * 0.17, 0.36, 0);
  at(s, cyl(0.06, 0.07, 0.75, hull, 10), 0.25, 0.6, 0); at(s, cyl(0.075, 0.075, 0.06, red, 10), 0.25, 0.95, 0);   // комин
  at(s, cyl(0.01, 0.01, 0.9, WOOD(), 4), 0.75, 0.66, 0);                  // мачта за знамето
  const wheels = [-1, 1].map((z) => {
    const box_ = at(s, new THREE.Mesh(G('pbox', () => new THREE.CylinderGeometry(0.28, 0.28, 0.1, 16, 1, false, 0, Math.PI)), red), 0.25, 0.2, z * 0.31, Math.PI / 2, 0, Math.PI / 2);
    const w = new THREE.Group(); w.position.set(0.25, 0.2, z * 0.31); s.add(w);
    at(w, tor(0.24, 0.015, WOOD(), Math.PI * 2, 4, 16), 0, 0, 0);
    for (let i = 0; i < 8; i++) at(w, box(0.03, 0.46, 0.07, WOOD()), 0, 0, 0, 0, 0, (i * Math.PI) / 8);
    box_.visible = true; return w;
  });
  const puffs = [];
  for (let i = 0; i < 6; i++) { const pf = sph(0.07, col(0x9a9a9a, { rough: 1 }), 8, 6); pf.visible = false; s.add(pf); puffs.push(pf); }
  g.userData.act = (p) => {
    const k = bump(p, 0, 1);
    s.position.x = 0.25 * Math.sin(Math.PI * ease(p));
    wheels.forEach((w) => { w.rotation.z = -p * Math.PI * 6; });
    puffs.forEach((pf, i) => { const f = (p * 3 + i / puffs.length) % 1; pf.visible = p > 0.05 && p < 0.92; pf.position.set(0.25 - f * 0.4, 1.0 + f * 0.6, 0); pf.scale.setScalar(0.6 + f * 1.2); });
    scroll(wm, -p * 0.6 * (k > 0 ? 1 : 0), 0);
  };
  return g;
}
// Пазарна сергия през прехода: хляб, буркани и щайга с плодове с табелки за цена. При клик цените растат (инфлация).
export function priceStall() {
  const g = new THREE.Group();
  const w = 1.4;
  at(g, box(w, 0.06, 0.5, WOOD()), 0, 0.5, 0);
  for (const x of [-w / 2 + 0.05, w / 2 - 0.05]) { at(g, box(0.05, 1.2, 0.05, WOOD()), x, 0.6, -0.22); at(g, box(0.05, 0.5, 0.05, WOOD()), x, 0.25, 0.22); }
  const awn = paint(128, 32, (x, W, H) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#f4f1e6' : '#2a7a4a'; x.fillRect((i * W) / 8, 0, W / 8 + 1, H); } });
  at(g, box(w + 0.15, 0.03, 0.62, awn), 0, 1.22, -0.05, 0.15);
  const loaf = col(0xc08a4a, { rough: 0.9 });
  for (let i = 0; i < 3; i++) { const b = sph(0.07, loaf, 10, 6); b.scale.set(1.6, 0.8, 1); at(g, b, -0.5 + i * 0.05, 0.56 + i * 0.03, -0.05 + (i % 2) * 0.1); }
  for (let i = 0; i < 3; i++) at(g, cyl(0.045, 0.045, 0.13, col(0xc0401a, { rough: 0.4 }), 10), -0.05 + i * 0.1, 0.6, 0.02);   // буркани
  at(g, box(0.3, 0.12, 0.22, WOOD()), 0.45, 0.59, 0);
  for (let i = 0; i < 6; i++) at(g, sph(0.045, col(i % 2 ? 0xd0302a : 0xe0b030), 8, 6), 0.35 + (i % 3) * 0.1, 0.67, -0.05 + Math.floor(i / 3) * 0.1);
  const PR = [[5, 20, 300], [2, 9, 120], [3, 15, 200]];   // цените растат стотици пъти, както при инфлацията през 1996 – 1997 г.
  const tags = [-0.45, 0.05, 0.45].map((x, i) => {
    const draw = (k) => (c, W, H) => {
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.strokeStyle = '#333'; c.lineWidth = 3; c.strokeRect(2, 2, W - 4, H - 4);
      const v = k < 0.33 ? PR[i][0] : k < 0.66 ? PR[i][1] : PR[i][2];
      c.fillStyle = k > 0.33 ? '#c0201a' : '#1a1a1a'; c.font = 'bold 40px Arial'; c.textAlign = 'center'; c.fillText(`${v} лв.`, W / 2, 46);
    };
    const m = paint(128, 64, draw(0));
    at(g, box(0.22, 0.11, 0.01, m), x, 0.78, 0.2, -0.2);
    at(g, box(0.01, 0.2, 0.01, WOOD()), x, 0.64, 0.19);
    return [m, draw];
  });
  g.userData.act = (p) => tags.forEach(([m, draw]) => m.userData.redraw(draw(p < 0.97 ? seg(p, 0.05, 0.85) : 0)));
  return g;
}
// ---------- (агент 1) сгради и места за 3.–5. клас ----------
// Малко българско знаме на прът на покрива (платното се развява при клик).
function a1RoofFlag(g, x, y, z) {
  at(g, cyl(0.012, 0.012, 0.5, col(0xd8d8d8, { metal: 0.5 }), 6), x, y + 0.25, z);
  const cloth = paint(64, 40, (c, w, h) => { [['#ffffff', 0], ['#00966e', 1], ['#d62612', 2]].forEach(([f, i]) => { c.fillStyle = f; c.fillRect(0, (i * h) / 3, w, h / 3 + 1); }); }, { side: THREE.DoubleSide });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.18), cloth); f.position.set(x + 0.15, y + 0.41, z); g.add(f);
  return f;
}
// Табела с надпис (canvas) пред фасадата.
function a1Sign(text, w, h, bg = '#f4efe2', fg = '#2a2a2a') {
  const m = paint(256, Math.round(256 * h / w), (c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.fillStyle = fg; c.font = `bold ${Math.round(ch * 0.6)}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, cw / 2, ch / 2 + 2); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
}

// (агент 1) Кметство: двуетажна сграда с кула с часовник в средата, знаме и табела „ОБЩИНА“.
// При клик стрелките на часовника се завъртат (часът минава), а знамето се развява.
export function townHall() {
  const g = new THREE.Group();
  const wall = col(0xe9cf8f, { rough: 0.9 }), trim = col(0xf6efdf, { rough: 0.8 }), roof = col(0xa4432c, { rough: 0.8 }), win = col(0x2f3f52, { rough: 0.4 });
  const W = 2.2, D = 1.0, H = 1.2;
  at(g, box(W, H, D, wall), 0, H / 2, 0);
  at(g, box(W + 0.08, 0.06, D + 0.08, trim), 0, H + 0.03, 0);
  const r = new THREE.Mesh(new THREE.ConeGeometry(Math.SQRT1_2, 0.45, 4).rotateY(Math.PI / 4), roof); r.scale.set(W + 0.12, 1, D + 0.12); at(g, r, 0, H + 0.28, 0);   // четирискатен покрив
  for (const y of [0.3, 0.82]) for (let i = 0; i < 6; i++) { if (y < 0.5 && (i === 2 || i === 3)) continue; at(g, box(0.18, 0.28, 0.02, win), -0.9 + i * 0.36, y + 0.02, D / 2 + 0.005); }
  at(g, box(0.36, 0.5, 0.02, col(0x5a3a22)), 0, 0.25, D / 2 + 0.01);
  for (const s of [-1, 1]) at(g, box(0.06, 0.6, 0.06, trim), s * 0.24, 0.3, D / 2 + 0.04);
  at(g, box(0.6, 0.06, 0.12, trim), 0, 0.62, D / 2 + 0.04);
  const sign = a1Sign('ОБЩИНА', 0.7, 0.14); sign.position.set(0, 0.74, D / 2 + 0.11); g.add(sign);
  // Кулата с часовника.
  const TW = 0.5, TH = 0.9, ty = H + 0.2;
  at(g, box(TW, TH, TW, wall), 0, ty + TH / 2, 0);
  at(g, box(TW + 0.06, 0.05, TW + 0.06, trim), 0, ty + TH, 0);
  const tr = new THREE.Mesh(new THREE.ConeGeometry(TW * 0.75, 0.45, 4), roof); at(g, tr, 0, ty + TH + 0.25, 0, 0, Math.PI / 4, 0);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.17, 24), col(0xfbf8ef, { rough: 0.6 })); face.position.set(0, ty + TH * 0.55, TW / 2 + 0.006); g.add(face);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 6, 24), col(0x2a2a2a)); ring.position.copy(face.position); g.add(ring);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; at(g, box(0.012, 0.03, 0.005, col(0x2a2a2a)), Math.sin(a) * 0.14, face.position.y + Math.cos(a) * 0.14, TW / 2 + 0.009, 0, 0, -a); }
  const hand = (len, w) => { const p = new THREE.Group(); p.position.set(0, face.position.y, TW / 2 + 0.012); g.add(p); at(p, box(w, len, 0.006, col(0x1a1a1a)), 0, len / 2, 0); return p; };
  const hh = hand(0.09, 0.018), mh = hand(0.14, 0.012);
  hh.rotation.z = -Math.PI * 2 * (10 / 12); mh.rotation.z = 0;
  const fl = a1RoofFlag(g, 0, ty + TH + 0.45, 0);
  const pos = fl.geometry.attributes.position, x0 = Array.from({ length: pos.count }, (_, i) => pos.getX(i));
  g.userData.act = (p) => {
    const k = ease(seg(p, 0.05, 0.9));
    mh.rotation.z = -Math.PI * 2 * k; hh.rotation.z = -Math.PI * 2 * (10 / 12 + k / 12);
    for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(x0[i] * 20 - p * 25) * (x0[i] + 0.15) * 0.12 * bump(p, 0, 1));
    pos.needsUpdate = true;
  };
  return g;
}

// (агент 1) Президентството: бяла сграда с колони и знаме, а пред входа — двама гвардейци в бели униформи с червено.
// При клик гвардейците отдават чест (вдигат ръка) и знамето се развява.
export function presidency() {
  const g = new THREE.Group();
  const stone = col(0xefeae0, { rough: 0.85 }), dark = col(0x4a4a4a, { rough: 0.6 }), win = col(0x2f3f52, { rough: 0.4 });
  const W = 2.8, D = 1.2, H = 1.6;
  at(g, box(W + 0.1, 0.18, D + 0.1, col(0xc9c2b4)), 0, 0.09, 0);
  at(g, box(W, H, D, stone), 0, 0.18 + H / 2, 0);
  at(g, box(W + 0.1, 0.08, D + 0.1, col(0xdcd5c6)), 0, 0.18 + H + 0.04, 0);
  for (const y of [0.55, 1.15]) for (let i = 0; i < 8; i++) { if (i === 3 || i === 4) continue; at(g, box(0.16, 0.34, 0.02, win), -1.19 + i * 0.34, y + 0.18, D / 2 + 0.005); }
  // Портик: четири колони и фронтон над входа.
  for (let i = 0; i < 4; i++) at(g, cyl(0.05, 0.055, 1.1, stone, 10), -0.42 + i * 0.28, 0.18 + 0.55, D / 2 + 0.22);
  at(g, box(1.06, 0.08, 0.36, stone), 0, 0.18 + 1.14, D / 2 + 0.17);
  const ped = shapeMesh([[-0.55, 0], [0.55, 0], [0, 0.24]], 0.3, stone, 0); ped.position.set(0, 0.18 + 1.18, D / 2 + 0.17); g.add(ped);
  at(g, box(0.34, 0.56, 0.02, dark), 0, 0.18 + 0.28, D / 2 + 0.006);
  const fl = a1RoofFlag(g, 0, 0.18 + H + 0.08, 0);
  const pos = fl.geometry.attributes.position, x0 = Array.from({ length: pos.count }, (_, i) => pos.getX(i));
  // Гвардейци: бяла униформа, червени ивици, висок черен калпак с перо.
  const white = col(0xf4f2ea, { rough: 0.8 }), red = col(0xb3262a, { rough: 0.8 }), black = col(0x1e1e1e, { rough: 0.7 }), skin = col(0xe0b08a, { rough: 0.8 });
  const arms = [];
  for (const s of [-1, 1]) {
    const gd = new THREE.Group(); gd.position.set(s * 0.62, 0, D / 2 + 0.55); g.add(gd);
    for (const lx of [-0.05, 0.05]) at(gd, box(0.07, 0.42, 0.08, red), lx, 0.21, 0);
    at(gd, box(0.22, 0.36, 0.14, white), 0, 0.6, 0);
    at(gd, box(0.23, 0.05, 0.15, red), 0, 0.45, 0);
    at(gd, sph(0.07, skin, 10, 8), 0, 0.86, 0);
    at(gd, cyl(0.07, 0.075, 0.16, black, 10), 0, 0.99, 0);
    at(gd, sph(0.03, white, 8, 6), 0.03, 1.09, 0.03);
    at(gd, box(0.05, 0.32, 0.05, white), -s * 0.135, 0.6, 0);
    const arm = new THREE.Group(); arm.position.set(s * 0.135, 0.76, 0); gd.add(arm);
    at(arm, box(0.05, 0.32, 0.05, white), 0, -0.16, 0);
    arms.push([arm, s]);
    at(gd, cyl(0.012, 0.012, 0.75, col(0x5a3a22), 6), -s * 0.19, 0.6, 0.04);   // пушка до крака
  }
  g.userData.act = (p) => {
    const k = bump(p, 0.1, 0.9);
    for (const [arm, s] of arms) arm.rotation.z = s * 2.4 * Math.min(1, k * 1.6);
    for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(x0[i] * 20 - p * 25) * (x0[i] + 0.15) * 0.12 * bump(p, 0, 1));
    pos.needsUpdate = true;
  };
  return g;
}

// (агент 1) Заседание на общинския съвет: дълга маса, столове, табелки с имена и звънец на председателя.
// При клик съветниците гласуват: картончетата се вдигат едно след друго.
export function councilHall() {
  const g = new THREE.Group();
  const wood = WOOD(), dark = DARKWOOD(), cloth = col(0x1f5d3e, { rough: 0.9 });
  at(g, box(2.4, 0.05, 0.7, wood), 0, 0.72, 0);
  at(g, box(2.42, 0.4, 0.02, cloth), 0, 0.5, 0.36);   // зелено сукно отпред
  for (const [x, z] of [[-1.1, -0.3], [1.1, -0.3], [-1.1, 0.3], [1.1, 0.3]]) at(g, box(0.06, 0.7, 0.06, dark), x, 0.35, z);
  const cards = [];
  for (let i = 0; i < 6; i++) {
    const x = -1.0 + i * 0.4;
    const ch = new THREE.Group(); ch.position.set(x, 0, -0.6); g.add(ch);
    at(ch, box(0.3, 0.04, 0.3, dark), 0, 0.45, 0); at(ch, box(0.3, 0.45, 0.04, dark), 0, 0.68, -0.14);
    for (const [lx, lz] of [[-0.13, -0.13], [0.13, -0.13], [-0.13, 0.13], [0.13, 0.13]]) at(ch, box(0.03, 0.45, 0.03, dark), lx, 0.225, lz);
    at(g, box(0.22, 0.07, 0.01, col(0xf6f3ea)), x, 0.78, 0.2, -0.3, 0, 0);   // табелка с име
    at(g, box(0.16, 0.012, 0.22, col(0xfbfbf8)), x + 0.04, 0.75, -0.05);     // листове
    const c = new THREE.Group(); c.position.set(x - 0.08, 0.75, -0.2); g.add(c);
    at(c, cyl(0.006, 0.006, 0.2, dark, 4), 0, 0.1, 0); at(c, box(0.1, 0.07, 0.005, col(0x2e8b57)), 0, 0.2, 0);
    c.scale.y = 0.01; cards.push(c);
  }
  // Звънецът на председателя и малко знаме.
  at(g, cyl(0.04, 0.06, 0.07, GOLD(), 12), 1.05, 0.78, 0.05); at(g, cyl(0.008, 0.008, 0.06, DARKWOOD(), 6), 1.05, 0.85, 0.05);
  a1RoofFlag(g, -1.15, 0.75, 0.15).scale.setScalar(0.6);
  g.userData.act = (p) => cards.forEach((c, i) => { c.scale.y = Math.max(0.01, bump(p, 0.05 + i * 0.07, 0.6 + i * 0.05)); });
  return g;
}

// (агент 1) Училище за писари в Древния Изток: постройка от кирпич (непечени тухли) с плосък покрив,
// греди, които стърчат от стените, стълба към покрива и пейки с глинени плочки пред входа.
// При клик учителят чука с пръчка и учениците вдигат плочките си.
export function mudbrickSchool() {
  const g = new THREE.Group();
  const brick = paint(128, 128, (x, w, h) => {
    x.fillStyle = '#c9a874'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(120,90,50,0.35)'; x.lineWidth = 2;
    for (let r = 0; r < 8; r++) { x.beginPath(); x.moveTo(0, r * 16); x.lineTo(w, r * 16); x.stroke(); for (let c = 0; c < 4; c++) { x.beginPath(); x.moveTo(c * 32 + (r % 2) * 16, r * 16); x.lineTo(c * 32 + (r % 2) * 16, r * 16 + 16); x.stroke(); } }
  }, { rough: 1 });
  brick.map.wrapS = brick.map.wrapT = THREE.RepeatWrapping; brick.map.repeat.set(3, 1.5);
  const W = 2.2, D = 1.3, H = 1.1, beam = col(0x6b4a2b, { rough: 0.9 });
  at(g, box(W, H, D, brick), 0, H / 2, 0);
  at(g, box(W + 0.06, 0.08, D + 0.06, col(0xb8965f, { rough: 1 })), 0, H + 0.04, 0);   // плоският покрив
  for (let i = 0; i < 7; i++) at(g, cyl(0.03, 0.03, 0.18, beam, 6), -0.95 + i * 0.32, H - 0.08, D / 2 + 0.06, Math.PI / 2, 0, 0);
  at(g, box(0.36, 0.6, 0.02, col(0x3a2a1a)), -0.4, 0.3, D / 2 + 0.005);
  for (const x of [0.35, 0.8]) at(g, box(0.16, 0.12, 0.02, col(0x3a2a1a)), x, 0.85, D / 2 + 0.005);
  // Стълба към покрива отстрани.
  for (const s of [0, 0.22]) at(g, box(0.03, 1.25, 0.03, beam), W / 2 + 0.12, 0.6, -0.2 + s, 0.25, 0, 0);
  for (let i = 0; i < 5; i++) at(g, box(0.03, 0.02, 0.24, beam), W / 2 + 0.12 - i * 0.0, 0.2 + i * 0.22, -0.09 - i * 0.055);
  // Пред входа: пейка с трима ученици (седнали фигурки) и глинени плочки в ръцете им; учителят прав с пръчка.
  const robe = col(0xece3cc, { rough: 0.9 }), skin = col(0xb98552, { rough: 0.8 }), clay = col(0xa87447, { rough: 1 });
  at(g, box(1.2, 0.06, 0.24, beam), 0.35, 0.22, D / 2 + 0.45);
  const tabs = [];
  for (let i = 0; i < 3; i++) {
    const x = -0.05 + i * 0.4;
    at(g, box(0.16, 0.24, 0.14, robe), x, 0.37, D / 2 + 0.45);
    at(g, sph(0.06, skin, 10, 8), x, 0.55, D / 2 + 0.45);
    const t = new THREE.Group(); t.position.set(x, 0.38, D / 2 + 0.56); g.add(t);
    at(t, box(0.09, 0.12, 0.02, clay), 0, 0, 0, -0.6, 0, 0); tabs.push(t);
  }
  const teacher = new THREE.Group(); teacher.position.set(-0.85, 0, D / 2 + 0.55); g.add(teacher);
  at(teacher, box(0.2, 0.62, 0.16, col(0xd8c9a0, { rough: 0.9 })), 0, 0.31, 0);
  at(teacher, sph(0.07, skin, 10, 8), 0, 0.7, 0);
  const stick = new THREE.Group(); stick.position.set(0.12, 0.5, 0); teacher.add(stick);
  at(stick, cyl(0.008, 0.008, 0.4, beam, 5), 0.12, 0, 0, 0, 0, -1.2);
  g.userData.act = (p) => {
    stick.rotation.z = -0.4 * Math.abs(Math.sin(seg(p, 0.05, 0.4) * Math.PI * 3));
    tabs.forEach((t, i) => { t.position.y = 0.38 + 0.18 * bump(p, 0.4 + i * 0.08, 0.85 + i * 0.03); });
  };
  return g;
}

// (агент 1) Реки за Древния Изток върху ивица земя:
//   nile        — една река, която към морето се разделя на ръкави (делта), с ивица зеленина по бреговете и лодка с платно;
//   mesopotamia — две успоредни реки (Тигър и Ефрат), а между тях — ниви и канали („Междуречие“).
// При клик водата тече, лодката плава по реката, а каналите се пълнят.
export function rivers(kind = 'nile') {
  const g = new THREE.Group();
  const sand = col(0xd9c28f, { rough: 1 }), green = col(0x7aa34e, { rough: 1 }), field = col(0xb8c25a, { rough: 1 });
  const wm = waterMat();
  at(g, box(2.8, 0.04, 1.8, sand), 0, 0.02, 0);
  const strip = (pts, w, m, y = 0.045) => {   // плоска лента по точките
    const shape = new THREE.Shape(); const L = pts.map(([x, z], i) => { const [nx, nz] = pts[Math.min(i + 1, pts.length - 1)], [px, pz] = pts[Math.max(i - 1, 0)]; const dx = nx - px, dz = nz - pz, l = Math.hypot(dx, dz) || 1; return [x - (dz / l) * w / 2, z + (dx / l) * w / 2, x + (dz / l) * w / 2, z - (dx / l) * w / 2]; });
    shape.moveTo(L[0][0], L[0][1]); for (const q of L) shape.lineTo(q[0], q[1]); for (const q of [...L].reverse()) shape.lineTo(q[2], q[3]);
    m.side = THREE.DoubleSide; const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), m); mesh.rotation.x = Math.PI / 2; mesh.position.y = y; g.add(mesh); return mesh;
  };
  let boat = null, path = null;
  const extra = [];
  if (kind === 'nile') {
    const main = [[-1.3, 0.75], [-0.8, 0.55], [-0.3, 0.35], [0.2, 0.25], [0.6, 0.15]];
    strip(main, 0.55, green, 0.044); strip(main, 0.22, wm);
    for (const [ex, ez] of [[1.3, -0.65], [1.35, 0.1], [1.25, 0.75]]) { strip([[0.6, 0.15], [ex, ez]], 0.35, green, 0.043); strip([[0.6, 0.15], [ex, ez]], 0.1, wm, 0.046); }
    at(g, box(0.3, 0.05, 1.8, wm), 1.3, 0.03, 0);   // морето при делтата
    path = main;
    for (const [x, z] of [[-1.0, 0.25], [-0.2, 0.0], [-0.6, 0.95]]) { const t = new THREE.Group(); t.position.set(x, 0.04, z); g.add(t); at(t, cyl(0.015, 0.02, 0.35, col(0x8a6440), 5), 0, 0.17, 0); for (let i = 0; i < 5; i++) at(t, box(0.18, 0.01, 0.04, green), Math.cos(i * 1.26) * 0.07, 0.35, Math.sin(i * 1.26) * 0.07, 0, -i * 1.26, -0.4); }   // палми
  } else {
    const tig = [[-1.3, -0.6], [-0.5, -0.5], [0.3, -0.45], [1.3, -0.25]], euf = [[-1.3, 0.6], [-0.5, 0.55], [0.3, 0.4], [1.3, 0.2]];
    strip(tig, 0.16, wm); strip(euf, 0.16, wm);
    for (let i = 0; i < 4; i++) at(g, box(0.38, 0.012, 0.5, field), -0.9 + i * 0.6, 0.046, 0, 0, (i % 2) * 0.08, 0);   // ниви между реките
    for (let i = 0; i < 3; i++) { const c = box(0.04, 0.008, 0.9, wm); at(g, c, -0.6 + i * 0.6, 0.05, 0); c.scale.z = 0.01; extra.push(c); }   // канали
    path = euf;
  }
  // Лодка с платно.
  boat = new THREE.Group(); g.add(boat);
  at(boat, box(0.24, 0.05, 0.08, col(0x8a6440)), 0, 0.075, 0);
  at(boat, cyl(0.006, 0.006, 0.24, col(0x5a3a22), 4), 0, 0.2, 0);
  at(boat, new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.16), col(0xf4efe2, { side: THREE.DoubleSide })), 0.02, 0.22, 0);
  const along = (k) => { const n = path.length - 1, f = k * n, i = Math.min(n - 1, Math.floor(f)), t = f - i; return [path[i][0] + (path[i + 1][0] - path[i][0]) * t, path[i][1] + (path[i + 1][1] - path[i][1]) * t]; };
  const put = (k) => { const [x, z] = along(k), [x2, z2] = along(Math.min(1, k + 0.02)); boat.position.set(x, 0, z); boat.rotation.y = -Math.atan2(z2 - z, x2 - x); };
  put(0.3);
  g.userData.act = (p) => {
    scroll(wm, -p * 0.8, 0);
    put(0.3 + 0.4 * Math.sin(Math.PI * ease(p)));
    extra.forEach((c, i) => { c.scale.z = p < 0.97 ? Math.max(0.01, ease(seg(p, 0.1 + i * 0.15, 0.4 + i * 0.15))) : 1; });
  };
  extra.forEach((c) => { c.scale.z = 1; });
  return g;
}
// (агент 3) Паметникът на свободата на връх Шипка: каменна кула на връх, със стъпала, тесни прозорци,
// вход и бронзов лъв над входа. При клик камерата приближава, а лъвът проблясва.
export function shipkaMonument() {
  const g = new THREE.Group();
  const st = col(0xb8b0a0, { rough: 0.9 }), dark = col(0x7a7468, { rough: 0.9 }), bronze = new THREE.MeshStandardMaterial({ color: 0x8a6a3a, metalness: 0.6, roughness: 0.4 });
  const peak = hill(1.3, 0.45, ROCK(), 7, 9); peak.scale.set(1, 1, 0.7); g.add(peak);
  const base = 0.4;
  for (let i = 0; i < 3; i++) at(g, box(1.1 - i * 0.12, 0.06, 1.1 - i * 0.12, dark), 0, base + 0.03 + i * 0.06, 0);
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.42, 1.9, 4, 1), st); tower.rotation.y = Math.PI / 4; tower.position.y = base + 0.18 + 0.95; g.add(tower);
  for (let i = 0; i < 3; i++) at(g, box(0.5 - i * 0.12, 0.1, 0.5 - i * 0.12, st), 0, base + 1.13 + 0.95 + i * 0.1, 0);   // стъпаловиден връх
  const face = (y) => (0.42 - 0.09 * ((y - 0.18) / 1.9)) * Math.SQRT1_2;   // разстояние до стената на тази височина
  for (const y of [0.95, 1.45]) for (const x of [-0.1, 0.1]) at(g, box(0.06, 0.28, 0.02, col(0x2a2a2a)), x, base + y, face(y) + 0.005, -0.047);
  at(g, box(0.24, 0.36, 0.04, col(0x2a2a2a)), 0, base + 0.36, face(0.36));    // вход
  at(g, box(0.5, 0.05, 0.22, dark), 0, base + 0.6, face(0.6) + 0.1);           // корниз, на който стои лъвът
  const lion = new THREE.Group(); lion.position.set(0, base + 0.72, face(0.72) + 0.12); g.add(lion);
  const lb = sph(0.13, bronze, 10, 8); lb.scale.set(1.5, 0.75, 0.6); at(lion, lb, 0, 0, 0);
  const lh = sph(0.09, bronze, 10, 8); at(lion, lh, 0.17, 0.08, 0.02);   // глава с грива
  at(lion, sph(0.045, bronze, 8, 6), 0.25, 0.06, 0.04);                   // муцуна
  for (const x of [-0.12, 0.12]) at(lion, box(0.04, 0.12, 0.04, bronze), x, -0.1, 0.04);
  at(lion, box(0.2, 0.03, 0.03, bronze), -0.25, 0.02, 0, 0, 0, 0.6);     // опашка
  lion.rotation.y = -0.5;
  g.userData.act = (p, ctx) => { look(ctx, p); bronze.emissive?.setHex(p > 0.2 && p < 0.8 ? 0x3a2a10 : 0x000000); };
  return g;
}
// Опашка от хора (напр. за хляб през 1929 г.): четирима един зад друг пред врата с табела „ХЛЯБ“.
// При клик опашката пристъпва напред и се връща.
export function queue() {
  const g = new THREE.Group();
  const door = new THREE.Group(); door.position.set(0.9, 0, 0); g.add(door);
  at(door, box(0.7, 1.2, 0.2, col(0x9a8a70, { rough: 0.9 })), 0, 0.6, 0);
  at(door, box(0.3, 0.6, 0.02, DARKWOOD()), -0.05, 0.3, 0.11);
  const sign = paint(128, 48, (x, w, h) => { x.fillStyle = '#f2ead6'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2a2a'; x.font = 'bold 32px Georgia'; x.textAlign = 'center'; x.fillText('ХЛЯБ', w / 2, 36); });
  at(door, box(0.5, 0.18, 0.02, sign), 0, 0.95, 0.11);
  const coats = [0x4a4a52, 0x6a5040, 0x3a4a5a, 0x5a5a48], people = [];
  coats.forEach((c, i) => {
    const pp = new THREE.Group(); pp.position.set(0.45 - i * 0.32, 0, 0.35); g.add(pp); people.push(pp);
    const coat = col(c, { rough: 0.9 });
    at(pp, cyl(0.1, 0.13, 0.62, coat, 8), 0, 0.31 + 0.25, 0);
    for (const x of [-0.05, 0.05]) at(pp, cyl(0.035, 0.035, 0.26, col(0x2a2a2a), 6), x, 0.13, 0);
    at(pp, sph(0.08, col(0xe0b08a), 10, 8), 0, 0.97, 0);
    at(pp, cyl(0.09, 0.09, 0.03, col(0x2a2a2a), 10), 0, 1.04, 0); at(pp, cyl(0.06, 0.06, 0.06, col(0x2a2a2a), 10), 0, 1.07, 0);   // шапка
    pp.userData.x0 = pp.position.x;
  });
  g.userData.act = (p) => people.forEach((pp, i) => { pp.position.x = pp.userData.x0 + 0.1 * bump(p, 0.05 + i * 0.05, 0.75 + i * 0.05); });
  return g;
}

// (агент 1) Паметник на загиналите във войните: каменен обелиск на стъпала, с плоча с имена и кръст отгоре.
// При клик пред паметника се поставя венец, а после изчезва.
export function memorialObelisk() {
  const g = new THREE.Group();
  const stone = col(0xc9c3b3, { rough: 0.95 }), dark = col(0x9c9686, { rough: 0.95 });
  for (let i = 0; i < 3; i++) at(g, box(1.1 - i * 0.2, 0.1, 1.1 - i * 0.2, dark), 0, 0.05 + i * 0.1, 0);
  at(g, box(0.5, 0.5, 0.5, stone), 0, 0.55, 0);
  const names = paint(128, 128, (x, w, h) => { x.fillStyle = '#5e5a50'; x.fillRect(0, 0, w, h); x.fillStyle = '#e9e3d2'; x.font = 'bold 14px serif'; x.textAlign = 'center'; x.fillText('ВЕЧНА ИМ ПАМЕТ', w / 2, 20); for (let r = 0; r < 6; r++) x.fillRect(22, 36 + r * 14, 84 - (r % 3) * 10, 4); });
  at(g, new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.38), names), 0, 0.57, 0.252);
  const ob = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, 1.4, 4, 1).rotateY(Math.PI / 4), stone); ob.position.y = 1.5; g.add(ob);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.1 * Math.SQRT2, 0.2, 4).rotateY(Math.PI / 4), stone); tip.position.y = 2.3; g.add(tip);
  at(g, box(0.04, 0.24, 0.04, BRONZE()), 0, 2.5, 0); at(g, box(0.16, 0.04, 0.04, BRONZE()), 0, 2.54, 0);
  const wreath = new THREE.Group(); wreath.position.set(0, 0.42, 0.55); g.add(wreath);
  at(wreath, tor(0.14, 0.04, col(0x2f6b2f, { rough: 0.9 }), Math.PI * 2, 6, 16), 0, 0, 0);
  for (const [c, y] of [[0xffffff, 0.04], [0x00966e, 0], [0xd62612, -0.04]]) at(wreath, box(0.06, 0.035, 0.01, col(c)), 0, -0.14 + y, 0.04);
  wreath.visible = false;
  g.userData.act = (p) => {
    wreath.visible = p > 0.1 && p < 0.95;
    const k = ease(seg(p, 0.1, 0.4));
    wreath.position.y = 0.42 + 0.5 * (1 - k); wreath.rotation.x = -0.25 * k;
  };
  return g;
}
// (агент 3) Английският парламент (Уестминстър): дълга готическа сграда с остри кулички. clock: true добавя
// часовниковата кула (Биг Бен, от 1859 г. – само за сцени от XIX в. нататък). При клик камерата приближава,
// а стрелките на часовника (ако го има) се завъртат.
export function westminster({ clock = false } = {}) {
  const g = new THREE.Group();
  const st = col(0xc8b48a, { rough: 0.85 }), roof = col(0x4a5a5a, { rough: 0.7 });
  at(g, box(2.4, 0.8, 0.8, st), -0.2, 0.4, 0);
  at(g, box(2.4, 0.12, 0.6, roof), -0.2, 0.86, 0);
  for (let i = 0; i < 9; i++) { at(g, box(0.08, 0.28, 0.02, col(0x3a3a3a)), -1.25 + i * 0.26, 0.45, 0.41); at(g, new THREE.Mesh(G('spire', () => new THREE.ConeGeometry(0.05, 0.25, 4)), st), -1.3 + i * 0.27, 0.92, 0.38); }
  if (!clock) {   // старият дворец: две ниски кули в краищата на залата
    for (const x of [-1.35, 0.95]) { at(g, box(0.3, 1.2, 0.3, st), x, 0.6, 0.25); const c = new THREE.Mesh(G('wtop', () => new THREE.ConeGeometry(0.2, 0.3, 4)), roof); c.rotation.y = Math.PI / 4; c.position.set(x, 1.35, 0.25); g.add(c); }
    g.userData.act = (p, ctx) => look(ctx, p);
    return g;
  }
  const tw = new THREE.Group(); tw.position.set(1.25, 0, 0.1); g.add(tw);
  at(tw, box(0.36, 2.0, 0.36, st), 0, 1.0, 0);
  at(tw, box(0.42, 0.42, 0.42, st), 0, 2.15, 0);
  const pyr = new THREE.Mesh(G('ctop', () => new THREE.ConeGeometry(0.3, 0.55, 4)), roof); pyr.rotation.y = Math.PI / 4; pyr.position.y = 2.63; tw.add(pyr);
  const face = paint(64, 64, (x, w, h) => { x.fillStyle = '#f2ead6'; x.beginPath(); x.arc(32, 32, 30, 0, 7); x.fill(); x.strokeStyle = '#2a2a2a'; x.lineWidth = 3; x.stroke(); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; x.fillStyle = '#2a2a2a'; x.fillRect(32 + Math.cos(a) * 24 - 2, 32 + Math.sin(a) * 24 - 2, 4, 4); } }, { transparent: true });
  at(tw, new THREE.Mesh(new THREE.CircleGeometry(0.17, 20), face), 0, 2.15, 0.215);
  const hands = [0.12, 0.08].map((L, i) => { const h = new THREE.Group(); h.position.set(0, 2.15, 0.225); tw.add(h); at(h, box(0.015, L, 0.01, col(0x1a1a1a)), 0, L / 2, 0); h.rotation.z = i ? -1 : 0.6; return h; });
  g.userData.act = (p, ctx) => { look(ctx, p); hands[0].rotation.z = 0.6 - p * Math.PI * 4; hands[1].rotation.z = -1 - p * Math.PI / 3; };
  return g;
}
// Дворецът Версай: дълга светла сграда с много прозорци, синкав покрив, по-висока средна част и позлатена ограда отпред.
export function versailles() {
  const g = new THREE.Group();
  const st = col(0xeadfc6, { rough: 0.8 }), roof = col(0x5a6a7a, { rough: 0.6 }), gold = GOLD();
  for (const [x, w, h] of [[-0.95, 1.0, 0.7], [0.95, 1.0, 0.7], [0, 0.9, 0.85]]) {
    at(g, box(w, h, 0.7, st), x, h / 2, -0.2); at(g, box(w, 0.14, 0.55, roof), x, h + 0.07, -0.2);
    for (let i = 0; i < Math.round(w / 0.16); i++) for (const y of [0.25, 0.52]) at(g, box(0.07, 0.17, 0.02, col(0x5a6a7a)), x - w / 2 + 0.1 + i * 0.16, y, 0.155);
  }
  for (let i = 0; i < 4; i++) at(g, box(0.05, 0.08, 0.05, gold), -0.18 + i * 0.12, 0.98, -0.2);   // позлатена украса на покрива
  for (let i = 0; i < 21; i++) at(g, box(0.02, 0.32, 0.02, gold), -1.0 + i * 0.1, 0.16, 0.55);  // оградата
  at(g, box(2.1, 0.03, 0.03, gold), 0, 0.3, 0.55);
  at(g, box(2.6, 0.03, 0.9, col(0xd8c8a0, { rough: 1 })), 0, 0.015, 0.25);   // двор
  g.userData.act = (p, ctx) => look(ctx, p);
  return g;
}

// (агент 1) Самарското знаме с верните цветове: малиновочервено горе, бяло, синьо долу; тъмен кръст
// със златни краища и малка икона на Богородица в средата.
FLAGS.samara1876 = (x, w, h) => {
  ['#a3123a', '#f4f1e6', '#2a4fa0'].forEach((c, i) => { x.fillStyle = c; x.fillRect(0, (i * h) / 3, w, h / 3 + 1); });
  const cx = w * 0.5, cy = h * 0.5, cw = w * 0.07, ch = h * 0.76, aw = w * 0.36, ah = h * 0.1;
  x.fillStyle = '#e0b84a'; x.fillRect(cx - cw / 2 - 3, cy - ch / 2 - 3, cw + 6, ch + 6); x.fillRect(cx - aw / 2 - 3, cy - h * 0.2 - ah / 2 - 3, aw + 6, ah + 6);
  x.fillStyle = '#1c1c1c'; x.fillRect(cx - cw / 2, cy - ch / 2, cw, ch); x.fillRect(cx - aw / 2, cy - h * 0.2 - ah / 2, aw, ah);
  x.fillStyle = '#e0b84a'; x.beginPath(); x.ellipse(cx, cy + h * 0.05, w * 0.07, h * 0.13, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#6a2a1a'; x.beginPath(); x.ellipse(cx, cy + h * 0.07, w * 0.04, h * 0.08, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#e8c39a'; x.beginPath(); x.arc(cx, cy - h * 0.02, h * 0.035, 0, Math.PI * 2); x.fill();
};

// (агент 1) Рилският манастир: двор, заграден от сгради с аркади на райета (червено и бяло),
// в средата — църква с три купола и високата каменна Хрельова кула. Предната стена е ниска, за да се вижда дворът.
// При клик камбаната на кулата се люлее, а куполите проблясват на слънцето.
export function rilaMonastery() {
  const g = new THREE.Group();
  const white = col(0xefe9dc, { rough: 0.9 }), roof = col(0x5a4636, { rough: 0.85 }), stone = col(0xa39a8a, { rough: 0.95 });
  const arches = paint(256, 64, (x, w, h) => {
    x.fillStyle = '#efe9dc'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      const cx = 16 + i * 32;
      for (let k = 0; k < 7; k++) { x.fillStyle = k % 2 ? '#f4f0e6' : '#a8442e'; x.beginPath(); x.arc(cx, 34, 15, Math.PI + (k * Math.PI) / 7, Math.PI + ((k + 1) * Math.PI) / 7); x.lineTo(cx, 34); x.fill(); }
      x.fillStyle = '#3a302a'; x.beginPath(); x.arc(cx, 34, 10, Math.PI, 0); x.fillRect(cx - 10, 34, 20, 30); x.fill();
    }
  });
  arches.map.wrapS = THREE.RepeatWrapping;
  const S = 3.0, Hb = 0.9;
  const wing = (w, x, z, ry, h = Hb) => {
    const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = ry; g.add(p);
    at(p, box(w, h, 0.4, white), 0, h / 2, 0);
    const a = new THREE.Mesh(new THREE.PlaneGeometry(w, h * 0.55), arches.clone()); a.material.map = arches.map.clone(); a.material.map.repeat.set(w / 1.2, 1); a.material.map.needsUpdate = true; a.position.set(0, h * 0.62, 0.201); p.add(a);
    at(p, box(w + 0.1, 0.06, 0.55, roof), 0, h + 0.03, 0.02);
  };
  wing(S, 0, -S / 2, 0); wing(S, -S / 2, 0, Math.PI / 2); wing(S, S / 2, 0, -Math.PI / 2);
  for (const s of [-1, 1]) wing(S * 0.36, s * S * 0.32, S / 2, Math.PI, 0.45);   // ниска предна стена с порта в средата
  at(g, box(S, 0.02, S, col(0xb9b2a2, { rough: 1 })), 0, 0.01, 0);   // дворът
  // Църквата с три купола.
  const ch = new THREE.Group(); ch.position.set(0.35, 0, 0.1); g.add(ch);
  at(ch, box(1.0, 0.55, 0.55, white), 0, 0.275, 0);
  const stripes = paint(128, 32, (x, w, h) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#a8442e' : '#efe9dc'; x.fillRect(i * 8, 0, 8, h); } });
  at(ch, new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.14), stripes), 0, 0.42, 0.276);
  const domeM = col(0x4a5a6a, { metal: 0.5, rough: 0.35 });
  const domes = [];
  for (const [x, r] of [[-0.32, 0.12], [0, 0.16], [0.32, 0.12]]) {
    at(ch, cyl(r * 0.9, r * 0.9, 0.14, white, 12), x, 0.62, 0);
    const d = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), domeM); d.position.set(x, 0.69, 0); ch.add(d); domes.push(d);
    at(ch, box(0.015, 0.1, 0.015, GOLD()), x, 0.69 + r + 0.05, 0);
  }
  // Хрельовата кула.
  const tw = new THREE.Group(); tw.position.set(-0.75, 0, -0.3); g.add(tw);
  at(tw, box(0.45, 1.6, 0.45, stone), 0, 0.8, 0);
  const tr = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.3, 4).rotateY(Math.PI / 4), roof); tr.position.y = 1.75; tw.add(tr);
  for (const y of [0.6, 1.0, 1.35]) at(tw, box(0.08, 0.14, 0.02, col(0x2c2a26)), 0, y, 0.23);
  const bell = new THREE.Group(); bell.position.set(0, 1.55, 0.24); tw.add(bell);
  at(bell, cyl(0.03, 0.06, 0.08, BRONZE(), 10), 0, -0.05, 0);
  g.userData.act = (p) => {
    bell.rotation.x = Math.sin(p * Math.PI * 6) * 0.5 * bump(p, 0, 1);
    domeM.emissive = domeM.emissive || new THREE.Color(); domeM.emissive.setHex(0x665522); domeM.emissiveIntensity = bump(p, 0.1, 0.9);
  };
  return g;
}

// (агент 1) Македонска фаланга: редица войници с кръгли бронзови щитове и дълги копия (сариси).
// При клик копията се свалят напред и фалангата прави няколко крачки, после се връща.
export function phalanx() {
  const g = new THREE.Group();
  const tunic = col(0xa8322a, { rough: 0.9 }), skin = col(0xd9a77a, { rough: 0.8 }), bronze = BRONZE(), wood = WOOD();
  const row = new THREE.Group(); g.add(row);
  const spears = [];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) {
    const s = new THREE.Group(); s.position.set(-0.75 + i * 0.5 + r * 0.25, 0, -r * 0.45); row.add(s);
    for (const lx of [-0.05, 0.05]) at(s, box(0.06, 0.4, 0.06, skin), lx, 0.2, 0);
    at(s, box(0.24, 0.36, 0.16, tunic), 0, 0.58, 0);
    at(s, sph(0.07, skin, 10, 8), 0, 0.84, 0);
    at(s, new THREE.Mesh(G('phHelm', () => new THREE.ConeGeometry(0.085, 0.16, 10)), bronze), 0, 0.93, 0);
    const shield = new THREE.Mesh(G('phShield', () => new THREE.CylinderGeometry(0.2, 0.2, 0.03, 20)), bronze); at(s, shield, 0, 0.58, 0.12, Math.PI / 2, 0, 0);
    at(s, sph(0.035, GOLD(), 8, 6), 0, 0.58, 0.14);
    const sp = new THREE.Group(); sp.position.set(0.14, 0.7, 0.05); s.add(sp);
    at(sp, cyl(0.014, 0.014, 2.4, wood, 6), 0, 1.0, 0);
    at(sp, new THREE.Mesh(G('phTip', () => new THREE.ConeGeometry(0.03, 0.14, 6)), IRON()), 0, 2.25, 0);
    sp.rotation.x = 0.15; spears.push([sp, r]);
  }
  g.userData.act = (p) => {
    const k = bump(p, 0.05, 0.95);
    for (const [sp, r] of spears) sp.rotation.x = 0.15 + (r ? 0.9 : 1.35) * Math.min(1, k * 1.8);
    row.position.z = 0.35 * k;
  };
  return g;
}
