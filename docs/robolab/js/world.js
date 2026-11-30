// Сглобява MJCF модела: стая, предмети и избраните роботи.
// Assembles the MJCF model: room, objects and the chosen robots.
// Координати: x – изток, y – север, z – нагоре; метри.
import { G, AIR, TIMESTEP, NOSLIP, geomAttrs } from './materials.js';

export function rgba(hex, a = 1) {
  const n = parseInt(hex.slice(1), 16);
  return `${((n >> 16) & 255) / 255} ${((n >> 8) & 255) / 255} ${(n & 255) / 255} ${a}`.replace(/(\.\d{3})\d+/g, '$1');
}

export const COLORS = {
  red: '#D64541', blue: '#28AAE1', green: '#3CB44B', yellow: '#F2C230', orange: '#FA961E',
  teal: '#14BF96', navy: '#0A2A66', beech: '#D8B184', wall: '#ECEAE4', table: '#B98B5E',
  cardboard: '#C49A6C', can: '#C9CED6', tennis: '#D7E84A', robot: '#F2F2F2', dark: '#2B2F36'
};

export const ROOM = { hx: 2.5, hy: 2.0, wallH: 0.5, wallT: 0.05 };

// Предметите за менюто „Средата“. Масата и размерът се четат от модела на MuJoCo.
export const OBJECTS = [
  { ids: ['tower0', 'tower1', 'tower2', 'tower3', 'tower4', 'tower5'], mat: 'beech',
    name: { bg: 'Кула от кубчета 10 cm', en: 'Tower of 10 cm cubes', de: 'Turm aus 10-cm-Würfeln' } },
  { ids: ['wall0', 'wall1', 'wall2', 'wall3', 'wall4', 'wall5', 'wall6', 'wall7', 'wall8', 'wall9'], mat: 'beech',
    name: { bg: 'Стена 4-3-2-1 от кубчета 10 cm', en: '4-3-2-1 wall of 10 cm cubes', de: '4-3-2-1-Mauer aus 10-cm-Würfeln' } },
  { ids: ['box0', 'box1', 'box2'], mat: 'cardboard',
    name: { bg: 'Празни картонени кутии', en: 'Empty cardboard boxes', de: 'Leere Kartons' } },
  { ids: ['ball'], mat: 'tennis', name: { bg: 'Тенис топка', en: 'Tennis ball', de: 'Tennisball' } },
  { ids: ['can0', 'can1'], mat: 'aluminium', name: { bg: 'Кутийки 330 ml (пълни)', en: '330 ml cans (full)', de: '330-ml-Dosen (voll)' } },
  { ids: ['table'], mat: 'mdf', name: { bg: 'Маса: плот от МДФ, крака от бук', en: 'Table: MDF top, beech legs', de: 'Tisch: MDF-Platte, Buchenbeine' } },
  { ids: ['red', 'blue', 'green', 'yellow'], mat: 'beech',
    name: { bg: 'Кубчета 5 cm на масата (червено, синьо, зелено, жълто)', en: '5 cm cubes on the table (red, blue, green, yellow)', de: '5-cm-Würfel auf dem Tisch (rot, blau, grün, gelb)' } },
  { ids: ['tray'], mat: 'abs', name: { bg: 'Тава 16 × 12 × 3 cm', en: 'Tray 16 × 12 × 3 cm', de: 'Schale 16 × 12 × 3 cm' } }
];

