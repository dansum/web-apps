// Среди (места) за опростените сцени (lowfi.js): scene.setting: "<име>".
// Средата дава земя, фон, маса с места за предметите и неща, които правят мястото познаваемо.
// Правилата са в .claude/skills/3d-scenes/SKILL.md.
import { mat, THREE } from './kit.js';
import { canvasTex, rnd } from './exp/hist/sources.js';

function speckle(base, dots, n, seed, rep) {
  return canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = base; x.fillRect(0, 0, w, h);
    const r = rnd(seed);
    for (let i = 0; i < n; i++) { x.fillStyle = dots[Math.floor(r() * dots.length)]; const s = 1 + r() * 3; x.fillRect(r() * w, r() * h, s, s); }
  }, rep);
}
const soil = (base, seed, rep = [1, 1]) => new THREE.MeshStandardMaterial({ map: speckle(base, ['rgba(60,40,25,0.45)', 'rgba(230,210,170,0.35)', 'rgba(120,110,100,0.6)'], 500, seed, rep), roughness: 1 });

// ---------- археологически разкоп ----------
// Отпред: полева маса (горната ѝ страна е на y = TABLE). Отзад: изкоп с въжета на квадрати и пробен квадрат,
// в който мистрията изстъргва пръстта. Встрани: купчина пръст, сито, сенник, кофа.
function dig(scene) {
  const TABLE = 0.85;
  const live = [];

  // Трева на парчета около дупката на изкопа (центърът на изкопа е PIT, размерът W × D).
  const PIT = { x: 0, z: -2.7 }, W = 6, D = 2.6, H = 0.55;
  const grassM = new THREE.MeshStandardMaterial({ map: speckle('#8cb565', ['rgba(90,130,60,0.35)', 'rgba(150,190,110,0.35)'], 500, 3, [10, 8]), roughness: 1 });
  const GX = 30, GZ = 20, hx = W / 2, hz = D / 2;
  for (const [x0, x1, z0, z1] of [[-GX, PIT.x - hx, -GZ, GZ], [PIT.x + hx, GX, -GZ, GZ], [PIT.x - hx, PIT.x + hx, -GZ, PIT.z - hz], [PIT.x - hx, PIT.x + hx, PIT.z + hz, GZ]]) {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), grassM);
    g.rotation.x = -Math.PI / 2; g.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); scene.add(g);
  }

  // Изкопът: тъмна пръст с пластове по стените, колчета и въжета.
  const pit = new THREE.Group(); pit.position.set(PIT.x, 0, PIT.z); scene.add(pit);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), soil('#a88a5e', 2, [3, 1.3]));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -H; pit.add(floor);
  const wallTex = canvasTex(128, 64, (x, w, h) => {
    ['#5e4a35', '#7a5f40', '#94744d', '#a88a5e'].forEach((b, i) => { x.fillStyle = b; x.fillRect(0, (i * h) / 4, w, h / 4 + 1); });
  }, [4, 1]);
  const wallM = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 1, side: THREE.DoubleSide });
  for (const [x, z, ry, len] of [[0, -D / 2, 0, W], [0, D / 2, Math.PI, W], [-W / 2, 0, Math.PI / 2, D], [W / 2, 0, -Math.PI / 2, D]]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(len, H), wallM); w.position.set(x, -H / 2, z); w.rotation.y = ry; pit.add(w);
  }
  // Утъпкана пръст по ръба на изкопа.
  const rim = soil('#7a6040', 4);
  for (const [x, z, w, d] of [[0, -D / 2 - 0.1, W + 0.4, 0.2], [0, D / 2 + 0.1, W + 0.4, 0.2], [-W / 2 - 0.1, 0, 0.2, D], [W / 2 + 0.1, 0, 0.2, D]]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, d), rim); r.position.set(x, 0.0, z); pit.add(r);
  }
  const stakeM = mat(0x8a6a44), ropeM = mat(0xf4f1e8);
  const xs = [-3, -1.5, 0, 1.5, 3], zs = [-1.3, 0, 1.3];
  for (const x of xs) for (const z of zs) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.5, 6), stakeM); s.position.set(x, 0.2, z); pit.add(s); }
  for (const z of zs) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, W, 5), ropeM); r.rotation.z = Math.PI / 2; r.position.set(0, 0.32, z); pit.add(r); }
  for (const x of xs) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, D, 5), ropeM); r.rotation.x = Math.PI / 2; r.position.set(x, 0.32, 0); pit.add(r); }
  // Пробният квадрат отпред вдясно: пласт пръст, под който е парче от глинен съд.
  const SQ = new THREE.Vector3(-1.9, -H, 0.5);   // отпред вляво: зад ниските предмети на масата   // център на квадрата в изкопа
  const layer = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.3, 1.2), soil('#6e5638', 5));
  layer.position.set(SQ.x, -H + 0.15, SQ.z); pit.add(layer);
  const shard = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.05, 16, 1, false, 0, Math.PI * 0.8), mat(0xb5651d, { side: THREE.DoubleSide }));
  shard.position.set(SQ.x - 0.1, -H + 0.03, SQ.z); shard.rotation.y = 0.6; pit.add(shard);
  // В останалите квадрати има по нещо, вече открито.
  const bone = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.3, 4, 8), mat(0xe8e0c8)); bone.rotation.z = Math.PI / 2; bone.position.set(1.8, -H + 0.05, -0.5); pit.add(bone);
  for (let i = 0; i < 5; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.26), mat(0xa59a86, { flat: true })); st.position.set(0.4 + i * 0.34, -H + 0.08, 0.7); st.rotation.y = (i % 2) * 0.2; pit.add(st); }

  // Купчина изкопана пръст.
  const heap = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), soil('#8a6c48', 11));
  heap.scale.set(1.4, 0.7, 1.1); heap.position.set(-5.4, 0, -3.2); scene.add(heap);

  // Сито на крачета; от него падат трохи пръст.
  const wood = mat(0x8a6440);
  const sieve = new THREE.Group(); sieve.position.set(-4.9, 0, -0.6); scene.add(sieve);
  for (const [x, z] of [[-0.5, -0.4], [-0.5, 0.4], [0.5, -0.4], [0.5, 0.4]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.9, 0.06), wood); l.position.set(x, 0.45, z); sieve.add(l); }
  for (const [w, d, x, z] of [[1.2, 0.06, 0, -0.5], [1.2, 0.06, 0, 0.5], [0.06, 1.0, -0.6, 0], [0.06, 1.0, 0.6, 0]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), wood); b.position.set(x, 0.92, z); sieve.add(b); }
  const net = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.96), mat(0x6b6f73, { wireframe: true })); net.rotation.x = -Math.PI / 2; net.position.y = 0.9; sieve.add(net);
  const crumbs = [];
  for (let i = 0; i < 12; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.035), mat(0x6e5638)); c.userData.ph = i / 12; c.userData.x = (rnd(i + 3)() - 0.5) * 0.8; sieve.add(c); crumbs.push(c); }
  const pile = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), heap.material); pile.scale.y = 0.35; sieve.add(pile);
  live.push((dt, t) => { for (const c of crumbs) { const f = (t * 0.5 + c.userData.ph) % 1; c.position.set(c.userData.x, 0.88 * (1 - f), (c.userData.ph - 0.5) * 0.5); } });

  // Сенник над изкопа: четири кола и платно, което леко се движи от вятъра.
  const shade = new THREE.Group(); shade.position.set(-1.4, 0, -3.0); scene.add(shade);
  for (const [x, z] of [[-1.9, -1.1], [-1.9, 1.1], [1.9, -1.1], [1.9, 1.1]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 8), wood); p.position.set(x, 1.3, z); shade.add(p); }
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.4, 12, 6), mat(0xe9e2cf, { side: THREE.DoubleSide }));
  cloth.rotation.x = -Math.PI / 2; cloth.position.y = 2.6; shade.add(cloth);
  const base = cloth.geometry.attributes.position.array.slice();
  live.push((dt, t) => {
    const a = cloth.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) a.setZ(i, base[i * 3 + 2] + Math.sin(t * 1.6 + base[i * 3] * 1.2) * 0.04);
    a.needsUpdate = true;
  });

  // Кофа и четка до изкопа.
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.34, 14), mat(0x2f6f8f)); bucket.position.set(3.8, 0.17, -0.9); scene.add(bucket);

  // Полевата маса.
  const table = new THREE.Group(); table.position.set(0, 0, 1.5); scene.add(table);
  const top = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.08, 1.7), mat(0xa77b4f)); top.position.y = TABLE - 0.04; table.add(top);
  for (const [x, z] of [[-3.4, -0.7], [-3.4, 0.7], [3.4, -0.7], [3.4, 0.7]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, TABLE - 0.08, 0.08), mat(0x7a5530)); l.position.set(x, (TABLE - 0.08) / 2, z); table.add(l); }
  // Мерило, бележник и молив на масата — за вида на работна маса.
  const tag = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.01, 0.07), mat(0xf2f2f2)); tag.position.set(3.1, TABLE + 0.005, 0.55); table.add(tag);
  for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.012, 0.07), mat(0x222222)); b.position.set(2.9 + i * 0.1, TABLE + 0.006, 0.55); if (i % 2) table.add(b); }
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.02, 0.5), mat(0xf5efdc)); pad.position.set(-3.1, TABLE + 0.01, 0.45); pad.rotation.y = 0.2; table.add(pad);

  // Места за предметите на масата (в световни координати).
  const slots = [-2.6, -1.3, 0, 1.3, 2.6].map((x) => new THREE.Vector3(x, TABLE, 1.4));
  const tableAt = (i) => slots[i % slots.length];
  const groundAt = (i, k) => new THREE.Vector3(k > 1 ? 4.6 * (i % 2 ? 1 : -1) : 4.6, 0, -0.6 - 1.8 * Math.floor(i / 2));   // встрани от изкопа
  const spot = new THREE.Vector3(pit.position.x + SQ.x, pit.position.y - H + 0.32, pit.position.z + SQ.z);   // над пробния квадрат

  return {
    background: 0xbcd9f0,
    cam: { wide: [[0, 5.6, 7.6], [0, 0.2, -0.9]], narrow: [[0, 8.6, 10.6], [0, 0.4, -0.6]] },
    tableAt, groundAt, spot,
    // p от 0 до 1: пластът пръст изтънява и се открива парчето от съд; при p = 0 всичко се връща.
    dig(p) {
      const h = 0.3 * (1 - p);
      layer.scale.y = Math.max(0.02, h / 0.3);
      layer.position.y = -H + Math.max(0.006, h / 2);
    },
    tick(dt, t) { for (const f of live) f(dt, t); },
  };
}

