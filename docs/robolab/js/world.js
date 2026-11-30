// Сглобява MJCF модела: стая, предмети и избраните роботи.
// Assembles the MJCF model: room, objects and the chosen robots.
// Координати: x – изток, y – север, z – нагоре; метри.
import { G, AIR, TIMESTEP, NOSLIP, MAT, geomAttrs } from './materials.js';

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

// ---------- общи части ----------
const cube10 = (out, name, x, y, z, color, extra = '') => out.push(
  `<body name="${name}"${extra} pos="${(+x).toFixed(4)} ${(+y).toFixed(4)} ${(+z).toFixed(4)}"><freejoint/>` +
  `<geom name="${name}" type="box" size="0.05 0.05 0.05" rgba="${rgba(color)}" ${geomAttrs('beech', { condim: 4 })}/></body>`);
// кубче с ръб 2·h от материал mat
const cube = (out, name, x, y, z, color, h, mat, extra = '') => out.push(
  `<body name="${name}"${extra} pos="${(+x).toFixed(4)} ${(+y).toFixed(4)} ${(+z).toFixed(4)}"><freejoint/>` +
  `<geom name="${name}" type="box" size="${h} ${h} ${h}" rgba="${rgba(color)}" ${geomAttrs(mat, { condim: 4 })}/></body>`);
const cube5 = (out, name, x, y, z, color) => out.push(
  `<body name="${name}" pos="${x} ${y} ${z}"><freejoint/>` +
  `<geom name="${name}" type="box" size="0.025 0.025 0.025" rgba="${rgba(color)}" ${geomAttrs('beech', { condim: 4 })}/></body>`);
// картонена кутия: празна, тънка обвивка, обявена маса
const box = (out, name, x, y, z0, yaw, hx, hy, hz, mass) => out.push(
  `<body name="${name}" pos="${x} ${y} ${z0 + hz}" euler="0 0 ${yaw}"><freejoint/>` +
  `<geom name="${name}" type="box" size="${hx} ${hy} ${hz}" rgba="${rgba(COLORS.cardboard)}" shellinertia="true" ${geomAttrs('cardboard', { mass })}/></body>`);
// тенис топка (ITF): 57,7 g, радиус 33,5 mm
const ball = (out, x, y, z0 = 0) => out.push(`<body name="ball" pos="${x} ${y} ${z0 + 0.0335}"><freejoint/>` +
  `<geom name="ball" type="sphere" size="0.0335" rgba="${rgba(COLORS.tennis)}" ${geomAttrs('tennis', { mass: 0.0577, condim: 6, torsion: 0.002, roll: 0.0003 })}/></body>`);
// кутийка 330 ml (пълна)
const can = (out, name, x, y, z0 = 0) => out.push(`<body name="${name}" pos="${x} ${y} ${z0 + 0.0575}"><freejoint/>` +
  `<geom name="${name}" type="cylinder" size="0.033 0.0575" rgba="${rgba(COLORS.can)}" ${geomAttrs('aluminium', { mass: 0.35, condim: 4 })}/></body>`);
// неподвижна част от сградата (стъпало, рампа, площадка)
const fixed = (name, pos, size, color, euler) => `<geom name="${name}" type="box" pos="${pos.map(v => (+v).toFixed(4)).join(' ')}" size="${size.map(v => (+v).toFixed(4)).join(' ')}"${euler ? ` euler="${euler}"` : ''} rgba="${rgba(color)}" ${geomAttrs('oak')}/>`;

