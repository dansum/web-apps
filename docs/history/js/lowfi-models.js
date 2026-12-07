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
  landmarks: () => import('./exp/hist/landmarks.js'),
  monastery: () => import('./exp/hist/monastery.js'),
  prehod: () => import('./exp/hist/prehod-places.js'),
  props: () => import('./exp/hist/props.js'),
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
  plane: ['war', 'biplane', [{ roundel: [] }], 2.2, G, 'drive'],   // без опознавателен знак (кръгът беше британски)
  planeBG: ['war', 'biplane', [{ roundel: [] }], 2.2, G, 'drive'],   // самолет без чужд опознавателен знак (български летци, 1912 г.)
  steamRocket: ['industrial', 'rocket', [], 2.2, G, 'drive'],   // локомотивът „Ракета“ на Стивънсън
  ruinWall: ['city', 'ruinWall', [2.4, { h: 1.2, t: 0.3 }], 2.4, G, 'look'],
  cafe: ['city', 'cafeTable', [], 1.4, G, 'look'],

  // ---------- стъпка 2: нови модели (props.js — на масата, landmarks.js — на земята) ----------
  // Действието е в самия модел (self).
  crown: ['props', 'crown', ['royal'], 0.8, T, 'self'],
  crownMedieval: ['props', 'crown', ['medieval'], 0.8, T, 'self'],
  crownWestern: ['props', 'crown', ['western'], 0.8, T, 'self'],
  crownImperial: ['props', 'crown', ['imperial'], 0.8, T, 'self'],
  crownPharaoh: ['props', 'crown', ['pharaoh'], 0.9, T, 'self'],
  crownFallen: ['props', 'crown', ['fallen'], 0.9, T, 'self'],
  wreathLaurel: ['props', 'wreath', ['laurel'], 0.8, T, 'self'],
  wreathOlive: ['props', 'wreath', ['olive'], 0.8, T, 'self'],
  wreathFlowers: ['props', 'wreath', ['flowers'], 1.0, T, 'self'],
  scepter: ['props', 'scepter', [], 0.9, T, 'self'],
  mapEurope: ['props', 'map', ['europe'], 1.1, T, 'self'],
  mapMigrations: ['props', 'map', ['migrations'], 1.1, T, 'self'],
  mapDiocese: ['props', 'map', ['diocese'], 1.1, T, 'self'],
  mapWorld: ['props', 'map', ['world'], 1.1, T, 'self'],
  mapRigas: ['props', 'map', ['rigas'], 1.1, T, 'self'],
  mapBalkans: ['props', 'map', ['balkans'], 1.1, T, 'self'],
  mapAfrica: ['props', 'map', ['africa'], 1.0, T, 'self'],
  mapSudeten: ['props', 'map', ['sudeten'], 1.1, T, 'self'],
  mapPoland: ['props', 'map', ['poland'], 1.1, T, 'self'],
  mapThrace: ['props', 'map', ['thrace'], 1.1, T, 'self'],
  mapEmpire: ['props', 'map', ['empire'], 1.1, T, 'self'],
  mapBanat: ['props', 'map', ['banat'], 1.1, T, 'self'],
  mapBorders: ['props', 'map', ['borders'], 1.1, T, 'self'],
  globe: ['props', 'globe', [], 0.9, T, 'self'],
  swordKnight: ['props', 'sword', ['knight'], 1.0, T, 'self'],
  swordGladius: ['props', 'sword', ['gladius'], 0.9, T, 'self'],
  swordBulgar: ['props', 'sword', ['bulgar'], 1.0, T, 'self'],
  shieldRound: ['props', 'shield', ['round'], 0.8, T, 'self'],
  shieldCrusader: ['props', 'shield', ['crusader'], 0.8, T, 'self'],
  helmetThracian: ['props', 'helmet', ['thracian'], 0.8, T, 'self'],
  helmetRoman: ['props', 'helmet', ['roman'], 0.8, T, 'self'],
  helmetSoldier: ['props', 'helmet', ['soldier'], 0.8, T, 'self'],
  helmetPith: ['props', 'helmet', ['pith'], 0.8, T, 'self'],
  sarissa: ['props', 'spear', ['sarissa'], 2.4, G, 'self'],
  lance: ['props', 'spear', ['lance'], 2.0, G, 'self'],
  trident: ['props', 'spear', ['trident'], 2.0, G, 'self'],
  pistol: ['props', 'firearm', ['pistol'], 0.8, T, 'self'],
  rifle: ['props', 'firearm', ['rifle'], 1.1, T, 'self'],
  bolt: ['props', 'bolt', [], 0.9, T, 'self'],
  candle: ['props', 'candle', ['single'], 0.9, T, 'self'],
  menorah: ['props', 'candle', ['menorah'], 0.9, T, 'self'],
  oilLamp: ['props', 'candle', ['oil'], 0.7, T, 'self'],
  bulbLamp: ['props', 'candle', ['bulb'], 0.8, T, 'self'],
  crossGold: ['props', 'cross', ['gold'], 1.0, T, 'self'],
  crossWood: ['props', 'cross', ['wood'], 0.8, T, 'self'],
  chiRho: ['props', 'cross', ['chiRho'], 0.8, T, 'self'],
  icon: ['props', 'picture', ['icon'], 0.9, T, 'self'],
  mosaic: ['props', 'picture', ['mosaic'], 0.9, T, 'self'],
  fresco: ['props', 'picture', ['fresco'], 1.0, T, 'self'],
  carpet: ['props', 'picture', ['carpet'], 1.0, T, 'self'],
  vitruvian: ['props', 'picture', ['vitruvian'], 0.9, T, 'self'],
  poster: ['props', 'picture', ['poster'], 0.9, T, 'self'],
  caveArt: ['props', 'picture', ['cave'], 1.8, G, 'self'],
  paintMonaLisa: ['props', 'picture', ['monaLisa'], 1.8, G, 'self'],
  paintLiberty: ['props', 'picture', ['liberty'], 1.8, G, 'self'],
  paintStonebreakers: ['props', 'picture', ['stonebreakers'], 1.8, G, 'self'],
  paintImpression: ['props', 'picture', ['impression'], 1.8, G, 'self'],
  paintScream: ['props', 'picture', ['scream'], 1.8, G, 'self'],
  paintKandinsky: ['props', 'picture', ['kandinsky'], 1.8, G, 'self'],
  paintDali: ['props', 'picture', ['dali'], 1.8, G, 'self'],
  paintGuernica: ['props', 'picture', ['guernica'], 1.8, G, 'self'],
  paintCubist: ['props', 'picture', ['cubist'], 1.8, G, 'self'],
  paintAthens: ['props', 'picture', ['athens'], 1.8, G, 'self'],
  portrait: ['props', 'picture', ['portrait'], 2.0, G, 'self'],
  scales: ['props', 'scales', ['plain'], 0.9, T, 'self'],
  scalesWeights: ['props', 'scales', ['weights'], 0.9, T, 'self'],
  plough: ['props', 'plough', [], 2.0, G, 'self'],
  sickle: ['props', 'tool', ['sickle'], 0.7, T, 'self'],
  axe: ['props', 'tool', ['axe'], 0.8, T, 'self'],
  handaxe: ['props', 'tool', ['handaxe'], 0.6, T, 'self'],
  scissors: ['props', 'tool', ['scissors'], 0.7, T, 'self'],
  hammerSickle: ['props', 'tool', ['hammerSickle'], 0.9, T, 'self'],
  sheaf: ['props', 'sheaf', [], 0.9, T, 'self'],
  chainBroken: ['props', 'chain', ['broken'], 0.8, T, 'self'],
  shackles: ['props', 'chain', ['shackles'], 0.8, T, 'self'],
  keys: ['props', 'chain', ['keys'], 0.7, T, 'self'],
  fasces: ['props', 'fasces', [], 0.9, T, 'self'],
  quill: ['props', 'quill', [], 0.9, T, 'self'],
  spinningWheel: ['props', 'spinningWheel', [], 0.9, T, 'self'],
  newspaper: ['props', 'newspaper', ['news'], 0.8, T, 'self'],
  newspaperForeign: ['props', 'newspaper', ['foreign'], 0.8, T, 'self'],
  newspaperEuro: ['props', 'newspaper', ['euro'], 0.8, T, 'self'],
  newspaperFree: ['props', 'newspaper', ['free'], 0.8, T, 'self'],
  newspaperPerestroika: ['props', 'newspaper', ['perestroika'], 0.8, T, 'self'],
  newspaperOrel: ['props', 'newspaper', ['orel'], 0.8, T, 'self'],
  abagar: ['props', 'newspaper', ['abagar'], 0.8, T, 'self'],
  sheetMusic: ['props', 'sheetMusic', [], 0.9, T, 'self'],
  cyrillic: ['props', 'letterBoard', ['cyrillic'], 0.9, T, 'self'],
  calendarSept: ['props', 'calendar', ['22', 'СЕПТЕМВРИ'], 0.7, T, 'self'],
  calendarEU: ['props', 'calendar', ['1', 'ЯНУАРИ', '2007'], 0.7, T, 'self'],
  idCard: ['props', 'idCard', ['idcard'], 0.7, T, 'self'],
  passport: ['props', 'idCard', ['passport'], 0.8, T, 'self'],
  goldenRecord: ['props', 'goldenRecord', [], 0.8, T, 'self'],
  pouch: ['props', 'small', ['pouch'], 0.7, T, 'self'],
  ball: ['props', 'small', ['ball'], 0.6, T, 'self'],
  bread: ['props', 'small', ['bread'], 0.7, T, 'self'],
  shell: ['props', 'small', ['shell'], 0.6, T, 'self'],
  eggs: ['props', 'small', ['eggs'], 0.7, T, 'self'],
  vial: ['props', 'small', ['vial'], 0.6, T, 'self'],
  vaccine: ['props', 'small', ['vaccine'], 0.7, T, 'self'],
  brokenGlass: ['props', 'small', ['glass'], 0.8, T, 'self'],
  bouquet: ['props', 'small', ['flowers'], 0.8, T, 'self'],
  ring: ['props', 'small', ['ring'], 0.6, T, 'self'],
  euroCoin: ['props', 'small', ['euro'], 0.7, T, 'self'],
  claypot: ['props', 'small', ['pot'], 0.7, T, 'self'],
  moonPrint: ['props', 'small', ['moon'], 0.8, T, 'self'],
  discus: ['props', 'small', ['discus'], 0.6, T, 'self'],
  clothRoll: ['props', 'small', ['clothRoll'], 0.8, T, 'self'],
  sash: ['props', 'small', ['sash'], 0.7, T, 'self'],
  pioneerScarf: ['props', 'small', ['scarf'], 0.7, T, 'self'],
  cockade: ['props', 'small', ['cockade'], 0.6, T, 'self'],
  yellowStar: ['props', 'small', ['yellowStar'], 0.7, T, 'self'],
  wings: ['props', 'small', ['wings'], 1.0, T, 'self'],
  umbrella: ['props', 'small', ['umbrella'], 0.9, T, 'self'],
  seal: ['props', 'small', ['stamp'], 0.8, T, 'self'],
  ticker: ['props', 'small', ['ticker'], 0.8, T, 'self'],
  network: ['props', 'small', ['network'], 0.9, T, 'self'],
  topHat: ['props', 'hat', ['top'], 0.7, T, 'self'],
  bowler: ['props', 'hat', ['bowler'], 0.7, T, 'self'],
  bicorne: ['props', 'hat', ['bicorne'], 0.8, T, 'self'],
  janissaryHat: ['props', 'hat', ['janissary'], 0.8, T, 'self'],
  turban: ['props', 'hat', ['turban'], 0.8, T, 'self'],
  militaryCap: ['props', 'hat', ['cap'], 0.7, T, 'self'],
  mask: ['props', 'hat', ['mask'], 0.8, T, 'self'],
  redStar: ['props', 'emblem', ['star'], 0.8, T, 'self'],
  kremlinStar: ['props', 'emblem', ['kremlin'], 0.8, T, 'self'],
  olympicRings: ['props', 'emblem', ['rings'], 0.9, T, 'self'],
  sunEmblem: ['props', 'emblem', ['sun'], 0.8, T, 'self'],
  amunDisc: ['props', 'emblem', ['amun'], 0.8, T, 'self'],
  perunSign: ['props', 'emblem', ['perun'], 0.8, T, 'self'],
  tangraSign: ['props', 'emblem', ['tangra'], 0.8, T, 'self'],
  owl: ['props', 'figurine', ['owl'], 0.7, T, 'self'],
  wolf: ['props', 'figurine', ['wolf'], 0.9, T, 'self'],
  eagle: ['props', 'figurine', ['eagle'], 0.8, T, 'self'],
  eagle2: ['props', 'figurine', ['eagle2'], 0.8, T, 'self'],
  gusla: ['props', 'instrument', ['gusla'], 0.8, T, 'self'],
  lyre: ['props', 'instrument', ['lyre'], 0.8, T, 'self'],
  flute: ['props', 'instrument', ['flute'], 0.8, T, 'self'],
  press: ['props', 'press', [], 1.0, T, 'self'],
  computer: ['props', 'computer', [], 1.6, G, 'self'],
  microphone: ['props', 'microphone', [], 0.9, T, 'self'],
  projector: ['props', 'projector', [], 0.9, T, 'self'],
  capsule: ['landmarks', 'capsule', [], 0.7, T, 'self'],
  berlinPiece: ['landmarks', 'berlinWall', ['piece'], 0.7, T, 'self'],
  // на земята
  flagBG: ['landmarks', 'flag', ['bg'], 2.4, G, 'self'],
  flagApril: ['landmarks', 'flag', ['april'], 2.4, G, 'self'],
  flagRebel: ['landmarks', 'flag', ['rebel'], 2.4, G, 'self'],
  flagSamara: ['landmarks', 'flag', ['samara'], 2.4, G, 'self'],
  flagCross: ['landmarks', 'flag', ['cross'], 2.4, G, 'self'],
  flagKnight: ['landmarks', 'flag', ['knight'], 2.4, G, 'self'],
  flagGreen: ['landmarks', 'flag', ['green'], 2.4, G, 'self'],
  flagUS13: ['landmarks', 'flag', ['us13'], 2.4, G, 'self'],
  flagSpain: ['landmarks', 'flag', ['es'], 2.4, G, 'self'],
  flagAlgeria: ['landmarks', 'flag', ['algeria'], 2.4, G, 'self'],
  flagOttoman: ['landmarks', 'flag', ['ottoman'], 2.4, G, 'self'],
  flagUSSR: ['landmarks', 'flag', ['ussr', { lowered: true }], 2.4, G, 'self'],
  tug: ['landmarks', 'flag', ['tug'], 2.4, G, 'self'],
  flagsAfrica: ['landmarks', 'flagRow', ['africa'], 2.6, G, 'self'],
  flagsEurope: ['landmarks', 'flagRow', ['europe19'], 2.6, G, 'self'],
  cannon: ['landmarks', 'cannon', ['bronze'], 2.0, G, 'self'],
  cannonSteel: ['landmarks', 'cannon', ['steel'], 2.0, G, 'self'],
  cherryCannon: ['landmarks', 'cannon', ['cherry'], 1.8, G, 'self'],
  hearth: ['landmarks', 'hearth', ['stones'], 1.3, G, 'self'],
  altarFire: ['landmarks', 'hearth', ['altar'], 1.6, G, 'self'],
  river: ['landmarks', 'water', ['river'], 2.8, G, 'self'],
  sea: ['landmarks', 'water', ['sea'], 2.8, G, 'self'],
  strait: ['landmarks', 'water', ['strait'], 2.8, G, 'self'],
  canal: ['landmarks', 'water', ['canal'], 2.8, G, 'self'],
  lake: ['landmarks', 'water', ['lake'], 2.8, G, 'self'],
  island: ['landmarks', 'water', ['island'], 2.8, G, 'self'],
  peak: ['landmarks', 'mountain', ['peak'], 2.4, G, 'self'],
  pass: ['landmarks', 'mountain', ['pass'], 2.6, G, 'self'],
  hill: ['landmarks', 'mountain', ['hill'], 2.4, G, 'self'],
  range: ['landmarks', 'mountain', ['range'], 2.8, G, 'self'],
  shipkaPeak: ['landmarks', 'mountain', ['shipka'], 2.4, G, 'self'],
  wheatField: ['landmarks', 'field', ['wheat'], 2.6, G, 'self'],
  meadow: ['landmarks', 'field', ['meadow'], 2.6, G, 'self'],
  battlefield: ['landmarks', 'field', ['battle'], 2.6, G, 'self'],
  cave: ['landmarks', 'cave', ['cave'], 2.4, G, 'self'],
  rockChurch: ['landmarks', 'cave', ['rockChurch'], 2.4, G, 'self'],
  pyramid: ['landmarks', 'pyramid', ['one'], 2.4, G, 'self'],
  giza: ['landmarks', 'pyramid', ['giza'], 2.8, G, 'self'],
  ziggurat: ['landmarks', 'ziggurat', [], 2.4, G, 'self'],
  sphinx: ['landmarks', 'sphinx', [], 2.4, G, 'self'],
  sarcophagus: ['landmarks', 'sarcophagus', [], 2.0, G, 'self'],
  lighthouse: ['landmarks', 'lighthouse', [], 2.6, G, 'self'],
  kaaba: ['landmarks', 'kaaba', [], 2.2, G, 'self'],
  gothic: ['landmarks', 'gothic', [], 2.6, G, 'self'],
  churchDoor: ['landmarks', 'churchDoor', [], 2.2, G, 'self'],
  brandenburg: ['landmarks', 'brandenburg', [], 2.6, G, 'self'],
  berlinWall: ['landmarks', 'berlinWall', ['wall'], 2.6, G, 'self'],
  ruins: ['landmarks', 'ruins', [], 2.4, G, 'self'],
  trireme: ['landmarks', 'ship', ['trireme'], 2.6, G, 'self'],
  greekShip: ['landmarks', 'ship', ['greek'], 2.4, G, 'self'],
  dromon: ['landmarks', 'ship', ['dromon'], 2.6, G, 'self'],
  landingCraft: ['landmarks', 'ship', ['landing'], 2.4, G, 'self'],
  fordT: ['landmarks', 'oldCar', ['fordT'], 1.8, G, 'self'],
  benz: ['landmarks', 'oldCar', ['benz'], 1.6, G, 'self'],
  tractor: ['landmarks', 'tractor', [], 1.8, G, 'self'],
  tankGrey: ['landmarks', 'tank2', ['grey'], 2.2, G, 'self'],
  tankGreen: ['landmarks', 'tank2', ['green'], 2.2, G, 'self'],
  spaceRocket: ['landmarks', 'rocket', [], 2.6, G, 'self'],
  tomb: ['landmarks', 'tomb', [], 2.4, G, 'self'],
  hut: ['landmarks', 'shelter', ['hut'], 2.0, G, 'self'],
  barn: ['landmarks', 'shelter', ['barn'], 2.4, G, 'self'],
  rails: ['landmarks', 'rails', ['line'], 2.6, G, 'self'],
  railsCamp: ['landmarks', 'rails', ['camp'], 2.6, G, 'self'],
  barbedWire: ['landmarks', 'barbedWire', [], 2.6, G, 'self'],
  dam: ['landmarks', 'dam', [], 2.6, G, 'self'],
  barricade: ['landmarks', 'barricade', [], 2.2, G, 'self'],
  roadRoman: ['landmarks', 'road', ['roman'], 2.8, G, 'self'],
  road: ['landmarks', 'road', ['asphalt'], 2.8, G, 'self'],
  autobahn: ['landmarks', 'road', ['autobahn'], 2.8, G, 'self'],
  bell: ['landmarks', 'bell', ['monastery'], 2.0, G, 'self'],
  libertyBell: ['landmarks', 'bell', ['liberty'], 2.0, G, 'self'],
  stage: ['landmarks', 'stage', ['theatre'], 2.4, G, 'self'],
  opera: ['landmarks', 'stage', ['opera'], 2.4, G, 'self'],
  cell: ['landmarks', 'cell', [], 2.2, G, 'self'],
  trojanHorse: ['landmarks', 'trojanHorse', [], 2.2, G, 'self'],
  vitrine: ['landmarks', 'vitrine', [], 1.8, G, 'self'],
  highJump: ['landmarks', 'highJump', [], 2.4, G, 'self'],
  folkCostume: ['landmarks', 'garment', ['folk'], 1.8, G, 'self'],
  toga: ['landmarks', 'garment', ['toga'], 1.8, G, 'self'],
  cassock: ['landmarks', 'garment', ['cassock'], 1.8, G, 'self'],
  redShirt: ['landmarks', 'garment', ['redshirt'], 1.8, G, 'self'],
  // стъпка 3: предмети за събития и институции
  timelineBG: ['props', 'timeline', ['bg'], 1.4, T, 'self'],
  timelineEra: ['props', 'timeline', ['era'], 1.4, T, 'self'],
  timelineMiddle: ['props', 'timeline', ['middle'], 1.4, T, 'self'],
  timelineModern: ['props', 'timeline', ['modern'], 1.4, T, 'self'],
  calendarYear1: ['props', 'calendar', ['1', 'ЯНУАРИ', '1 г. сл. Хр.'], 0.7, T, 'self'],
  calendarNov89: ['props', 'calendar', ['10', 'НОЕМВРИ', '1989'], 0.7, T, 'self'],
  mapPrincipality: ['props', 'map', ['principality'], 0.9, T, 'self'],
  mapRumelia: ['props', 'map', ['rumelia'], 0.9, T, 'self'],
  coatLion: ['props', 'emblem', ['lion'], 0.75, T, 'self'],
  mardukSign: ['props', 'emblem', ['marduk'], 0.75, T, 'self'],
  sdsSign: ['props', 'emblem', ['sds'], 0.75, T, 'self'],
  jesuitSign: ['props', 'emblem', ['ihs'], 0.75, T, 'self'],
  unEmblem: ['props', 'emblem', ['un'], 0.75, T, 'self'],
  ofSign: ['props', 'emblem', ['of'], 0.75, T, 'self'],
  tiara: ['props', 'hat', ['tiara'], 0.8, T, 'self'],
  pickelhaube: ['props', 'helmet', ['pickel'], 0.75, T, 'self'],
  shovel: ['props', 'tool', ['shovel'], 0.8, T, 'self'],
  crozier: ['props', 'crozier', [], 0.85, T, 'self'],
  oath: ['props', 'oath', [], 0.8, T, 'self'],
  estates: ['props', 'estates', [], 0.9, T, 'self'],
  divan: ['props', 'divan', [], 1.0, T, 'self'],
  planChart: ['props', 'planChart', [], 0.8, T, 'self'],
  amendment13: ['props', 'charter', ['us13'], 1.0, T, 'self'],   // 13-ата поправка: лист с печат на стойка
  synodikon: ['props', 'charter', ['boril'], 1.0, T, 'self'],     // Синодикът на цар Борил (1211 г.)
  udhr: ['props', 'charter', ['udhr'], 1.0, T, 'self'],           // Всеобщата декларация за правата на човека (1948 г.)
  parisTreaty: ['props', 'charter', ['paris'], 1.0, T, 'self'],   // Парижкият мирен договор (1947 г.), с печатите на страните
  bookUN: ['medieval', 'book', [0x2a5a9a], 0.8, T, 'open'],      // синя книга (Уставът на ООН)
  bookGreen: ['medieval', 'book', [0x2f5a3a], 0.8, T, 'open'],   // книга със зелена корица (за да се различава от съседна)
  bookRed: ['medieval', 'book', [0xb02a2a], 0.7, T, 'open'],     // червена книжка (напр. дневник)
  edictNantes: ['props', 'charter', ['nantes'], 1.0, T, 'self'],
  hattTanzimat: ['props', 'charter', ['tanzimat'], 1.0, T, 'self'],
  fermanExarchate: ['props', 'charter', ['ferman'], 1.0, T, 'self'],
  nurembergLaws: ['props', 'charter', ['nuremberg'], 1.0, T, 'self'],
  manifesto1908: ['props', 'charter', ['manifest'], 1.0, T, 'self'],
  saintsIcon: ['props', 'saintsIcon', [], 0.9, T, 'self'],        // икона на Кирил и Методий, „Съпокровители на Европа“
  // Конституции с вярно заглавие и година (constitution е само за тази от 1991 г.).
  constitution1879: ['props', 'constitutionBook', ['1879'], 1.2, T, 'self'],
  constitution1947: ['props', 'constitutionBook', ['1947'], 1.2, T, 'self'],
  constitution1971: ['props', 'constitutionBook', ['1971'], 1.2, T, 'self'],
  constitutionUS: ['props', 'constitutionBook', ['us'], 1.2, T, 'self'],
  flagsBalkan: ['landmarks', 'flagRow', ['balkans'], 2.4, G, 'self'],
  cottonField: ['landmarks', 'field', ['cotton'], 2.6, G, 'self'],
  jerusalem: ['landmarks', 'domeCity', [], 2.6, G, 'self'],
  petersburg: ['landmarks', 'spireCity', [], 2.6, G, 'self'],
  mirrorHall: ['landmarks', 'mirrorHall', [], 2.4, G, 'self'],
  wrapped: ['landmarks', 'wrapped', [], 1.6, G, 'self'],
  tribune: ['landmarks', 'tribune', [], 2.4, G, 'self'],
  trench: ['landmarks', 'trench', [], 2.4, G, 'self'],
  gdanskGate: ['landmarks', 'shipyardGate', [], 2.4, G, 'self'],
  // сгради и паметници, които трябва да се различават (бележки на тестерите)
  inscribedGreek: ['landmarks', 'inscribed', ['greek'], 1.8, G, 'self'],          // колона с гръцки надпис (Омуртаг)
  inscribedCyrillic: ['landmarks', 'inscribed', ['cyrillic'], 1.8, G, 'self'],    // колона с кирилски надпис (Иван Асен II, 1230 г.)
  milestone: ['landmarks', 'inscribed', ['latin'], 1.5, G, 'self'],               // римски пътен камък с латински надпис
  reichstag: ['landmarks', 'reichstag', [], 2.6, G, 'self'],
  stockExchange: ['landmarks', 'finance', ['exchange'], 2.4, G, 'self'],
  bank: ['landmarks', 'finance', ['bank'], 1.8, G, 'self'],
  euParliament: ['landmarks', 'euBuilding', ['parliament'], 2.4, G, 'self'],
  euCourt: ['landmarks', 'euBuilding', ['court'], 2.4, G, 'self'],
  colonnade: ['landmarks', 'colonnade', [], 2.0, G, 'self'],
  twistedColumn: ['landmarks', 'twistedColumn', [], 1.8, G, 'self'],
  steamer: ['landmarks', 'steamer', [], 2.6, G, 'self'],          // речен параход с колела (напр. „Радецки“)
  priceStall: ['landmarks', 'priceStall', [], 2.0, G, 'self'],    // сергия с цени, които растат (инфлация)
  suez: ['landmarks', 'water', ['suez'], 2.8, G, 'self'],         // прав канал в пустинята
  bosphorus: ['landmarks', 'water', ['bosphorus'], 2.8, G, 'self'], // проток с град (купол и минаре) на брега
  shipkaMonument: ['landmarks', 'shipkaMonument', [], 2.4, G, 'self'],   // Паметникът на свободата на Шипка: кула с лъв
  queue: ['landmarks', 'queue', [], 2.2, G, 'self'],                     // опашка от четирима души пред врата „ХЛЯБ“
  westminster: ['landmarks', 'westminster', [], 2.6, G, 'self'],         // Английският парламент (стар вид, без Биг Бен) – до XIX в.
  westminsterClock: ['landmarks', 'westminster', [{ clock: true }], 2.6, G, 'self'],   // с часовниковата кула – от 1859 г.
  versailles: ['landmarks', 'versailles', [], 2.6, G, 'self'],           // дворецът Версай
  ballotPaper: ['props', 'ballotPaper', [], 0.8, T, 'self'],          // (агент 2) бюлетина от референдума 1946 г.
  madaraRelief: ['props', 'madaraRelief', [], 2.4, G, 'self'],        // (агент 2) Мадарският конник — релеф в скала
  sermon: ['props', 'sermon', [], 1.0, T, 'self'],                    // (агент 2) папата проповядва пред хора (Клермон)
  folkSinger: ['props', 'folkSinger', [], 0.9, T, 'self'],            // (агент 2) народен певец; при клик излитат знаци ♪
  haidutCamp: ['props', 'haidutCamp', [], 2.4, G, 'self'],            // (агент 2) хайдушко леговище: пещера в скала, огън, борове
  petition: ['props', 'petition', [], 1.1, T, 'self'],                // (агент 2) писмо с много подписи на стойка (43-мата депутати)
  hagiaSophia: ['props', 'hagiaSophia', [], 2.8, G, 'self'],          // (агент 2) „Св. София“ в Константинопол, без минарета
  letterBook: ['props', 'letterBook', [], 0.9, T, 'self'],            // (агент 2) „За буквите“: книга на аналой с големи букви
  thracianHorseman: ['props', 'thracianHorseman', [], 0.9, T, 'self'], // (агент 1) оброчна плочка с Тракийския конник
  kazanlakTomb: ['props', 'kazanlakTomb', [], 2.4, G, 'self'],         // (агент 1) Казанлъшката гробница: могила с вход и фриз
  scrollGlagolitic: ['props', 'alphabetScroll', ['glagolitic'], 0.95, T, 'self'], // (агент 1) свитък с Ⰰ Ⰱ Ⰲ Ⰳ
  scrollCyrillic: ['props', 'alphabetScroll', ['cyrillic'], 0.95, T, 'self'],     // (агент 1) свитък с А Б В Г
  cuneiformTablet: ['props', 'writingTablet', ['cuneiform'], 0.6, T, 'self'],     // (агент 1) глинена плочка с клинове
  rosettaStone: ['props', 'writingTablet', ['rosetta'], 0.85, T, 'self'],         // (агент 1) Розетският камък: три пояса писмо
  phoenicianTablet: ['props', 'writingTablet', ['phoenician'], 0.75, T, 'self'],  // (агент 1) финикийски букви и звуците им
  townHall: ['landmarks', 'townHall', [], 2.2, G, 'self'],          // (агент 1) кметство с часовник и табела „ОБЩИНА“
  presidency: ['landmarks', 'presidency', [], 2.4, G, 'self'],      // (агент 1) президентство с гвардейци
  councilHall: ['landmarks', 'councilHall', [], 2.0, G, 'self'],    // (агент 1) заседание на общинския съвет
  scribeSchool: ['landmarks', 'mudbrickSchool', [], 2.2, G, 'self'], // (агент 1) училище за писари от кирпич
  riverNile: ['landmarks', 'rivers', ['nile'], 2.6, G, 'self'],      // (агент 1) Нил с делта
  riversMeso: ['landmarks', 'rivers', ['mesopotamia'], 2.6, G, 'self'], // (агент 1) Тигър и Ефрат с ниви между тях
  timelineBG3: ['props', 'timeline', ['bg3'], 1.4, T, 'self'],      // (агент 1) линия на времето с 681, 864 и 1878 г.
  twoTablets: ['props', 'twoTablets', [], 0.75, T, 'self'],         // (агент 1) скрижалите: две плочи с I–X
  anubis: ['props', 'anubis', [], 0.9, T, 'self'],                  // (агент 1) Анубис: черен чакал върху кутия
  memorial: ['landmarks', 'memorialObelisk', [], 2.0, G, 'self'],      // (агент 1) паметник на загиналите: обелиск с имена
  flagSamara1876: ['landmarks', 'flag', ['samara1876'], 2.4, G, 'self'], // (агент 1) Самарското знаме с верните цветове
  rilaMonastery: ['landmarks', 'rilaMonastery', [], 2.6, G, 'self'],   // (агент 1) Рилският манастир: двор, църква, кула
  phalanx: ['landmarks', 'phalanx', [], 2.2, G, 'self'],               // (агент 1) македонска фаланга с дълги копия
  rhyton: ['props', 'rhyton', [], 0.8, T, 'self'],                     // (агент 1) златен ритон с глава на елен
  frontLetter: ['props', 'frontLetter', [], 0.9, T, 'self'],           // (агент 1) плик с марка; листът излиза при клик
};
const DUR = { look: 3.2, turn: 2.6, drive: 2.6, rock: 3, wave: 2.4, light: 2.6, open: 2.6, self: 3.2 };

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
  self({ obj }, p, ctx) { obj.userData.act?.(p, ctx); },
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
