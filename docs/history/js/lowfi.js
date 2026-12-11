// Опростена 3D сцена за уменията, които още са „В разработка“:
// модели или прости тела с етикети, по желание в среда (напр. разкоп с маса);
// клик показва кратък текст до обекта и пуска действието му.
import { createStage, labelSprite, mat, addHitBox, THREE, esc } from './kit.js';
import { buildModel, loadModels, placeOf } from './lowfi-models.js';
import { buildSetting } from './lowfi-settings.js';

// Всички материали на обекта (простото тяло има един, моделът — много).
function materialsOf(obj) {
  const out = [];
  obj.traverse((m) => { if (m.isMesh) for (const x of [].concat(m.material)) if (x && x.color && !out.includes(x)) out.push(x); });
  return out;
}

// Вълни по плата на знаме (геометрията е PlaneGeometry с 8 деления по дължина).
function wave(f, t) {
  const m = f.userData.wave; if (!m) return;
  if (!m.userData.x0) { m.geometry = m.geometry.clone(); const q = m.geometry.attributes.position; m.userData.x0 = Array.from({ length: q.count }, (_, i) => q.getX(i)); }
  const q = m.geometry.attributes.position;
  for (let i = 0; i < q.count; i++) { const x = m.userData.x0[i]; q.setZ(i, Math.sin(x * 9 - t * 4) * x * 0.12); }
  q.needsUpdate = true;
}

function geometryFor(shape) {
  switch (shape) {
    case 'sphere': return new THREE.SphereGeometry(0.6, 32, 20);
    case 'cylinder': return new THREE.CylinderGeometry(0.5, 0.5, 1.1, 32);
    case 'cone': return new THREE.ConeGeometry(0.6, 1.2, 32);
    case 'torus': return new THREE.TorusGeometry(0.5, 0.18, 16, 48);
    case 'capsule': return new THREE.CapsuleGeometry(0.35, 0.7, 8, 16);
    case 'ring': return new THREE.TorusGeometry(0.6, 0.06, 12, 64);
    case 'plane': return new THREE.BoxGeometry(1.4, 0.06, 1);
    case 'box':
    default: return new THREE.BoxGeometry(1, 1, 1);
  }
}