// Маса пред ръката с кубчета, кутийка и тава – еднаква във всички стаи
function tableSet() {
  const out = [], T = TABLE;
  out.push(`<body name="table" pos="${T.x} ${T.y} 0"><freejoint/>` +
    `<geom name="table_top" type="box" size="${T.hx} ${T.hy} 0.015" pos="0 0 0.385" rgba="${rgba(COLORS.table)}" ${geomAttrs('mdf')}/>` +
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sx, sy], i) =>
      `<geom name="table_leg${i}" type="box" size="0.02 0.02 0.185" pos="${sx * (T.hx - 0.04)} ${sy * (T.hy - 0.04)} 0.185" rgba="${rgba(COLORS.table)}" ${geomAttrs('beech')}/>`).join('') +
    `</body>`);
  const onTable = (dx, dy) => [(T.x + dx).toFixed(4), (T.y + dy).toFixed(4)];
  const tz = 0.40;
  let p = onTable(-0.12, -0.15); cube5(out, 'red', p[0], p[1], tz + 0.025, COLORS.red);
  p = onTable(-0.02, 0.12); cube5(out, 'blue', p[0], p[1], tz + 0.025, COLORS.blue);
  p = onTable(0.08, -0.05); cube5(out, 'green', p[0], p[1], tz + 0.025, COLORS.green);
  p = onTable(0.08, -0.05); cube5(out, 'yellow', p[0], p[1], tz + 0.075, COLORS.yellow);
  p = onTable(0.12, 0.2); can(out, 'can1', p[0], p[1], tz);
  // тава от ABS: 16×12 cm, стени 2 mm, висока 3 cm
  p = onTable(-0.1, 0.24);
  const tw = 0.001, tray = (n, x, y, z, hx, hy, hz) => `<geom name="tray_${n}" type="box" pos="${x} ${y} ${z}" size="${hx} ${hy} ${hz}" rgba="${rgba(COLORS.navy)}" ${geomAttrs('abs')}/>`;
  out.push(`<body name="tray" pos="${p[0]} ${p[1]} ${tz}"><freejoint/>` +
    tray('b', 0, 0, tw, 0.08, 0.06, tw) + tray('n', 0, 0.06 - tw, 0.015, 0.08, tw, 0.015) + tray('s', 0, -0.06 + tw, 0.015, 0.08, tw, 0.015) +
    tray('e', 0.08 - tw, 0, 0.015, tw, 0.06, 0.015) + tray('w', -0.08 + tw, 0, 0.015, tw, 0.06, 0.015) + `</body>`);
  return out;
}
const TABLE_OBJECTS = [
  { ids: ['table'], mat: 'mdf', name: { bg: 'Маса: плот от МДФ, крака от бук', en: 'Table: MDF top, beech legs', de: 'Tisch: MDF-Platte, Buchenbeine' } },
  { ids: ['red', 'blue', 'green', 'yellow'], mat: 'beech',
    name: { bg: 'Кубчета 5 cm на масата (червено, синьо, зелено, жълто)', en: '5 cm cubes on the table (red, blue, green, yellow)', de: '5-cm-Würfel auf dem Tisch (rot, blau, grün, gelb)' } },
  { ids: ['tray'], mat: 'abs', name: { bg: 'Тава 16 × 12 × 3 cm', en: 'Tray 16 × 12 × 3 cm', de: 'Schale 16 × 12 × 3 cm' } }
];
const N_BOXES = { bg: 'Празни картонени кутии', en: 'Empty cardboard boxes', de: 'Leere Kartons' };
const N_BALL = { bg: 'Тенис топка', en: 'Tennis ball', de: 'Tennisball' };
const N_CANS = { bg: 'Кутийки 330 ml (пълни)', en: '330 ml cans (full)', de: '330-ml-Dosen (voll)' };

