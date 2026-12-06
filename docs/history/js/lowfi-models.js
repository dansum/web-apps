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

// ---------- амфора в поставка: изсипва зърно в паница пред себе си (не към съседите) ----------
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
  bowl.position.set(-0.05, 0.11, 0.37); g.add(bowl);
  const heap = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xe3c25a));
  heap.position.set(-0.05, 0.03, 0.37); heap.scale.y = 0.01; g.add(heap);
  // Зърна в полет.
  const grains = [];
  const gG = new THREE.SphereGeometry(0.012, 6, 4), gM = mat(0xe8c860);
  for (let i = 0; i < 18; i++) { const s = new THREE.Mesh(gG, gM); s.visible = false; s.userData.ph = i / 18; g.add(s); grains.push(s); }
  return { root: g, parts: { tilt, heap, grains } };
}
function actAmphora({ tilt, heap, grains }, p) {
  const k = ease(seg(p, 0, 0.25)) * (1 - ease(seg(p, 0.75, 1)));
  tilt.rotation.x = 0.6 * k;   // накланя се напред, към паницата
  const pour = p > 0.25 && p < 0.75;
  heap.scale.y = 0.01 + 0.6 * seg(p, 0.25, 0.75) * (p < 0.98 ? 1 : 0);
  for (const s of grains) {
    s.visible = pour;
    if (!pour) continue;
    const f = (p * 6 + s.userData.ph) % 1;            // всяко зърно пада от гърлото до паницата
    s.position.set(-0.05 + (s.userData.ph - 0.5) * 0.04, 0.6 - 0.46 * f * f, 0.37);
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
  scroll: { make: scroll, size: 1.3, act: actScroll, dur: 4, place: 'table' },
  amphora: { make: amphoraOnStand, size: 1.5, act: actAmphora, dur: 3.5, place: 'table' },
  coin: { make: coin, size: 0.9, act: actCoin, dur: 3.2, place: 'table' },
  stele: { make: stele, size: 1.5, act: actStele, dur: 3, place: 'table' },
  trowel: { make: trowel, size: 1.1, act: actTrowel, dur: 4.5, place: 'table' },
};

// ---------- готови модели от преживяванията (js/exp/hist) ----------
// Зареждат се само ако сцената ги ползва. Всеки има място (table — на масата, ground — на земята)
// и общо действие, което показва за какво служи предметът:
//   look  — камерата отива по-близо до сградата и се връща (разглеждаме я);
//   turn  — предметът се завърта, за да се види от всички страни;
//   drive — превозното средство тръгва напред и се връща (в своето място, без да стига съседите);
//   rock  — корабът се люлее на вълните;
//   wave  — човекът вдига ръка за поздрав; знамето се развява;
//   light — лампата, екранът или огънят светват;
//   open  — книгата се отваря.
const MODS = {
  antiquity: () => import('./exp/hist/antiquity.js'),
  architecture: () => import('./exp/hist/architecture.js'),
  build: () => import('./exp/hist/build.js'),
  bulgar: () => import('./exp/hist/bulgar.js'),
  city: () => import('./exp/hist/city.js'),
  home: () => import('./exp/hist/home.js'),
  industrial: () => import('./exp/hist/industrial.js'),
  medieval: () => import('./exp/hist/medieval.js'),
  monastery: () => import('./exp/hist/monastery.js'),
  prehod: () => import('./exp/hist/prehod-places.js'),
  revival: () => import('./exp/hist/revival.js'),
  roman: () => import('./exp/hist/roman.js'),
  ships: () => import('./exp/hist/ships.js'),
  sofia: () => import('./exp/hist/sofia-places.js'),
  sofia43: () => import('./exp/hist/sofia1943.js'),
  thrace: () => import('./exp/hist/thrace.js'),
  war: () => import('./exp/hist/war1914.js'),
};
// [модул, функция, аргументи, размер, място, действие, { many: брой копия, tint: цвят (злато, сребро) }]
const T = 'table', G = 'ground';
const LIB = {
  // предмети на масата
  book: ['medieval', 'book', [0x7a2f22], 0.8, T, 'open'],
  bookStack: ['medieval', 'bookStack', [5], 0.9, T, 'turn'],
  jug: ['medieval', 'jug', [], 0.8, T, 'turn'],
  bowl: ['medieval', 'glazedBowl', [], 0.7, T, 'turn'],
  cup: ['thrace', 'paintedCup', [], 0.8, T, 'turn'],
  goldCup: ['thrace', 'paintedCup', [], 0.8, T, 'turn', { tint: 0xd4af37 }],
  silverCup: ['thrace', 'paintedCup', [], 0.8, T, 'turn', { tint: 0xc9ccd1 }],
  treasure: ['thrace', 'goldTable', [], 1.4, G, 'look'],   // масичка със златни съдове — стои на земята
  coins: ['thrace', 'coins', [], 0.9, T, 'turn'],
  keroseneLamp: ['home', 'keroseneLamp', [], 0.9, T, 'light'],
  bulb: ['home', 'bulbLamp', [], 0.9, T, 'light'],
  phone: ['home', 'rotaryPhone', [], 0.8, T, 'light'],
  smartphone: ['home', 'smartphone', [], 0.7, T, 'light'],
  radio: ['home', 'radio1960', [], 0.9, T, 'light'],
  tv: ['home', 'tv1960', [], 1.1, T, 'light'],
  letters: ['home', 'letterSet', [], 1.1, T, 'turn'],
  compass: ['ships', 'compass', [], 0.7, T, 'turn'],
  astrolabe: ['ships', 'astrolabe', [], 0.8, T, 'turn'],
  spices: ['ships', 'spiceSack', [], 0.8, T, 'turn'],
  crate: ['ships', 'crate', [], 0.9, T, 'turn'],
  barrel: ['ships', 'barrel', [], 0.9, T, 'turn'],
  ballot: ['prehod', 'ballotBox', [], 1.0, T, 'turn'],
  constitution: ['prehod', 'constitutionStand', [], 1.2, T, 'turn'],
  klepalo: ['monastery', 'klepalo', [], 1.0, T, 'turn'],
  reliquary: ['monastery', 'reliquary', [], 0.9, T, 'turn'],
  statue: ['architecture', 'statue', [], 1.3, T, 'turn'],
  machineGun: ['war', 'machineGun', [], 1.1, T, 'turn'],
  // хора и животни (на земята)
  person: ['build', 'figure', [{ tunic: 0x9a5a3a }], 1.6, G, 'wave'],
  ruler: ['build', 'figure', [{ tunic: 0x7a2a2a, cloak: 0xb0322b, hat: 0xd4af37, long: true }], 1.7, G, 'wave'],
  cleric: ['build', 'figure', [{ tunic: 0x222222, long: true, hat: 0x222222 }], 1.7, G, 'wave'],
  warrior: ['build', 'figure', [{ tunic: 0x6a6f55, hat: 0x8a8f99 }], 1.6, G, 'wave'],
  worker: ['build', 'figure', [{ tunic: 0x3f5f8a, legs: 0x2f3438 }], 1.6, G, 'wave'],
  woman: ['build', 'figure', [{ tunic: 0xb04a5a, long: true }], 1.6, G, 'wave'],
  rider: ['bulgar', 'rider', [], 1.8, G, 'drive'],
  horse: ['thrace', 'animal', ['horse'], 1.6, G, 'drive'],
  cow: ['thrace', 'animal', ['cow'], 1.5, G, 'drive'],
  sheep: ['thrace', 'animal', ['sheep'], 1.1, G, 'drive'],
  flag: ['prehod', 'flagPole', ['bg'], 1.8, G, 'wave'],
  flagEU: ['prehod', 'flagPole', ['eu'], 1.8, G, 'wave'],
  flagNATO: ['prehod', 'flagPole', ['nato'], 1.8, G, 'wave'],
  // сгради и места (на земята)
  church: ['medieval', 'tarnovoChurch', [], 2.2, G, 'look'],
  revivalChurch: ['revival', 'revivalChurch', [], 2.2, G, 'look'],
  bigChurch: ['monastery', 'bigChurch', [], 2.4, G, 'look'],
  rotunda: ['sofia', 'rotunda', [], 2.0, G, 'look'],
  cathedral: ['sofia', 'nevsky', [], 2.4, G, 'look'],
  basilica: ['architecture', 'basilica', [], 2.2, G, 'look'],
  mosque: ['city', 'mosque', [], 2.4, G, 'look'],
  minaret: ['sofia', 'minaret', [], 2.0, G, 'look'],
  monastery: ['monastery', 'monasteryGate', [], 2.2, G, 'look'],
  tower: ['monastery', 'defenseTower', [], 2.2, G, 'look'],
  fortGate: ['bulgar', 'fortGate', [], 2.4, G, 'look'],
  fortTower: ['bulgar', 'roundTower', [], 2.0, G, 'look'],
  wall: ['architecture', 'crenellatedWall', [2.4], 2.4, G, 'look'],
  gatehouse: ['medieval', 'gatehouse', [], 2.2, G, 'look'],
  palace: ['medieval', 'royalPalace', [], 2.4, G, 'look'],
  stonePalace: ['bulgar', 'stonePalace', [], 2.4, G, 'look'],
  parliament: ['sofia', 'parliament', [], 2.4, G, 'look'],
  stateBuilding: ['sofia', 'stateBuilding', [], 2.4, G, 'look'],                    // българска държавна сграда (със знаме)
  govBuilding: ['sofia', 'stateBuilding', [{ flagOn: false }], 2.4, G, 'look'],    // същата, без знаме — за чужди сгради
  monument: ['sofia', 'tsarMonument', [], 2.0, G, 'look'],
  school: ['revival', 'cellSchool', [], 2.2, G, 'look'],
  newSchool: ['revival', 'newSchool', [], 2.4, G, 'look'],
  chitalishte: ['revival', 'chitalishte', [], 2.4, G, 'look'],
  scriptorium: ['monastery', 'scriptorium', [], 2.4, G, 'look'],
  university: ['medieval', 'lectureHall', [], 2.4, G, 'look'],
  house: ['antiquity', 'house', [], 1.8, G, 'look'],
  town: ['city', 'mahalaHouse', [], 2.4, G, 'look', { many: 3 }],          // три къщи една до друга
  ancientTown: ['antiquity', 'house', [], 2.4, G, 'look', { many: 3 }],
  revivalHouse: ['revival', 'revivalHouse', [], 2.2, G, 'look'],
  medievalHouse: ['medieval', 'medievalHouse', [], 1.8, G, 'look'],
  thracianHouse: ['city', 'thracianHouse', [], 2.0, G, 'look'],
  yurt: ['bulgar', 'yurt', [], 1.8, G, 'look'],
  dugout: ['bulgar', 'dugout', [], 1.8, G, 'look'],
  panelBlock: ['home', 'panelBlock', [], 2.4, G, 'look'],
  europeanHouse: ['city', 'europeanHouse', [], 2.2, G, 'look'],
  temple: ['architecture', 'greekTemple', [], 2.4, G, 'look'],
  paganTemple: ['bulgar', 'paganTemple', [], 2.2, G, 'look'],
  theatre: ['architecture', 'romanTheatre', [], 2.4, G, 'look'],
  amphitheatre: ['architecture', 'amphitheatre', [], 2.4, G, 'look'],
  column: ['architecture', 'column', ['doric', { h: 1 }], 1.8, G, 'look'],
  inscribedColumn: ['bulgar', 'inscribedColumn', [], 1.8, G, 'look'],
  mound: ['roman', 'mound', [1.2, 0.6], 2.2, G, 'look'],
  tribune: ['prehod', 'tribune', [], 2.2, G, 'look'],
  roundTable: ['prehod', 'roundTableHall', [], 2.4, G, 'look'],
  negTable: ['home', 'table', [], 1.8, G, 'look'],
  stall: ['thrace', 'stall', [], 2.0, G, 'look'],
  station: ['sofia43', 'stationHouse', ['ГАРА'], 2.4, G, 'look'],
  factory: ['industrial', 'mill', [{ w: 6, d: 3, floors: 3, cutaway: false }], 2.4, G, 'look'],
  chimney: ['industrial', 'chimney', [6], 2.2, G, 'look'],
  engine: ['industrial', 'beamEngine', [], 2.0, G, 'look'],
  waterMill: ['industrial', 'waterMill', [], 2.0, G, 'look'],
  mine: ['industrial', 'headframe', [], 2.2, G, 'look'],
  bridge: ['medieval', 'stoneBridge', [2.4], 2.4, G, 'look'],
  tree: ['medieval', 'tree', [1], 1.8, G, 'look'],
  // превозни средства (на земята)
  ship: ['ships', 'caravel', [{ lite: true }], 2.4, G, 'rock'],
  warship: ['war', 'warship', [], 2.4, G, 'rock'],
  barge: ['industrial', 'barge', [], 2.2, G, 'rock'],
  tram: ['sofia43', 'tram', [], 2.4, G, 'drive'],
  locomotive: ['sofia43', 'locomotive', [], 2.4, G, 'drive'],
  wagon: ['sofia43', 'wagon', [], 2.4, G, 'drive'],
  car: ['home', 'car', [], 2.0, G, 'drive'],
  bus: ['home', 'bus', [], 2.4, G, 'drive'],
  bicycle: ['home', 'bicycle', [], 1.4, G, 'drive'],
  cart: ['medieval', 'cart', [], 2.0, G, 'drive'],
  truck: ['prehod', 'truck', [], 2.2, G, 'drive'],
  tank: ['war', 'tank', [], 2.2, G, 'drive'],
  plane: ['war', 'biplane', [], 2.2, G, 'drive'],
  steamRocket: ['industrial', 'rocket', [], 2.2, G, 'drive'],   // локомотивът „Ракета“ на Стивънсън
};
const DUR = { look: 3.2, turn: 2.6, drive: 2.6, rock: 3, wave: 2.4, light: 2.6, open: 2.6 };

// Зарежда модулите за моделите в сцената (веднъж). Без това buildModel не знае моделите от LIB.
const loaded = {};
export const LIB_NAMES = Object.keys(LIB);
export async function loadModels(names) {
  const need = [...new Set(names.filter((n) => LIB[n]).map((n) => LIB[n][0]))].filter((m) => !loaded[m]);
  await Promise.all(need.map(async (m) => { loaded[m] = await MODS[m](); }));
}
export function placeOf(name) { return MODELS[name]?.place || LIB[name]?.[4] || null; }

function materialsIn(obj) {
  const out = [];
  obj.traverse((m) => { if (m.isMesh) for (const x of [].concat(m.material)) if (x && !out.includes(x)) out.push(x); });
  return out;
}
function libModel(name) {
  const [mod, fn, args, size, , kind] = LIB[name];
  const make = loaded[mod]?.[fn];
  if (!make) return null;
  const { many = 1, tint = null } = LIB[name][6] || {};
  let obj = make(...args);
  if (many > 1) {   // селище: няколко еднакви сгради, леко разместени
    const grp = new THREE.Group(), w = new THREE.Box3().setFromObject(obj).getSize(new THREE.Vector3());
    for (let i = 0; i < many; i++) {
      const o = i ? make(...args) : obj;
      o.position.set((i - (many - 1) / 2) * w.x * 1.15, 0, (i % 2) * w.z * 0.6);
      o.rotation.y = (i - 1) * 0.15;
      grp.add(o);
    }
    obj = grp;
  }
  if (obj && !obj.isObject3D) obj = obj.root || obj.group || null;   // някои връщат { root }
  if (!obj) return null;
  if (tint != null) obj.traverse((m) => { if (m.isMesh) m.material = new THREE.MeshStandardMaterial({ color: tint, metalness: 0.8, roughness: 0.3 }); });
  const root = new THREE.Group(); root.add(obj);
  const parts = { root, obj };
  if (kind === 'open') {   // отворената книга е отделен модел; показваме я по време на действието
    const opened = make(args[0], true); opened.visible = false; root.add(opened); parts.opened = opened;
  }
  if (kind === 'light') {
    parts.mats = materialsIn(obj).filter((m) => m.emissive).map((m) => ({ m, e: m.emissive.getHex() }));
    const bulb = new THREE.PointLight(0xffd27a, 0, 3); bulb.position.y = 0.3; root.add(bulb); parts.bulb = bulb;
  }
  return { root, parts, size, kind };
}

const GENERIC = {
  look(parts, p, ctx) { ctx.look?.(p); },
  turn({ obj }, p) { obj.rotation.y = Math.PI * 2 * ease(p); },
  drive({ obj }, p) { obj.position.x = Math.sin(Math.PI * ease(p)) * 0.35 / (obj.parent?.scale.x || 1); },   // 0,35 м напред и назад
  rock({ obj }, p) { obj.rotation.z = Math.sin(p * Math.PI * 4) * 0.09 * (1 - p); obj.rotation.x = Math.sin(p * Math.PI * 3) * 0.04 * (1 - p); },
  wave({ obj }, p, ctx) {
    const arm = obj.userData.arms?.[1];
    if (arm) arm.rotation.z = Math.sin(Math.PI * seg(p, 0, 1)) * 2.4 + (p > 0.2 && p < 0.8 ? Math.sin(p * 40) * 0.25 : 0);
    if (obj.userData.wave && ctx.waveFlag) ctx.waveFlag(obj, p * 6);
    if (!arm && !obj.userData.wave) obj.rotation.y = Math.sin(Math.PI * p) * 0.6;
  },
  light({ mats, bulb }, p) {
    const on = p > 0.05 && p < 0.95;
    for (const { m, e } of mats) m.emissive.setHex(on ? 0x8a6a20 : e);
    bulb.intensity = on ? 2.5 : 0;
  },
  open({ obj, opened }, p) { const on = p > 0.1 && p < 0.9; obj.visible = !on; opened.visible = on; },
};

// Връща { group, act, dur } за модела, мащабиран до size, или null, ако няма такъв модел.
export function buildModel(name, size) {
  const def = MODELS[name];
  let root, parts, act, dur, base;
  if (def) {
    ({ root, parts } = def.make());
    act = def.act; dur = def.dur; base = def.size;
  } else if (LIB[name]) {
    const m = libModel(name);
    if (!m) return null;
    ({ root, parts } = m);
    act = GENERIC[m.kind]; dur = DUR[m.kind]; base = m.size;
  } else return null;
  const box = new THREE.Box3().setFromObject(root);
  const dims = box.getSize(new THREE.Vector3());
  root.scale.multiplyScalar((size || base) / Math.max(dims.x, dims.y, dims.z, 1e-3));
  // Долната част стои на y = 0, а моделът е в средата на мястото си.
  const b2 = new THREE.Box3().setFromObject(root), c = b2.getCenter(new THREE.Vector3());
  root.position.x -= c.x; root.position.z -= c.z; root.position.y -= b2.min.y;
  const group = new THREE.Group();
  group.add(root);
  return { group, dur, act: act ? (p, ctx) => act(parts, p, ctx) : null };
}