export function mountLowfi(container, objects = [], { onPick, onShow, setting: settingName = null } = {}) {
  // На тесен екран (телефон) камерата е по-назад, за да се виждат всички обекти.
  const narrow = (container.clientWidth || 800) < 560;
  // Среда (scene.setting): истинско място с маса; иначе — кръгла платформа.
  const probe = new THREE.Scene();
  const setting = settingName ? buildSetting(settingName, probe) : null;
  const cam = setting ? setting.cam[narrow ? 'narrow' : 'wide'] : [narrow ? [0, 5.2, 12.5] : [0, 3.6, 8], [0, 0.9, 0]];
  const stage = createStage(container, { camPos: cam[0], target: cam[1], ...(setting ? { background: setting.background } : {}) });
  const { scene } = stage;

  if (setting) {
    while (probe.children.length) scene.add(probe.children[0]);
    stage.tick((dt, t) => setting.tick(dt, t));
  } else {
    const ground = new THREE.Mesh(
      new THREE.CylinderGeometry(5, 5.2, 0.3, 64),
      mat(0xcfdcc6)
    );
    ground.position.y = -0.15;
    scene.add(ground);
  }
  const acts = new Map();   // id → { act, dur } за моделите с действие
  const roots = new Map();

  // Къде стои всеки обект: на масата (table), на земята (ground) или — без среда — по кръг.
  const placeFor = (o) => (setting ? (o.place || placeOf(o.model) || 'table') : null);
  const rows = { table: [], ground: [] };

  function build() {
    const n = objects.length;
    objects.forEach((o, i) => {
      const g = new THREE.Group();
      const place = placeFor(o);
      // Разпознаваем модел (model), ако има; иначе просто тяло (shape).
      const built = o.model ? buildModel(o.model, o.size) : null;
      let mesh = built ? built.group : null;
      if (built && place === 'ground') mesh.scale.setScalar(setting.groundScale || 1);
      if (built?.act) acts.set(o.id, built);
      if (!mesh) {
        mesh = new THREE.Mesh(geometryFor(o.shape), mat(o.color || '#88aacc'));
        // scale е число или [x, y, z]
        if (Array.isArray(o.scale) && o.scale.length === 3) mesh.scale.set(...o.scale.map((v) => +v || 1));
        else mesh.scale.setScalar(+o.scale || 1);
        if (o.shape === 'torus' || o.shape === 'ring') mesh.rotation.x = Math.PI / 2.4;
        if (place) {   // в среда простото тяло е с размер като на съседите си
          const d = new THREE.Box3().setFromObject(mesh).getSize(new THREE.Vector3());
          mesh.scale.multiplyScalar((place === 'table' ? 0.8 : 1.6) / Math.max(d.x, d.y, d.z, 1e-3));
        }
      }
      // На масата нищо не е по-високо от TALL: високите предмети иначе закриват сградите отзад.
      const TALL = setting?.tableMaxH || 99;
      if (place === 'table') { const h = new THREE.Box3().setFromObject(mesh).getSize(new THREE.Vector3()).y; if (h > TALL) mesh.scale.multiplyScalar(TALL / h); }
      g.add(mesh);
      // Отзад е по-далеч, затова етикетът е по-голям. На телефон камерата е по-далеч и етикетите са още по-едри.
      const label = labelSprite(o.label || o.id, { size: (place === 'ground' ? 0.42 : 0.3) * (narrow && place ? 1.6 : 1) });
      g.add(label);
      g.userData.label = label;
      g.userData.still = !!place;   // в среда предметите не подскачат и не се въртят сами
      g.userData.pickId = o.id;
      g.userData.phase = i * 0.9;
      if (!place) {
        const box = new THREE.Box3().setFromObject(mesh);
        label.position.y = box.max.y + 0.35;
        const a = (i / Math.max(1, n)) * Math.PI * 2;
        const pos = o.pos || [Math.cos(a) * 3, 0, Math.sin(a) * 3];
        g.position.set(pos[0], Math.max(0, pos[1] || 0) + (-box.min.y), pos[2]);
        finish(g);
      } else rows[place].push(g);
      scene.add(g);
      roots.set(o.id, g);
    });
    if (setting) for (const place of ['table', 'ground']) layoutRow(rows[place], place);
  }
  function finish(g) {
    g.userData.baseY = g.position.y;
    g.userData.top = g.userData.label.position.y + 0.25;
    addHitBox(g, narrow ? 1.2 : 0.7);   // на телефон малките предмети имат по-голяма невидима зона за докосване
  }
  // Подрежда реда по истинската ширина на всеки предмет, с празно място между тях.
  // Ако не се събират (на масата — до MAXW м), всички се смаляват еднакво. Така нищо не се застъпва.
  function layoutRow(list, place) {
    if (!list.length) return;
    // На телефон редът отзад е по-тесен, за да не излизат крайните сгради и етикетите им от кадъра.
    const GAP = place === 'table' ? 0.35 : 0.6, MAXW = place === 'table' ? 6.6 : narrow ? 12 : 17;
    const at = place === 'table' ? setting.tableAt(0, 1) : setting.groundAt(0, 1);
    const sizeOf = (g) => new THREE.Box3().setFromObject(g.children[0]).getSize(new THREE.Vector3());
    // На масата предметите се завъртат при клик, затова мястото им е колкото кръга, който описват.
    const widthOf = (g) => { const d = sizeOf(g); return place === 'table' ? Math.hypot(d.x, d.z) : d.x; };
    let ws = list.map(widthOf);
    const total = ws.reduce((a, w) => a + w, 0) + GAP * (list.length - 1);
    if (total > MAXW) {
      const f = (MAXW - GAP * (list.length - 1)) / (total - GAP * (list.length - 1));
      for (const g of list) g.children[0].scale.multiplyScalar(f);
      ws = list.map(widthOf);
    }
    // Ако на реда има място, всеки предмет получава поне ширината на етикета си.
    // Така етикетите стоят един до друг, точно над предметите, а не на етажи.
    const ls = list.map((g) => g.userData.label.scale.x + 0.15);
    const slots = ws.map((w, j) => Math.max(w, ls[j]));
    // Етикетите може да излизат малко извън масата; важно е самите предмети да са на нея.
    const S = slots.reduce((a, w) => a + w, 0) + GAP * (list.length - 1);
    const inside = S <= MAXW || (-S / 2 + (slots[0] + ws[0]) / 2 >= -MAXW / 2 && S / 2 - (slots[slots.length - 1] + ws[ws.length - 1]) / 2 <= MAXW / 2);
    if (inside) ws = slots;
    // Ако има място, разстоянието между предметите е по-голямо (до 1 м на масата, до 1,6 м на земята).
    const sum = ws.reduce((a, w) => a + w, 0), k = list.length;
    const gap = k > 1 ? Math.min(Math.max(GAP, (MAXW * 0.85 - sum) / (k - 1)), place === 'table' ? 1.0 : 1.6) : 0;
    let x = -(sum + gap * (k - 1)) / 2;
    const placed = [];   // етикети, които вече са сложени: [ляво, дясно, височина]
    list.forEach((g, j) => {
      const mesh = g.children[0];
      const box = new THREE.Box3().setFromObject(mesh), c = box.getCenter(new THREE.Vector3());
      g.position.set(x + ws[j] / 2 - c.x, at.y - box.min.y, at.z - c.z);
      x += ws[j] + gap;
      // Етикетът е над предмета; ако се застъпва със съсед, се качва ред по-горе.
      const label = g.userData.label, lw = label.scale.x + 0.1, cx = g.position.x + c.x;
      label.position.x = c.x;
      let y = box.max.y + 0.35;
      while (placed.some(([l, r, yy]) => cx - lw / 2 < r && cx + lw / 2 > l && Math.abs(yy - (g.position.y + y)) < label.scale.y + 0.08)) y += label.scale.y + 0.12;
      label.position.y = y;
      // Качен етикет се свързва с предмета с тънка линия, за да не изглежда, че е на съседа.
      if (y > box.max.y + 0.4) {
        const y0 = box.max.y + 0.04, y1 = y - label.scale.y / 2;
        const line = new THREE.Mesh(new THREE.BoxGeometry(0.022, y1 - y0, 0.022), new THREE.MeshBasicMaterial({ color: 0x5a6b7d, transparent: true, opacity: 0.8 }));
        line.position.set(c.x, (y0 + y1) / 2, label.position.z);
        g.add(line); g.userData.leader = line;
      }
      placed.push([cx - lw / 2, cx + lw / 2, g.position.y + y]);
      finish(g);
    });
  }
  // Достъпност: под сцената има бутон за всеки предмет (работи с клавиатура и екранен четец),
  // а текстът от балончето се прочита и в скрит ред. Платното има описание.
  let list = null, live = null;
  function buildList() {
    const canvas = container.querySelector('canvas');
    if (canvas) { canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', `3D сцена: ${objects.map((o) => o.label || o.id).join(', ')}`); }
    if (!container.parentElement) return;
    list = document.createElement('div');
    list.className = 'lowfi-list'; list.setAttribute('role', 'group'); list.setAttribute('aria-label', 'Предметите в сцената');
    for (const o of objects) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'lowfi-item'; b.textContent = o.label || o.id; b.dataset.id = o.id;
      b.addEventListener('click', () => clickObject(o.id));
      list.appendChild(b);
    }
    live = document.createElement('p'); live.className = 'sr-only'; live.setAttribute('aria-live', 'polite');
    container.after(list, live);
  }
  let disposed = false;
  const ready = loadModels(objects.map((o) => o.model).filter(Boolean))
    .catch((e) => console.error(e))
    .then(() => { if (!disposed) { build(); buildList(); } });
  container.__ready = ready;

  // Действие при клик: p от 0 до 1 за dur секунди. ctx дава пътя до изкопа, копаенето и погледа отблизо.
  const running = new Map();
  const _v = new THREE.Vector3();
  let spotId = null;   // предметът, към който сочи стъпката на статията
  let looking = 0, lookHome = null;   // колко сгради се разглеждат отблизо и откъде тръгна камерата
  function play(id) {
    const a = acts.get(id), g = roots.get(id);
    if (!a || !g || running.has(id)) return;
    const home = new THREE.Vector3(0, 0, 0);
    let back = null;
    const ctx = {
      travel: setting?.spot ? (k) => {
        const target = g.worldToLocal(setting.spot.clone());
        g.children[0].position.copy(home).lerp(target, k);
        g.children[0].position.y += Math.sin(Math.PI * k) * 0.6;   // дъга над масата
      } : null,
      dig: setting?.dig || null,
      // Камерата отива пред сградата и после се връща там, откъдето е тръгнала
      // (и когато две сгради се кликнат една след друга).
      look(p) {
        if (!back) {
          back = true;
          if (!looking++) lookHome = [stage.camera.position.toArray(), stage.controls.target.toArray()];
          const bx = new THREE.Box3().setFromObject(g.children[0]), c = bx.getCenter(new THREE.Vector3());
          const d = Math.max(3.6, bx.getSize(new THREE.Vector3()).length() * (narrow ? 1.5 : 1.1));   // цялата сграда в кадъра
          c.y += bx.getSize(new THREE.Vector3()).y * 0.35;   // малко по-горе: над сградата е балончето
          stage.flyTo([c.x, c.y + d * 0.4, c.z + d], [c.x, c.y, c.z], 0.9);
        } else if (p > 0.72 && back === true) {
          back = 'done';
          if (!--looking) stage.flyTo(lookHome[0], lookHome[1], 0.9);
        }
      },
      waveFlag: (f, t) => wave(f, t),
    };
    running.set(id, { a, ctx, t: 0 });
  }
  stage.tick((dt, t) => {
    for (const g of roots.values()) {
      if (g.userData.still) continue;
      g.position.y = g.userData.baseY + Math.sin(t * 1.4 + g.userData.phase) * 0.05;
      g.children[0].rotation.y += dt * 0.25;
    }
    // Докато предмет прави нещо, етикетите на другите избледняват, за да не го закриват.
    for (const [id, g] of roots) {
      const m = g.userData.label?.material; if (!m) continue;
      // Когато камерата разглежда сграда отблизо, етикетите се скриват: отблизо са огромни, а името е в балончето.
      // В статия стъпката сочи един предмет: етикетите на другите избледняват (на телефон се скриват), за да не се режат под балончето.
      const want = looking ? 0 : running.size && !running.has(id) ? 0.15 : spotId && spotId !== id ? (narrow ? 0 : 0.25) : 1;
      m.transparent = true; m.opacity += (want - m.opacity) * Math.min(1, dt * 8);
      const lm = g.userData.leader?.material; if (lm) lm.opacity = 0.8 * m.opacity;
      // Отблизо (статия, поглед към сграда) етикетът не расте: смалява се според разстоянието до камерата.
      const lb = g.userData.label; lb.userData.base ||= lb.scale.clone();
      const d = stage.camera.position.distanceTo(lb.getWorldPosition(_v));
      lb.scale.copy(lb.userData.base).multiplyScalar(Math.min(1, d / (narrow ? 14 : 7)));   // на телефон обичайното разстояние е по-голямо
    }
    for (const [id, r] of running) {
      r.t += dt / r.a.dur;
      const p = Math.min(1, r.t);
      r.a.act(p, r.ctx);
      if (p >= 1) { if (r.ctx.travel) r.ctx.travel(0); running.delete(id); }
    }
  });

  let open = null;
  function show(id) {
    spotId = null;
    if (open) { open.remove(); open = null; }
    const o = objects.find((x) => x.id === id);
    const g = roots.get(id);
    if (!o || !g || !o.note) return;
    open = stage.bubble(g, `<b>${esc(o.label)}</b><br>${esc(o.note)}`, { lift: g.userData.top });
    if (live) live.textContent = `${o.label}. ${o.note}`;
    onShow?.(id);
  }

  stage.onHover((r) => {
    for (const g of roots.values()) for (const m of materialsOf(g.children[0])) m.emissive?.setHex(g === r ? 0x333333 : 0x000000);
  });

  let pickMode = false;
  function clickObject(id) {
    if (pickMode && onPick) { onPick(id); return; }
    show(id);
    play(id);
  }
  stage.onClick((hit) => {
    if (!hit) { if (open) { open.remove(); open = null; } return; }
    clickObject(hit.root.userData.pickId);
  });

  container.__find = (id) => roots.get(id);
  container.__play = play;   // за автоматичните проверки
  container.__click = clickObject;
  return {
    stage,
    show,
    spot(id) { spotId = id || null; },
    setPickMode(on) {
      pickMode = on;
      list?.classList.toggle('picking', !!on);
      if (open) { open.remove(); open = null; }
    },
    flash(id, ok) {
      const g = roots.get(id);
      if (!g) return;
      for (const m of materialsOf(g.children[0])) {
        const old = m.color.getHex();
        m.color.setHex(ok ? 0x2fb36b : 0xe0443e);
        setTimeout(() => m.color.setHex(old), 900);
      }
    },
    ready,
    dispose() { disposed = true; list?.remove(); live?.remove(); stage.dispose(); },
  };
}