// ---------- стаите ----------
// Всяка стая: име, описание, неподвижни части (за менюто), предмети (за менюто) и xml().
// Роботите не знаят коя е стаята: виждат я само през камерите.
// Пирамидата е точно срещу количката (y = −0,6) и на 1 m пред нея, за да има засилване.
export const PYR = { x: 1.2, y: -0.6, layers: [8, 7, 6, 5, 4, 3, 1], h: 0.025, gap: 0.001, mat: 'eps' };   // стиропор: при удар с пълна скорост пирамидата се разпада
const PYR_COLORS = [COLORS.beech, COLORS.orange, COLORS.beech, COLORS.teal, COLORS.beech, COLORS.orange, COLORS.yellow];
// Описание на пирамидата, сметнато от PYR и материала
function pyramidText() {
  const a = 2 * PYR.h, n = PYR.layers.reduce((s, w) => s + w * w, 0), m = n * a * a * a * MAT[PYR.mat].density;
  const base = (PYR.layers[0] * (a + PYR.gap) - PYR.gap) * 100, hgt = PYR.layers.length * a * 100, cm = Math.round(a * 100);
  const f = (v, d) => v.toFixed(d).replace('.', ','), e = (v, d) => v.toFixed(d), L = PYR.layers.map(w => w > 1 ? `${w}×${w}` : '').filter(Boolean).join(', ');
  const mat = MAT[PYR.mat].name;
  return {
    bg: `Пирамида: ${n} кубчета по ${cm} cm от ${mat.bg}, в ${PYR.layers.length} реда – ${L} и 1 отгоре. Основа ${f(base, 1)} cm, височина ${f(hgt, 0)} cm, кубче ${f(m / n * 1000, 1)} g, общо ${f(m, 2)} kg.`,
    en: `Pyramid: ${n} cubes of ${cm} cm made of ${mat.en}, in ${PYR.layers.length} layers – ${L} and 1 on top. Base ${e(base, 1)} cm, height ${e(hgt, 0)} cm, cube ${e(m / n * 1000, 1)} g, total ${e(m, 2)} kg.`,
    de: `Pyramide: ${n} Würfel zu ${cm} cm aus ${mat.de}, in ${PYR.layers.length} Lagen – ${L} und 1 oben. Grundfläche ${f(base, 1)} cm, Höhe ${f(hgt, 0)} cm, Würfel ${f(m / n * 1000, 1)} g, insgesamt ${f(m, 2)} kg.`
  };
}
const pyramidIds = (() => { let n = 0; PYR.layers.forEach(w => { n += w * w; }); return Array.from({ length: n }, (_, i) => 'p' + i); })();

