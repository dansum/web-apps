// Проверки на физиката: всеки тест сравнява симулацията с формула или с измерване.
// Physics checks: each test compares the simulation with a formula or a published measurement.
import { loadMujoco, Sim } from './sim.js';
import { buildXML, rgba } from './world.js';
import { G, MAT, geomAttrs } from './materials.js';
import { ROBOTS, robotById } from './robots/index.js';
import { CAR_PARAMS as CP } from './robots/car.js';

const plain = (extra, opt = {}) => buildXML([], { room: false, objects: false, extra, ...opt });

function stepUntil(s, cond, tMax) { while (s.time < tMax) { s.step(); if (cond()) return true; } return false; }

export const CHECKS = [
  {
    id: 'fall', name: { bg: 'Свободно падане от 1 m', en: 'Free fall from 1 m', de: 'Freier Fall aus 1 m' },
    expect: 't = √(2h/g) = 0,4515 s (стоманено топче, въздухът забавя < 0,1 %)',
    run(mj) {
      const s = new Sim(mj, plain(`<body name="b" pos="0 0 1.02"><freejoint/><geom type="sphere" size="0.02" ${geomAttrs('steel')}/></body>`));
      const z = () => s.d.qpos[2] - 0.02;
      let prev = z(), tPrev = 0;
      stepUntil(s, () => { const v = z(); if (v <= 0) return true; prev = v; tPrev = s.time; return false; }, 2);
      const t = tPrev + (s.time - tPrev) * prev / (prev - z());
      const ref = Math.sqrt(2 / G), err = (t - ref) / ref;
      s.free();
      return { value: `${t.toFixed(4)} s`, ok: Math.abs(err) < 0.005, note: `${(err * 100).toFixed(2)} %` };
    }
  },
  {
    id: 'pendulum', name: { bg: 'Махало 1 m, 2°', en: 'Pendulum 1 m, 2°', de: 'Pendel 1 m, 2°' },
    expect: 'T = 2π√(L/g)·(1 + θ²/16) = 2,0064 s',
    run(mj) {
      const th = 2 * Math.PI / 180;
      const s = new Sim(mj, plain(`<body name="p" pos="0 0 2"><joint name="h" type="hinge" axis="0 1 0"/><geom type="sphere" size="0.01" pos="0 0 -1" ${geomAttrs('steel')}/></body>`));
      s.d.qpos[0] = th;
      const cross = [];
      let prev = s.d.qpos[0], tp = 0;
      while (s.time < 9 && cross.length < 5) { tp = s.time; s.step(); const q = s.d.qpos[0]; if (prev > 0 && q <= 0) cross.push(tp + (s.time - tp) * prev / (prev - q)); prev = q; }
      const T = (cross[4] - cross[0]) / 4, ref = 2 * Math.PI * Math.sqrt(1 / G) * (1 + th * th / 16), err = (T - ref) / ref;
      s.free();
      return { value: `${T.toFixed(4)} s`, ok: Math.abs(err) < 0.002, note: `${(err * 100).toFixed(3)} %` };
    }
  },
  {
    id: 'tennis', name: { bg: 'Отскок на тенис топка (ITF)', en: 'Tennis ball bounce (ITF)', de: 'Tennisball-Rückprall (ITF)' },
    expect: 'пусната от 254 cm, отскача до 135–147 cm',
    run(mj) {
      const s = new Sim(mj, plain(`<body name="b" pos="0 0 ${2.54 + 0.0335}"><freejoint/><geom type="sphere" size="0.0335" ${geomAttrs('tennis', { mass: 0.0577, condim: 6, torsion: 0.002, roll: 0.0003 })}/></body>`));
      let bounced = false, top = 0;
      while (s.time < 3) { s.step(); const z = s.d.qpos[2] - 0.0335, vz = s.d.qvel[2]; if (!bounced && vz > 0) bounced = true; if (bounced) { top = Math.max(top, z); if (vz < 0) break; } }
      s.free();
      return { value: `${(top * 100).toFixed(1)} cm`, ok: top >= 1.35 && top <= 1.47, note: `e = ${Math.sqrt(top / 2.54).toFixed(3)}` };
    }
  },
  {
    id: 'incline', name: { bg: 'Буково кубче на наклон', en: 'Beech cube on an incline', de: 'Buchenwürfel auf schiefer Ebene' },
    expect: 'стои при 18,8° (под ъгъла на триене 21,8°); при 24,8° се плъзга с a = g(sinθ − μcosθ) = 0,553 m/s²',
    run(mj) {
      const mu = MAT.beech.mu, th0 = Math.atan(mu);
      const one = th => {
        const s = new Sim(mj, plain(`<geom type="box" size="1 0.3 0.02" euler="0 ${-th} 0" pos="0 0 0.5" ${geomAttrs('beech')}/>` +
          `<body name="c" pos="${-0.0 * Math.cos(th)} 0 ${0.5 + 0.07 / Math.cos(th)}" euler="0 ${-th} 0"><freejoint/><geom type="box" size="0.05 0.05 0.05" ${geomAttrs('beech', { condim: 4 })}/></body>`, { room: false }));
        stepUntil(s, () => false, 0.5);
        const x0 = [s.d.qpos[0], s.d.qpos[2]], t0 = s.time;
        stepUntil(s, () => false, 1.5);
        const d = Math.hypot(s.d.qpos[0] - x0[0], s.d.qpos[2] - x0[1]), T = s.time - t0;
        s.free();
        return { d, T };
      };
      const st = one(th0 - 3 * Math.PI / 180);
      // плъзгане: плочата се издига към +x, кубчето тръгва от горния край и се плъзга към −x
      const th = th0 + 3 * Math.PI / 180, aRef = G * (Math.sin(th) - mu * Math.cos(th));
      const s2 = new Sim(mj, plain(`<geom type="box" size="2 0.3 0.02" euler="0 ${-th} 0" pos="0 0 1" ${geomAttrs('beech')}/>` +
        `<body name="c" pos="${0.8 * Math.cos(th)} 0 ${1 + 0.8 * Math.sin(th) + 0.07 / Math.cos(th)}" euler="0 ${-th} 0"><freejoint/><geom type="box" size="0.05 0.05 0.05" ${geomAttrs('beech', { condim: 4 })}/></body>`, { room: false }));
      stepUntil(s2, () => false, 0.3);
      const v1 = Math.hypot(s2.d.qvel[0], s2.d.qvel[2]), t1 = s2.time;
      stepUntil(s2, () => false, 0.8);
      const a = (Math.hypot(s2.d.qvel[0], s2.d.qvel[2]) - v1) / (s2.time - t1);
      s2.free();
      const ok = st.d < 0.001 && Math.abs(a - aRef) / aRef < 0.1;
      return { value: `покой: ${(st.d * 1000).toFixed(2)} mm · a = ${a.toFixed(3)} m/s²`, ok, note: `очаквано ${aRef.toFixed(3)}` };
    }
  },
  {
    id: 'cube_bounce', info: true, name: { bg: 'Отскок на буково кубче (известно отклонение)', en: 'Beech cube bounce (known deviation)', de: 'Rückprall eines Buchenwürfels (bekannte Abweichung)' },
    expect: 'пада плоско от 50 cm; истинско дърво: e ≈ 0,4–0,6. Тук е по-малко нарочно: така триенето в покой е вярно.',
    run(mj) {
      const s = new Sim(mj, plain(`<body name="c" pos="0 0 0.55"><freejoint/><geom type="box" size="0.05 0.05 0.05" ${geomAttrs('beech', { condim: 4 })}/></body>`));
      let up = false, top = 0;
      while (s.time < 2) { s.step(); const z = s.d.qpos[2] - 0.05, vz = s.d.qvel[2]; if (!up && vz > 0 && z < 0.01) up = true; if (up) { top = Math.max(top, z); if (vz < 0) break; } }
      s.free();
      return { value: `${(top * 100).toFixed(1)} cm`, ok: true, note: `e = ${Math.sqrt(Math.max(0, top) / 0.5).toFixed(2)}` };
    }
  },
  {
    id: 'tower', name: { bg: 'Кула от 10 кубчета 10 cm', en: 'Tower of ten 10 cm cubes', de: 'Turm aus zehn 10-cm-Würfeln' },
    expect: 'стои 10 s; върхът се мести < 1 mm',
    run(mj) {
      let x = '';
      for (let i = 0; i < 10; i++) x += `<body name="c${i}" pos="0 0 ${0.05 + i * 0.1}"><freejoint/><geom type="box" size="0.05 0.05 0.05" ${geomAttrs('beech', { condim: 4 })}/></body>`;
      const s = new Sim(mj, plain(x));
      stepUntil(s, () => false, 0.5);
      const a = s.d.qpos.slice(9 * 7, 9 * 7 + 3);
      stepUntil(s, () => false, 10.5);
      const b = s.d.qpos.slice(9 * 7, 9 * 7 + 3);
      const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), sink = 0.95 - b[2];
      s.free();
      return { value: `${(d * 1000).toFixed(3)} mm`, ok: d < 0.001, note: `вдлъбване общо ${(sink * 1000).toFixed(2)} mm` };
    }
  },
  {
    id: 'car_speed', name: { bg: 'Количка: максимална скорост', en: 'Car: top speed', de: 'Wagen: Höchstgeschwindigkeit' },
    expect: `пълна мощност: τ_stall(1 − ω/ω0) = τ_сухо + b·ω → v = ω·r = ${(CP.r * (CP.tauStall - CP.gearFriction) / (CP.tauStall / CP.w0 + CP.viscous)).toFixed(3).replace('.', ',')} m/s`,
    run(mj) {
      const car = robotById('car');
      const s = new Sim(mj, buildXML([{ def: car, prefix: 'car/', pose: { x: -8, y: 0, yaw: 0 } }], { room: false, objects: false }));
      const aL = s.actuator('car/motor_l'), aR = s.actuator('car/motor_r');
      s.d.ctrl[aL] = 1; s.d.ctrl[aR] = 1;
      stepUntil(s, () => false, 3);
      const x0 = s.d.qpos[0], t0 = s.time;
      stepUntil(s, () => false, 4);
      const v = (s.d.qpos[0] - x0) / (s.time - t0), ref = CP.r * (CP.tauStall - CP.gearFriction) / (CP.tauStall / CP.w0 + CP.viscous), err = (v - ref) / ref;
      s.free();
      return { value: `${v.toFixed(3)} m/s`, ok: Math.abs(err) < 0.03, note: `${(err * 100).toFixed(1)} % (въздухът и сачмата отнемат малко)` };
    }
  },
  {
    id: 'car_move', name: { bg: 'Количка: „напред 1 m“', en: 'Car: “forward 1 m”', de: 'Wagen: „1 m vor“' },
    expect: 'истинското изминато разстояние е 1 m ± 2 cm (одометрията не знае за приплъзване)',
    async run(mj) {
      const car = robotById('car');
      const s = new Sim(mj, buildXML([{ def: car, prefix: 'car/', pose: { x: 0, y: 0, yaw: 0 } }], { room: false, objects: false }));
      const c = car.create(s, 'car/', { x: 0, y: 0, yaw: 0 });
      let msg = null; c.run({ do: 'move', m: 1, speed: 0.3 }).then(m => msg = m);
      let n = 0;
      while (!msg && s.time < 15) { if (n++ % 5 === 0) c.control(0.01); s.step(); await null; }
      const d = Math.hypot(s.d.qpos[0], s.d.qpos[1]);
      s.free();
      return { value: `${(d * 100).toFixed(1)} cm`, ok: Math.abs(d - 1) < 0.02, note: msg || 'timeout' };
    }
  },
  {
    id: 'arm_reach', name: { bg: 'Ръка: точност', en: 'Arm: accuracy', de: 'Arm: Genauigkeit' },
    expect: '5 цели, грешка на върха < 5 mm (измерена по истинската поза)',
    async run(mj) {
      const arm = robotById('arm'), pose = { x: 0, y: 0, yaw: 0 };
      const s = new Sim(mj, buildXML([{ def: arm, prefix: 'arm/', pose }], { room: false, objects: false }));
      const c = arm.create(s, 'arm/', pose), tcp = s.id('SITE', 'arm/tcp');
      const goals = [[0.3, 0, 0.1], [0.45, 0.2, 0.05], [0.2, -0.3, 0.2], [0.55, -0.1, 0.0], [0.3, 0.3, 0.3]];
      let worst = 0, n = 0;
      for (const g of goals) {
        let msg = null; c.run({ do: 'reach', x: g[0], y: g[1], z: g[2] }).then(m => msg = m);
        const tEnd = s.time + 8;
        while (!msg && s.time < tEnd) { if (n++ % 5 === 0) c.control(0.01); s.step(); await null; }
        const p = s.d.site_xpos.subarray(3 * tcp, 3 * tcp + 3);
        worst = Math.max(worst, Math.hypot(p[0] - g[0], p[1] - g[1], p[2] - 0.4 - g[2]));
      }
      s.free();
      return { value: `${(worst * 1000).toFixed(1)} mm`, ok: worst < 0.005, note: 'най-голямата грешка' };
    }
  },
  {
    id: 'arm_lift', name: { bg: 'Ръка: вдига кутийка 0,35 kg', en: 'Arm: lifts a 0.35 kg can', de: 'Arm: hebt eine 0,35-kg-Dose' },
    expect: 'хваща, вдига на 15 cm и държи 3 s без да се изплъзне (< 3 mm)',
    async run(mj) {
      const arm = robotById('arm'), pose = { x: 0, y: 0, yaw: 0 };
      const extra = `<geom name="stand" type="box" pos="0.4 0 0.2" size="0.15 0.15 0.2" ${geomAttrs('mdf')}/>` +
        `<body name="can" pos="0.4 0 ${0.4 + 0.0575}"><freejoint/><geom type="cylinder" size="0.033 0.0575" ${geomAttrs('aluminium', { mass: 0.35, condim: 4 })}/></body>`;
      const s = new Sim(mj, buildXML([{ def: arm, prefix: 'arm/', pose }], { room: false, objects: false, extra }));
      const c = arm.create(s, 'arm/', pose);
      let n = 0;
      const act = async a => { let msg = null; c.run(a).then(m => msg = m); const tEnd = s.time + 10; while (!msg && s.time < tEnd) { if (n++ % 5 === 0) c.control(0.01); s.step(); await null; } return msg; };
      const canZ = () => s.bodyPos('can')[2];
      const log = [];
      log.push(await act({ do: 'grip', close: false }));
      log.push(await act({ do: 'reach', x: 0.4, y: 0, z: 0.18 }));
      log.push(await act({ do: 'reach', x: 0.4, y: 0, z: 0.075 }));
      log.push(await act({ do: 'grip', close: true }));
      const z0 = canZ();
      log.push(await act({ do: 'move', dz: 0.15 }));
      const z1 = canZ();
      log.push(await act({ do: 'wait', s: 3 }));
      const z2 = canZ();
      s.free();
      const lift = z1 - z0, slip = z1 - z2;
      return { value: `вдигната ${(lift * 100).toFixed(1)} cm · хлъзгане ${(slip * 1000).toFixed(2)} mm`, ok: lift > 0.13 && Math.abs(slip) < 0.003, note: log[3] };
    }
  }
];

export async function runAll(onRow) {
  const mj = await loadMujoco();
  const rows = [];
  for (const c of CHECKS) {
    let r;
    try { r = await c.run(mj); } catch (e) { r = { value: 'грешка', ok: false, note: String(e && e.message || e) }; }
    rows.push({ id: c.id, ...r });
    onRow && onRow(c, r);
    await new Promise(res => setTimeout(res, 0));
  }
  return rows;
}