// ---------- общи места: маса отпред, сгради и хора на земята отзад ----------
// k предмета на масата се подреждат в средата ѝ през 1,4 м; k неща на земята — през 2,8 м.
function rowAt(step, y, z) {
  return (i, k) => new THREE.Vector3((i - (k - 1) / 2) * step * (k > 4 ? 0.92 : 1), y, z);
}
function fieldTable(scene, TABLE) {
  const table = new THREE.Group(); table.position.set(0, 0, 1.6); scene.add(table);
  const top = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.08, 1.5), mat(0xa77b4f)); top.position.y = TABLE - 0.04; table.add(top);
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.01, 1.3), mat(0xece4d0)); cloth.position.y = TABLE + 0.005; table.add(cloth);
  for (const [x, z] of [[-3.5, -0.6], [-3.5, 0.6], [3.5, -0.6], [3.5, 0.6]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, TABLE - 0.08, 0.08), mat(0x7a5530)); l.position.set(x, (TABLE - 0.08) / 2, z); table.add(l); }
}
function outdoor(scene, { paved }) {
  const TABLE = 0.85;
  const live = [];
  // Земя: трева или павета.
  const groundM = paved
    ? new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (x, w, h) => {
        x.fillStyle = '#b9b1a4'; x.fillRect(0, 0, w, h);
        x.strokeStyle = 'rgba(80,70,60,0.35)'; x.lineWidth = 2;
        for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) x.strokeRect(c * 16 + (r % 2) * 8, r * 16, 16, 16);
      }, [24, 16]), roughness: 1 })
    : new THREE.MeshStandardMaterial({ map: speckle('#8cb565', ['rgba(90,130,60,0.35)', 'rgba(150,190,110,0.35)'], 500, 3, [12, 8]), roughness: 1 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), groundM); ground.rotation.x = -Math.PI / 2; scene.add(ground);
  // Хълмове на хоризонта.
  const hillM = mat(paved ? 0x8fa58a : 0x7fa35e);
  for (const [x, z, r, h] of [[-14, -18, 9, 3.2], [2, -22, 12, 4.2], [17, -17, 8, 2.8]]) {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), hillM);
    hl.scale.y = h / r; hl.position.set(x, 0, z); scene.add(hl);
  }
  if (paved) {
    // Площад: улични лампи и пейка.
    // Лампите са отпред, встрани от масата: така не застават пред сградите отзад (и на телефон).
    for (const x of [-4.7, 4.7]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.6, 8), mat(0x3a3f44)); pole.position.set(x, 1.3, 3.4); scene.add(pole);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), mat(0xfff3cf, { emissive: 0x554422 })); lamp.position.set(x, 2.65, 3.4); scene.add(lamp);
    }
    const bench = new THREE.Group(); bench.position.set(-6.4, 0, 2.8); scene.add(bench);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.36), mat(0x8a5a2b)); seat.position.y = 0.42; bench.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 0.05), mat(0x8a5a2b)); back.position.set(0, 0.62, -0.16); bench.add(back);
    for (const x of [-0.5, 0.5]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.3), mat(0x3a3f44)); l.position.set(x, 0.21, 0); bench.add(l); }
  } else {
    // Поле: пътека и няколко дървета, чиито листа трептят.
    const path = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 40), mat(0xc8b48a)); path.rotation.x = -Math.PI / 2; path.rotation.z = 0.5; path.position.set(-12, 0.005, -6); scene.add(path);
    for (const [x, z, s] of [[-9.2, -5.6, 1.2], [9.4, -6.2, 1.4], [-10.5, 0.5, 1], [10.2, 0.8, 1.1], [3.6, -9.5, 1.3], [-4.5, -10, 1.2]]) {
      const tr = new THREE.Group(); tr.position.set(x, 0, z); scene.add(tr);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1 * s, 0.14 * s, 1.2 * s, 8), mat(0x6b4a2b)); trunk.position.y = 0.6 * s; tr.add(trunk);
      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8 * s, 1), mat(0x4f8a3a)); crown.position.y = 1.6 * s; tr.add(crown);
      const ph = x;
      live.push((dt, t) => { crown.rotation.z = Math.sin(t * 0.9 + ph) * 0.03; });
    }
  }
  fieldTable(scene, TABLE);
  return {
    background: 0xbcd9f0,
    cam: { wide: [[0, 5.8, 8.6], [0, 1.0, -1.7]], narrow: [[0, 9.2, 14.2], [0, 2.6, -2.6]] },
    groundScale: 1.35,
    tableMaxH: 1.1,      // високите предмети на масата не закриват сградите отзад   // сградите отзад са по-големи, за да не изглеждат като играчки
    tableAt: rowAt(1.4, TABLE, 1.55),
    groundAt: rowAt(3.1, 0, -3.4),
    tick(dt, t) { for (const f of live) f(dt, t); },
  };
}
const field = (scene) => outdoor(scene, { paved: false });
const square = (scene) => outdoor(scene, { paved: true });