export const ROOMS = {
  cubes: {
    name: { bg: 'Стая с кубчета', en: 'Room with blocks', de: 'Raum mit Klötzen' },
    text: {
      bg: 'Стая 5 × 4 m с дъбов паркет и ниски стени. Пред ръката има маса с кубчета, две кутийки и тава. На пода има кула от стиропорени кубчета, стена от дървени кубчета, картонени кутии, кутийка и тенис топка. Нищо не е закрепено освен ръката: предметите падат, плъзгат се и се бутат по законите на физиката.',
      en: 'A 5 × 4 m room with oak parquet and low walls. In front of the arm stands a table with cubes, two cans and a tray. On the floor are a tower of foam cubes, a wall of wooden cubes, cardboard boxes, a can and a tennis ball. Nothing is fixed except the arm: objects fall, slide and get pushed by the laws of physics.',
      de: 'Ein Raum von 5 × 4 m mit Eichenparkett und niedrigen Wänden. Vor dem Arm steht ein Tisch mit Würfeln, zwei Dosen und einer Schale. Auf dem Boden stehen ein Turm aus Styroporwürfeln, eine Mauer aus Holzwürfeln, Kartons, eine Dose und ein Tennisball. Nichts ist befestigt außer dem Arm: Gegenstände fallen, rutschen und werden nach den Gesetzen der Physik geschoben.'
    },
    structures: [],
    objects: [
      { ids: ['tower0', 'tower1', 'tower2', 'tower3', 'tower4', 'tower5'], mat: 'eps', name: { bg: 'Кула от кубчета 10 cm от стиропор', en: 'Tower of 10 cm foam cubes', de: 'Turm aus 10-cm-Styroporwürfeln' } },
      { ids: ['wall0', 'wall1', 'wall2', 'wall3', 'wall4', 'wall5', 'wall6', 'wall7', 'wall8', 'wall9'], mat: 'beech', name: { bg: 'Стена 4-3-2-1 от кубчета 10 cm', en: '4-3-2-1 wall of 10 cm cubes', de: '4-3-2-1-Mauer aus 10-cm-Würfeln' } },
      { ids: ['box0', 'box1', 'box2'], mat: 'cardboard', name: N_BOXES },
      { ids: ['ball'], mat: 'tennis', name: N_BALL },
      { ids: ['can0', 'can1'], mat: 'aluminium', name: N_CANS },
      ...TABLE_OBJECTS
    ],
    xml() {
      const out = tableSet();
      for (let i = 0; i < 6; i++) cube(out, `tower${i}`, 1.3, -0.6, 0.05 + i * 0.1, i % 2 ? COLORS.orange : COLORS.beech, 0.05, 'eps');
      let k = 0;                                   // стена 4-3-2-1, на 1 mm едно от друго
      for (let row = 0; row < 4; row++) for (let i = 0; i < 4 - row; i++)
        cube10(out, `wall${k++}`, 0.9, 1.0 + (i - (3 - row) / 2) * 0.101, 0.05 + row * 0.1, row % 2 ? COLORS.beech : COLORS.teal);
      box(out, 'box0', -0.6, -1.4, 0, 0.3, 0.2, 0.15, 0.12, 0.35);
      box(out, 'box1', 2.0, 1.3, 0, -0.5, 0.15, 0.15, 0.15, 0.30);
      box(out, 'box2', -2.0, -1.1, 0, 0.1, 0.25, 0.18, 0.1, 0.40);
      ball(out, 0.5, -0.25);
      can(out, 'can0', -0.4, 0.55);
      return out.join('\n');
    }
  },

  stairs: {
    name: { bg: 'Стая със стълби', en: 'Room with stairs', de: 'Raum mit Treppe' },
    text: {
      bg: 'Същата стая, но до северната стена има дървени стълби към площадка, а до южната – рампа към ниска площадка. На второто стъпало има тенис топка, на горната площадка – кубче, на ниската площадка – кутия. Ръката и масата са на същото място.',
      en: 'The same room, but by the north wall there are wooden stairs up to a landing, and by the south wall a ramp up to a low platform. A tennis ball sits on the second step, a cube on the upper landing and a box on the low platform. The arm and the table are in the same place.',
      de: 'Derselbe Raum, aber an der Nordwand führt eine Holztreppe zu einem Podest und an der Südwand eine Rampe zu einer niedrigen Plattform. Auf der zweiten Stufe liegt ein Tennisball, auf dem oberen Podest ein Würfel, auf der niedrigen Plattform ein Karton. Arm und Tisch stehen am selben Ort.'
    },
    structures: [
      { bg: 'Стълби: 4 стъпала по 16 cm височина и 30 cm дълбочина, широки 1 m. Площадка на 80 cm (1,1 × 1 m), без парапет.', en: 'Stairs: 4 steps, each 16 cm high and 30 cm deep, 1 m wide. Landing at 80 cm (1.1 × 1 m), no railing.', de: 'Treppe: 4 Stufen, je 16 cm hoch und 30 cm tief, 1 m breit. Podest auf 80 cm (1,1 × 1 m), ohne Geländer.' },
      { bg: 'Рампа: наклон 10°, дълга 1,4 m, широка 80 cm, до площадка на 25 cm (70 × 80 cm).', en: 'Ramp: 10° slope, 1.4 m long, 80 cm wide, up to a platform at 25 cm (70 × 80 cm).', de: 'Rampe: 10° Neigung, 1,4 m lang, 80 cm breit, zu einer Plattform auf 25 cm (70 × 80 cm).' },
      { bg: 'Стъпалата са по-високи от колелата на количката. По рампата тя може да се качи.', en: 'The steps are higher than the car’s wheels. It can drive up the ramp.', de: 'Die Stufen sind höher als die Räder des Wagens. Die Rampe kann er hinauffahren.' }
    ],
    objects: [
      { ids: ['ball'], mat: 'tennis', name: N_BALL },
      { ids: ['top'], mat: 'beech', name: { bg: 'Кубче 10 cm на площадката', en: '10 cm cube on the landing', de: '10-cm-Würfel auf dem Podest' } },
      { ids: ['box0', 'box1', 'box2'], mat: 'cardboard', name: N_BOXES },
      { ids: ['can0', 'can1'], mat: 'aluminium', name: N_CANS },
      ...TABLE_OBJECTS
    ],
    xml() {
      const out = tableSet(), wood = '#B9895A', wood2 = '#A97A4D';
      const y0 = 0.9, y1 = 1.9, yc = (y0 + y1) / 2, hy = (y1 - y0) / 2;
      for (let i = 0; i < 4; i++) {               // стъпало i: от x = 0,2 + 0,3·i до 1,4; горе на 0,16·(i+1)
        const xa = 0.2 + 0.3 * i, xb = 1.4, top = 0.16 * (i + 1);
        out.push(fixed(`step${i}`, [(xa + xb) / 2, yc, top / 2], [(xb - xa) / 2, hy, top / 2], i % 2 ? wood : wood2));
      }
      out.push(fixed('landing', [1.95, yc, 0.4], [0.55, hy, 0.4], wood));
      // рампа: горната ѝ повърхност върви от (0,4; 0) до (1,8; 0,25)
      const th = Math.atan2(0.25, 1.4), L = Math.hypot(1.4, 0.25), t = 0.04, ry = -1.5;
      out.push(fixed('ramp', [1.1 + (t / 2) * Math.sin(th), ry, 0.125 - (t / 2) * Math.cos(th)], [L / 2, 0.4, t / 2], wood2, `0 ${(-th).toFixed(5)} 0`));
      out.push(fixed('platform', [2.15, ry, 0.125], [0.35, 0.4, 0.125], wood));
      ball(out, 0.65, 1.4, 0.32);                  // на второто стъпало
      cube10(out, 'top', 2.0, 1.4, 0.85, COLORS.orange);
      box(out, 'box1', 2.2, -1.5, 0.25, 0.2, 0.12, 0.12, 0.12, 0.25);
      box(out, 'box0', -0.6, -1.4, 0, 0.3, 0.2, 0.15, 0.12, 0.35);
      box(out, 'box2', -2.0, -1.1, 0, 0.1, 0.25, 0.18, 0.1, 0.40);
      can(out, 'can0', -0.4, 0.55);
      return out.join('\n');
    }
  },

  pyramid: {
    name: { bg: 'Стая с пирамида', en: 'Room with a pyramid', de: 'Raum mit Pyramide' },
    text: {
      bg: 'Същата стая с пирамида от 200 леки кубчета от стиропор, точно пред количката. Всяко кубче е свободно: пирамидата се държи само от тежестта и триенето. Ако количката я удари с пълна скорост, тя се разпада. Ръката и масата са на същото място.',
      en: 'The same room with a pyramid of 200 light foam cubes right in front of the car. Every cube is free: the pyramid holds only by weight and friction. If the car hits it at full speed, it falls apart. The arm and the table are in the same place.',
      de: 'Derselbe Raum mit einer Pyramide aus 200 leichten Styroporwürfeln direkt vor dem Wagen. Jeder Würfel ist frei: Die Pyramide hält nur durch Gewicht und Reibung. Trifft der Wagen sie mit voller Geschwindigkeit, fällt sie auseinander. Arm und Tisch stehen am selben Ort.'
    },
    structures: [
      pyramidText(),
      { bg: 'Между съседните кубчета има 1 mm луфт.', en: 'There is a 1 mm gap between neighbouring cubes.', de: 'Zwischen benachbarten Würfeln ist 1 mm Spiel.' },
      { bg: 'Неподвижните кубчета „спят“ (функция на MuJoCo) и се будят при допир. Ако пирамидата се срути, сметките са тежки: времето тече по-бавно, но физиката е същата.', en: 'Cubes at rest “sleep” (a MuJoCo feature) and wake up on contact. If the pyramid collapses, the computation is heavy: time runs slower, but the physics is the same.', de: 'Ruhende Würfel „schlafen“ (eine MuJoCo-Funktion) und wachen bei Berührung auf. Stürzt die Pyramide ein, ist die Rechnung aufwendig: Die Zeit läuft langsamer, die Physik bleibt gleich.' }
    ],
    objects: [
      { ids: pyramidIds, mat: PYR.mat, name: { bg: `Кубчета ${PYR.h * 200} cm в пирамидата`, en: `${PYR.h * 200} cm cubes in the pyramid`, de: `${PYR.h * 200}-cm-Würfel in der Pyramide` } },
      { ids: ['ball'], mat: 'tennis', name: N_BALL },
      { ids: ['box0', 'box2'], mat: 'cardboard', name: N_BOXES },
      ...TABLE_OBJECTS
    ],
    memory: '160M',
    sleep: true,       // вграденият „сън“ на MuJoCo: неподвижните кубчета не се смятат, докато нещо не ги докосне
    xml() {
      const out = tableSet(), pitch = 2 * PYR.h + PYR.gap;
      let k = 0;
      PYR.layers.forEach((w, layer) => {
        for (let i = 0; i < w; i++) for (let j = 0; j < w; j++)
          cube(out, 'p' + k++, PYR.x + (i - (w - 1) / 2) * pitch, PYR.y + (j - (w - 1) / 2) * pitch, PYR.h + layer * 2 * PYR.h, PYR_COLORS[layer], PYR.h, PYR.mat, ' sleep="init"');
      });
      ball(out, 0.3, 0.6);
      box(out, 'box0', -0.6, -1.4, 0, 0.3, 0.2, 0.15, 0.12, 0.35);
      box(out, 'box2', -2.0, -1.1, 0, 0.1, 0.25, 0.18, 0.1, 0.40);
      return out.join('\n');
    }
  }
};
export const ROOM_IDS = Object.keys(ROOMS);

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