// Предметите в стаята. Всеки има име (по него рендерът и тестовете го намират).
function objects() {
  const out = [];
  const cube10 = (name, x, y, z, color) => out.push(
    `<body name="${name}" pos="${x} ${y} ${z}"><freejoint/>` +
    `<geom name="${name}" type="box" size="0.05 0.05 0.05" rgba="${rgba(color)}" ${geomAttrs('beech', { condim: 4 })}/></body>`);
  const cube5 = (name, x, y, z, color) => out.push(
    `<body name="${name}" pos="${x} ${y} ${z}"><freejoint/>` +
    `<geom name="${name}" type="box" size="0.025 0.025 0.025" rgba="${rgba(color)}" ${geomAttrs('beech', { condim: 4 })}/></body>`);

  // кула от 6 кубчета по 10 cm (бук, 0,71 kg всяко)
  for (let i = 0; i < 6; i++) cube10(`tower${i}`, 1.3, -0.6, 0.05 + i * 0.1, i % 2 ? COLORS.orange : COLORS.beech);
  // стена 4-3-2-1 от кубчета по 10 cm, на 1 mm едно от друго
  let k = 0;
  for (let row = 0; row < 4; row++) for (let i = 0; i < 4 - row; i++) {
    const y = 1.0 + (i - (3 - row) / 2) * 0.101;
    cube10(`wall${k++}`, 0.9, y.toFixed(4), (0.05 + row * 0.1).toFixed(3), row % 2 ? COLORS.beech : COLORS.teal);
  }
  // картонени кутии: празни, 0,35 kg, тънка обвивка
  const box = (name, x, y, yaw, hx, hy, hz, mass) => out.push(
    `<body name="${name}" pos="${x} ${y} ${hz}" euler="0 0 ${yaw}"><freejoint/>` +
    `<geom name="${name}" type="box" size="${hx} ${hy} ${hz}" rgba="${rgba(COLORS.cardboard)}" shellinertia="true" ${geomAttrs('cardboard', { mass })}/></body>`);
  box('box0', -0.6, -1.4, 0.3, 0.2, 0.15, 0.12, 0.35);
  box('box1', 2.0, 1.3, -0.5, 0.15, 0.15, 0.15, 0.30);
  box('box2', -2.0, -1.1, 0.1, 0.25, 0.18, 0.1, 0.40);
  // тенис топка (ITF): 57,7 g, радиус 33,5 mm
  out.push(`<body name="ball" pos="0.5 -0.25 0.0335"><freejoint/>` +
    `<geom name="ball" type="sphere" size="0.0335" rgba="${rgba(COLORS.tennis)}" ${geomAttrs('tennis', { mass: 0.0577, condim: 6, torsion: 0.002, roll: 0.0003 })}/></body>`);
  // кутийка 330 ml на пода
  out.push(`<body name="can0" pos="-0.4 0.55 0.0575"><freejoint/>` +
    `<geom name="can0" type="cylinder" size="0.033 0.0575" rgba="${rgba(COLORS.can)}" ${geomAttrs('aluminium', { mass: 0.35, condim: 4 })}/></body>`);

  // маса пред ръката: плот МДФ 60×80×3 cm, крака от бук 4×4 cm; горната повърхност е на 0,40 m
  const T = TABLE;
  out.push(`<body name="table" pos="${T.x} ${T.y} 0"><freejoint/>` +
    `<geom name="table_top" type="box" size="${T.hx} ${T.hy} 0.015" pos="0 0 0.385" rgba="${rgba(COLORS.table)}" ${geomAttrs('mdf')}/>` +
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sx, sy], i) =>
      `<geom name="table_leg${i}" type="box" size="0.02 0.02 0.185" pos="${sx * (T.hx - 0.04)} ${sy * (T.hy - 0.04)} 0.185" rgba="${rgba(COLORS.table)}" ${geomAttrs('beech')}/>`).join('') +
    `</body>`);
  // предмети на масата (в координати на масата → световни)
  const onTable = (dx, dy) => [(T.x + dx).toFixed(4), (T.y + dy).toFixed(4)];
  const tz = 0.40;
  let p = onTable(-0.12, -0.15); cube5('red', p[0], p[1], tz + 0.025, COLORS.red);
  p = onTable(-0.02, 0.12); cube5('blue', p[0], p[1], tz + 0.025, COLORS.blue);
  p = onTable(0.08, -0.05); cube5('green', p[0], p[1], tz + 0.025, COLORS.green);
  p = onTable(0.08, -0.05); cube5('yellow', p[0], p[1], tz + 0.075, COLORS.yellow);
  p = onTable(0.12, 0.2); out.push(`<body name="can1" pos="${p[0]} ${p[1]} ${tz + 0.0575}"><freejoint/>` +
    `<geom name="can1" type="cylinder" size="0.033 0.0575" rgba="${rgba(COLORS.can)}" ${geomAttrs('aluminium', { mass: 0.35, condim: 4 })}/></body>`);
  // тава от ABS: 16×12 cm, стени 2 mm, висока 3 cm
  p = onTable(-0.1, 0.24);
  const tw = 0.001, tray = (n, x, y, z, hx, hy, hz) => `<geom name="tray_${n}" type="box" pos="${x} ${y} ${z}" size="${hx} ${hy} ${hz}" rgba="${rgba(COLORS.navy)}" ${geomAttrs('abs')}/>`;
  out.push(`<body name="tray" pos="${p[0]} ${p[1]} ${tz}"><freejoint/>` +
    tray('b', 0, 0, tw, 0.08, 0.06, tw) + tray('n', 0, 0.06 - tw, 0.015, 0.08, tw, 0.015) + tray('s', 0, -0.06 + tw, 0.015, 0.08, tw, 0.015) +
    tray('e', 0.08 - tw, 0, 0.015, tw, 0.06, 0.015) + tray('w', -0.08 + tw, 0, 0.015, tw, 0.06, 0.015) + `</body>`);
  return out.join('\n');
}