// ---------- мемориал: за тежки теми (геноцид, лагери, репресии) ----------
// Тих, сив кът: каменна настилка, ниска гранитна стена отзад, тъмни кипариси. Без пейки и лампи.
// Предметите стоят на каменен постамент, а не на маса с покривка.
function memorial(scene) {
  const TABLE = 0.85;
  const groundM = new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#8f8f8c'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(50,50,50,0.35)'; x.lineWidth = 2;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) x.strokeRect(c * 32, r * 32, 32, 32);
  }, [20, 14]), roughness: 1 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), groundM); ground.rotation.x = -Math.PI / 2; scene.add(ground);
  const granite = mat(0x55585c);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(22, 1.6, 0.5), granite); wall.position.set(0, 0.8, -7.5); scene.add(wall);
  for (const [x, z, s] of [[-9, -6.5, 1.1], [-7.4, -6.6, 0.9], [7.6, -6.6, 1], [9.2, -6.4, 1.2], [-10.5, -1, 1], [10.4, -1.2, 1.1]]) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.45 * s, 3.2 * s, 8), mat(0x2f4a35)); c.position.set(x, 1.6 * s, z); scene.add(c);
  }
  const plinth = new THREE.Group(); plinth.position.set(0, 0, 1.6); scene.add(plinth);
  const top = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.12, 1.5), mat(0x6b6e72)); top.position.y = TABLE - 0.06; plinth.add(top);
  const body = new THREE.Mesh(new THREE.BoxGeometry(7.0, TABLE - 0.12, 1.2), mat(0x5c5f63)); body.position.y = (TABLE - 0.12) / 2; plinth.add(body);
  return {
    background: 0xc3c7cc,
    cam: { wide: [[0, 5.8, 8.6], [0, 1.0, -1.7]], narrow: [[0, 9.2, 14.2], [0, 2.6, -2.6]] },
    groundScale: 1.35,
    tableMaxH: 1.1,
    tableAt: rowAt(1.4, TABLE, 1.55),
    groundAt: rowAt(3.1, 0, -3.4),
    tick() {},
  };
}

const SETTINGS = { dig, field, square, memorial };

export function buildSetting(name, scene) {
  const f = SETTINGS[name];
  return f ? f(scene) : null;
}