// robots: [{ def, prefix }]; opt.scene – коя стая; opt.objects === false → само стая и роботи (за тестове)
export function buildXML(robots, opt = {}) {
  const scene = ROOMS[opt.scene] || ROOMS.cubes;
  const parts = robots.map(r => r.def.xml(r.prefix, r.pose || r.def.spawn));
  const join = k => parts.map(p => p[k] || '').join('\n');
  return `<mujoco model="robolab">
  <compiler angle="radian" autolimits="true"/>
  <option timestep="${opt.timestep || TIMESTEP}" integrator="implicitfast" cone="elliptic" impratio="10" noslip_iterations="${opt.noslip ?? NOSLIP}"
          gravity="0 0 ${-G}" density="${AIR.density}" viscosity="${AIR.viscosity}"${scene.sleep && opt.objects !== false ? '><flag sleep="enable"/></option>' : '/>'}
  <size memory="${scene.memory || '48M'}"/>
  <worldbody>
${opt.room === false ? `<geom name="floor" type="plane" size="20 20 0.05" rgba="${rgba('#C8A27A')}" ${geomAttrs('oak')}/>` : room()}
${opt.objects === false ? '' : scene.xml()}
${opt.extra || ''}
${join('body')}
  </worldbody>
  <contact>${join('contact')}</contact>
  <equality>${join('equality')}</equality>
  <actuator>${join('actuator')}</actuator>
  <sensor>${join('sensor')}</sensor>
</mujoco>`;
}