export const TABLE = { x: -1.12, y: 1.15, hx: 0.24, hy: 0.36 };

function room() {
  const { hx, hy, wallH, wallT } = ROOM, h = wallH / 2, a = geomAttrs('wall'), c = rgba(COLORS.wall);
  return [
    `<geom name="floor" type="plane" size="${hx} ${hy} 0.05" rgba="${rgba('#C8A27A')}" ${geomAttrs('oak')}/>`,
    `<geom name="wall_n" type="box" pos="0 ${hy + wallT} ${h}" size="${hx + 2 * wallT} ${wallT} ${h}" rgba="${c}" ${a}/>`,
    `<geom name="wall_s" type="box" pos="0 ${-hy - wallT} ${h}" size="${hx + 2 * wallT} ${wallT} ${h}" rgba="${c}" ${a}/>`,
    `<geom name="wall_e" type="box" pos="${hx + wallT} 0 ${h}" size="${wallT} ${hy} ${h}" rgba="${c}" ${a}/>`,
    `<geom name="wall_w" type="box" pos="${-hx - wallT} 0 ${h}" size="${wallT} ${hy} ${h}" rgba="${c}" ${a}/>`
  ].join('\n');
}

// robots: [{ def, prefix }]; opt.objects === false → само стая и роботи (за тестове)
export function buildXML(robots, opt = {}) {
  const parts = robots.map(r => r.def.xml(r.prefix, r.pose || r.def.spawn));
  const join = k => parts.map(p => p[k] || '').join('\n');
  return `<mujoco model="robolab">
  <compiler angle="radian" autolimits="true"/>
  <option timestep="${opt.timestep || TIMESTEP}" integrator="implicitfast" cone="elliptic" impratio="10" noslip_iterations="${opt.noslip ?? NOSLIP}"
          gravity="0 0 ${-G}" density="${AIR.density}" viscosity="${AIR.viscosity}"/>
  <size memory="48M"/>
  <worldbody>
${opt.room === false ? `<geom name="floor" type="plane" size="20 20 0.05" rgba="${rgba('#C8A27A')}" ${geomAttrs('oak')}/>` : room()}
${opt.objects === false ? '' : objects()}
${opt.extra || ''}
${join('body')}
  </worldbody>
  <contact>${join('contact')}</contact>
  <equality>${join('equality')}</equality>
  <actuator>${join('actuator')}</actuator>
  <sensor>${join('sensor')}</sensor>
</mujoco>`;
}
