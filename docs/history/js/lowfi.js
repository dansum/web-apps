// Опростена 3D сцена за уменията, които още са „В разработка“:
// модели или прости тела с етикети, по желание в среда (напр. разкоп с маса);
// клик показва кратък текст до обекта и пуска действието му.
import { createStage, labelSprite, mat, addHitBox, THREE, esc } from './kit.js';
import { buildModel } from './lowfi-models.js';
import { buildSetting } from './lowfi-settings.js';

// Всички материали на обекта (простото тяло има един, моделът — много).
function materialsOf(obj) {
  const out = [];
  obj.traverse((m) => { if (m.isMesh) for (const x of [].concat(m.material)) if (x && x.color && !out.includes(x)) out.push(x); });
  return out;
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

export function mountLowfi(container, objects = [], { onPick, setting: settingName = null } = {}) {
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
  let tableN = 0;

  const roots = new Map();
  const n = objects.length;
  objects.forEach((o, i) => {
    const g = new THREE.Group();
    // Разпознаваем модел (model), ако има; иначе просто тяло (shape).
    const built = o.model ? buildModel(o.model, o.size) : null;
    let mesh = built ? built.group : null;
    if (built?.act) acts.set(o.id, built);
    if (!mesh) {
      mesh = new THREE.Mesh(geometryFor(o.shape), mat(o.color || '#88aacc'));
      // scale е число или [x, y, z]
      if (Array.isArray(o.scale) && o.scale.length === 3) mesh.scale.set(...o.scale.map((v) => +v || 1));
      else mesh.scale.setScalar(+o.scale || 1);
      if (o.shape === 'torus' || o.shape === 'ring') mesh.rotation.x = Math.PI / 2.4;
    }
    g.add(mesh);
    const box = new THREE.Box3().setFromObject(mesh);
    const top = box.max.y;
    const label = labelSprite(o.label || o.id, { size: 0.3 });
    label.position.y = top + 0.35;
    g.add(label);
    // Позиция: от данните или по кръг.
    const a = (i / Math.max(1, n)) * Math.PI * 2;
    const slot = setting && o.place === 'table' ? setting.slots[(tableN++) % setting.slots.length] : null;
    if (slot) {
      g.position.set(slot.x, slot.y - box.min.y, slot.z);   // стои на масата
      if (tableN % 2 === 0) label.position.y += 0.5;   // етикетите на съседите не се застъпват
    }
    else {
      const pos = o.pos || [Math.cos(a) * 3, 0, Math.sin(a) * 3];
      g.position.set(pos[0], Math.max(0, pos[1] || 0) + (-box.min.y), pos[2]);
    }
    g.userData.still = !!slot;   // предметите на масата не подскачат и не се въртят
    g.userData.pickId = o.id;
    g.userData.baseY = g.position.y;
    g.userData.phase = i * 0.9;
    g.userData.top = label.position.y + 0.25;
    addHitBox(g, 0.7);
    scene.add(g);
    roots.set(o.id, g);
  });

  // Действие при клик: p от 0 до 1 за dur секунди. ctx дава пътя до изкопа и копаенето.
  const running = new Map();
  function play(id) {
    const a = acts.get(id), g = roots.get(id);
    if (!a || !g || running.has(id)) return;
    const home = new THREE.Vector3(0, 0, 0);
    const ctx = {
      travel: setting?.spot ? (k) => {
        const target = g.worldToLocal(setting.spot.clone());
        g.children[0].position.copy(home).lerp(target, k);
        g.children[0].position.y += Math.sin(Math.PI * k) * 0.6;   // дъга над масата
      } : null,
      dig: setting?.dig || null,
    };
    running.set(id, { a, ctx, t: 0 });
  }
  stage.tick((dt, t) => {
    for (const g of roots.values()) {
      if (g.userData.still) continue;
      g.position.y = g.userData.baseY + Math.sin(t * 1.4 + g.userData.phase) * 0.05;
      g.children[0].rotation.y += dt * 0.25;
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
    if (open) { open.remove(); open = null; }
    const o = objects.find((x) => x.id === id);
    const g = roots.get(id);
    if (!o || !g || !o.note) return;
    open = stage.bubble(g, `<b>${esc(o.label)}</b><br>${esc(o.note)}`, { lift: g.userData.top });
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
    setPickMode(on) {
      pickMode = on;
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
    dispose() { stage.dispose(); },
  };
}
