// Разпознаваеми 3D модели за опростените сцени (lowfi.js).
// В данните обектът казва model: "<име>" — тогава вместо просто тяло (shape) се рисува моделът.
// Всеки модел се мащабира автоматично до size (най-голямото измерение).
// act(parts, p, ctx) е действието при клик: p върви от 0 до 1 за dur секунди и накрая всичко се връща.
// Правилата са в .claude/skills/3d-scenes/SKILL.md.
import { mat, THREE } from './kit.js';
import { steleModel, canvasTex, inkTex, BRONZE } from './exp/hist/sources.js';
import { amphora } from './exp/hist/thrace.js';

const ease = (x) => x * x * (3 - 2 * x);
const seg = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));   // 0..1 в интервала [a, b]

// ---------- свитък: разгъва се ----------
function scroll() {
  const g = new THREE.Group();
  const paper = mat(0xe8d6a8);
  const rolls = [-1, 1].map((sx) => {
    const r = new THREE.Group();
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.42, 14), paper); roll.rotation.x = Math.PI / 2; r.add(roll);
    for (const z of [-0.24, 0.24]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), mat(0x6b4524)); k.position.z = z; r.add(k); }
    r.position.set(sx * 0.2, 0.055, 0); g.add(r); return r;
  });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshStandardMaterial({ map: inkTex(8), roughness: 0.9, side: THREE.DoubleSide }));
  sheet.rotation.x = -Math.PI / 2; sheet.rotation.z = Math.PI / 2; sheet.position.y = 0.012; g.add(sheet);
  const set = (open) => {   // open: 0 — навит, 1 — разгънат
    const x = 0.07 + 0.13 * open;
    rolls[0].position.x = -x; rolls[1].position.x = x;
    sheet.scale.y = Math.max(0.02, (2 * x - 0.08) / 0.4);
  };
  set(0);
  return { root: g, parts: { set } };
}
function actScroll({ set }, p) { set(ease(seg(p, 0, 0.3)) * (1 - ease(seg(p, 0.75, 1)))); }

// ---------- монета на поставка: обръща се ----------
function coinFace(draw) {
  return canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#b07a40'; x.fillRect(0, 0, w, h); draw(x); });
}
function coin() {
  const front = coinFace((x) => {   // глава в профил (като на монетите на Филип II)
    x.fillStyle = '#7a4f24'; x.beginPath(); x.arc(64, 60, 26, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#b07a40'; x.beginPath(); x.arc(74, 54, 18, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#7a4f24'; x.fillRect(40, 84, 48, 8);
    x.strokeStyle = '#7a4f24'; x.lineWidth = 3; x.beginPath(); x.arc(64, 64, 56, 0, Math.PI * 2); x.stroke();
  });
  const back = coinFace((x) => {   // кон и името на царя: ΦΙΛΙΠΠΟΥ — „на Филип“
    x.fillStyle = '#6e4620';
    x.beginPath(); x.ellipse(62, 66, 26, 13, 0, 0, Math.PI * 2); x.fill();          // тяло
    x.beginPath(); x.ellipse(88, 46, 8, 16, 0.5, 0, Math.PI * 2); x.fill();         // шия и глава
    for (const lx of [44, 52, 72, 80]) x.fillRect(lx, 74, 5, 22);                   // крака
    x.fillRect(32, 58, 8, 22);                                                         // опашка
    x.font = 'bold 15px serif'; x.fillStyle = '#5a3a18'; x.fillText('ΦΙΛΙΠΠΟΥ', 28, 116);
  });
  const side = mat(BRONZE, { metalness: 0.6, roughness: 0.4 });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.035, 28), [side,
    new THREE.MeshStandardMaterial({ map: back, metalness: 0.5, roughness: 0.45 }),
    new THREE.MeshStandardMaterial({ map: front, metalness: 0.5, roughness: 0.45 })]);
  m.rotation.x = Math.PI / 2;           // лицето гледа към зрителя
  const spin = new THREE.Group(); spin.add(m); spin.position.y = 0.26;
  const g = new THREE.Group(); g.add(spin);
  // Дървена поставка с прорез.
  const wood = mat(0x7a5530);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.14), wood); base.position.y = 0.025; g.add(base);
  for (const z of [-0.03, 0.03]) { const lip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.02), wood); lip.position.set(0, 0.07, z); g.add(lip); }
  return { root: g, parts: { spin } };
}
function actCoin({ spin }, p) { spin.rotation.y = Math.PI * ease(seg(p, 0, 0.35)) + Math.PI * ease(seg(p, 0.7, 1)); }

// ---------- амфора в поставка: изсипва зърно в паница ----------
function amphoraOnStand() {
  const g = new THREE.Group();
  const tilt = new THREE.Group(); tilt.position.set(-0.05, 0.12, 0); g.add(tilt);
  const a = amphora(0xb5651d); tilt.add(a);   // дъното е на оста на накланяне
  // Поставка: дървен пръстен на три крачета.
  const wood = mat(0x7a5530);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.014, 6, 18), wood); ring.rotation.x = Math.PI / 2; ring.position.set(-0.05, 0.2, 0); g.add(ring);
  for (let i = 0; i < 3; i++) { const an = i * 2.1; const l = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.21, 6), wood); l.position.set(-0.05 + Math.cos(an) * 0.1, 0.1, Math.sin(an) * 0.1); g.add(l); }
  // Глинена паница.
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(0x9c5a2c, { side: THREE.DoubleSide }));
  bowl.position.set(0.55, 0.11, 0); g.add(bowl);
  const heap = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xe3c25a));
  heap.position.set(0.55, 0.03, 0); heap.scale.y = 0.01; g.add(heap);
  // Зърна в полет.
  const grains = [];
  const gG = new THREE.SphereGeometry(0.012, 6, 4), gM = mat(0xe8c860);
  for (let i = 0; i < 18; i++) { const s = new THREE.Mesh(gG, gM); s.visible = false; s.userData.ph = i / 18; g.add(s); grains.push(s); }
  return { root: g, parts: { tilt, heap, grains } };
}
function actAmphora({ tilt, heap, grains }, p) {
  const k = ease(seg(p, 0, 0.25)) * (1 - ease(seg(p, 0.75, 1)));
  tilt.rotation.z = -0.9 * k;
  const pour = p > 0.25 && p < 0.75;
  heap.scale.y = 0.01 + 0.6 * seg(p, 0.25, 0.75) * (p < 0.98 ? 1 : 0);
  for (const s of grains) {
    s.visible = pour;
    if (!pour) continue;
    const f = (p * 6 + s.userData.ph) % 1;            // всяко зърно пада от гърлото до паницата
    s.position.set(0.45 + 0.1 * f, 0.5 - 0.4 * f * f, (s.userData.ph - 0.5) * 0.04);
  }
}

// ---------- каменна плоча: редовете светват ----------
function stele() {
  const g = new THREE.Group();
  const s = steleModel(); g.add(s);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.08), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0, depthWrite: false }));
  glow.position.set(0, 0.7, 0.075); g.add(glow);
  return { root: g, parts: { glow } };
}
function actStele({ glow }, p) {
  glow.material.opacity = p < 0.95 ? 0.55 : 0;
  glow.position.y = 0.7 - 0.6 * p;                     // отгоре надолу, ред по ред
}

// ---------- мистрия: отива до изкопа и изстъргва пръстта ----------
function trowel() {
  const g = new THREE.Group();
  const steel = mat(0x9aa3ad, { metalness: 0.7, roughness: 0.35 });
  const blade = new THREE.Shape();
  blade.moveTo(0, 0.5); blade.lineTo(0.17, 0.12); blade.lineTo(0, 0); blade.lineTo(-0.17, 0.12); blade.closePath();
  const bm = new THREE.Mesh(new THREE.ExtrudeGeometry(blade, { depth: 0.012, bevelEnabled: false }), steel);
  bm.rotation.x = -Math.PI / 2; bm.position.y = 0.012;
  g.add(bm);
  const shank = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 8), steel);
  shank.position.set(0, 0.08, 0.05); shank.rotation.x = 0.69;
  g.add(shank);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.32, 14), mat(0x8a5a2b, { roughness: 0.8 }));
  handle.rotation.x = Math.PI / 2; handle.position.set(0, 0.14, 0.26);
  g.add(handle);
  g.rotation.y = Math.PI * 0.75;                       // лежи на масата с острието настрани
  const wrap = new THREE.Group(); wrap.add(g);
  return { root: wrap, parts: { tool: g } };
}
// ctx.travel(p) мести целия предмет до изкопа и обратно; ctx.dig(p) маха пръстта.
function actTrowel({ tool }, p, ctx) {
  const go = ease(seg(p, 0, 0.25)), back = ease(seg(p, 0.8, 1));
  ctx.travel?.(go * (1 - back));
  const scraping = p > 0.25 && p < 0.8;
  tool.rotation.x = scraping ? 0.35 : 0;
  tool.position.x = scraping ? Math.sin(seg(p, 0.25, 0.8) * Math.PI * 8) * 0.18 : 0;
  if (scraping) ctx.dig?.(seg(p, 0.25, 0.8));
}

export const MODELS = {
  scroll: { make: scroll, size: 1.3, act: actScroll, dur: 4 },
  amphora: { make: amphoraOnStand, size: 1.5, act: actAmphora, dur: 3.5 },
  coin: { make: coin, size: 0.9, act: actCoin, dur: 3.2 },
  stele: { make: stele, size: 1.5, act: actStele, dur: 3 },
  trowel: { make: trowel, size: 1.1, act: actTrowel, dur: 4.5 },
};

// Връща { group, act, dur } за модела, мащабиран до size, или null, ако няма такъв модел.
export function buildModel(name, size) {
  const def = MODELS[name];
  if (!def) return null;
  const { root, parts } = def.make();
  const box = new THREE.Box3().setFromObject(root);
  const dims = box.getSize(new THREE.Vector3());
  root.scale.multiplyScalar((size || def.size) / Math.max(dims.x, dims.y, dims.z, 1e-3));
  const group = new THREE.Group();
  group.add(root);
  return { group, dur: def.dur, act: def.act ? (p, ctx) => def.act(parts, p, ctx) : null };
}
