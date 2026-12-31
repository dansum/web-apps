import { L, E } from '../core/i18n.js';
import { C } from '../core/colors.js';
import { canvas2d } from '../core/canvas.js';
import { MLP } from '../core/nn.js';
import { rng, newSeed, clamp, r, pct } from '../core/util.js';

export const info = {
  goal: E('Научи машината да различава руда от обикновен камък. После пусни лентата.', 'Teach the machine to tell ore from plain rock. Then start the belt.',
    'Обучи класификатор за сензорно сортиране на медна руда и избери праг, при който печалбата е най-голяма.', 'Train a classifier for sensor-based sorting of copper ore and pick the threshold with the highest profit.'),
  steps: {
    easy: [L('Гледай камъка и избери „Руда“ или „Камък“. Рудата има <b>зеленикави петна</b>. Внимавай: бледожълтите кубчета са пирит, „златото на глупаците“.', 'Look at the rock and pick “Ore” or “Waste”. Ore has <b>greenish spots</b>. Careful: pale yellow cubes are pyrite, “fool’s gold”.'), L('Покажи поне 10 камъка и натисни „Тренирай“.', 'Show at least 10 rocks and press “Train”.'), L('Пусни лентата и виж колко руда хвана машината.', 'Start the belt and see how much ore the machine catches.')],
    pro: [L('Етикетирай проби: по око (безплатно, но с риск) или с <b>лабораторен анализ</b> (40 $). Бортово съдържание: 0.5% Cu.', 'Label samples: by eye (free but risky) or by <b>lab assay</b> ($40). Cut-off grade: 0.5% Cu.'), L('Избери брой неврони и тренирай. Гледай границата в пространството на признаците.', 'Choose the number of neurons and train. Watch the boundary in feature space.'), L('Нагласи прага: висок праг дава чист продукт, нисък – високо извличане.', 'Set the threshold: high gives a clean product, low gives high recovery.')],
  },
  process: {
    easy: [L('В мината се вадят хиляди тонове скала. Само малка част от нея е руда, т.е. камък с метал вътре.', 'A mine digs up thousands of tonnes of rock. Only a small part is ore, meaning rock with metal inside.'), L('Ако смелим всичко, хабим много ток и вода. Затова камъните минават по лента покрай датчици, а струя въздух избутва добрите настрани.', 'Grinding everything wastes power and water. So rocks ride a belt past sensors, and a jet of air pushes the good ones aside.')],
    pro: [L('Натрошената руда (обикновено 10–80 mm) се подава в един слой на лента с около 3 m/s. Рентгеново сканиране с две енергии (XRT) оценява средния атомен номер, а лазер – обема.', 'Crushed ore (typically 10–80 mm) is fed in a single layer on a belt at about 3 m/s. Dual-energy X-ray transmission (XRT) estimates mean atomic number, and a laser estimates volume.'), L('Дюзи със сгъстен въздух отделят избраните късове. Така празната скала отпада преди смилането, което е най-енергоемката стъпка.', 'Compressed-air nozzles eject selected particles. Waste drops out before grinding, the most energy-hungry step.')],
  },
  ai: {
    easy: [L('Ти даваш <b>примери</b>. Мрежата търси линия, която дели рудата от камъка на картата вдясно.', 'You give <b>examples</b>. The network looks for a line that splits ore from waste on the map on the right.'), L('Ако примерите са грешни или са малко, и линията ще е крива. Машината знае само това, което си ѝ показал.', 'If the examples are wrong or few, the line will be wrong too. The machine knows only what you showed it.')],
    pro: [L('Моделът е MLP с два входа (плътност и отношение от XRT) и сигмоиден изход. С 0 скрити неврона е логистична регресия и границата е права. Пиритът обаче прави задачата нелинейна.', 'The model is an MLP with two inputs (density and XRT ratio) and a sigmoid output. With 0 hidden neurons it is logistic regression with a straight boundary. Pyrite makes the task non-linear.'), L('Изходът е вероятност, а не решение. Решението идва от прага, а той зависи от цената на двата вида грешки: загубен метал срещу излишно смилане.', 'The output is a probability, not a decision. The decision comes from the threshold, which depends on the cost of the two errors: lost metal versus needless grinding.')],
  },
  real: {
    easy: L('Такива машини работят в истински мини по света. Подобни сортират и плодове, и пластмаса за рециклиране.', 'Machines like this work in real mines around the world. Similar ones sort fruit and plastic for recycling.'),
    pro: L('В практиката моделът се калибрира за всяко находище, следи се замърсяването на датчиците и редовно се сверява с проби от двата потока. Тук данните са измислени, а икономиката е опростена.', 'In practice the model is calibrated per deposit, sensor fouling is monitored, and results are reconciled with samples from both streams. The data here is made up and the economics simplified.'),
  },
  quiz: { q: L('Машината бърка само пирита. Какво помага най-много?', 'The machine gets only pyrite wrong. What helps most?'), a: [L('По-бърза лента', 'A faster belt'), L('Още примери с пирит с верни етикети', 'More correctly labelled pyrite examples'), L('Повече от същите лесни камъни', 'More of the same easy rocks')], ok: 1, why: L('Вярно. Моделът се учи най-много от случаите, в които греши.', 'Correct. A model learns most from the cases it gets wrong.') },
};

// kind: 0 кварц, 1 пирит, 2 халкопирит (руда)
function rock(R, pro) {
  const u = R(), kind = u < .42 ? 0 : u < .62 ? 1 : 2; let g, d, z;
  if (kind === 2) { g = clamp(R.gauss(1.15, .45), .52, 2.6); d = R.gauss(3.15 + g * .12, .17); z = R.gauss(.62 + g * .08, .055); }
  else if (kind === 1) { g = clamp(R.gauss(.18, .12), 0, .48); d = R.gauss(3.75, .2); z = R.gauss(.5, .06); }
  else { g = clamp(R.gauss(.14, .12), 0, .48); d = R.gauss(2.72, .14); z = R.gauss(.36, .07); }
  const n = 9 + R.int(0, 3), pts = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, q = R.range(.78, 1.08); return [Math.cos(a) * q, Math.sin(a) * q * .85]; });
  const specks = Array.from({ length: kind ? 9 : 4 }, () => { const a = R() * 6.28, q = R() * .6; return [Math.cos(a) * q, Math.sin(a) * q * .8, R.range(.07, .16), R()]; });
  if (pro && kind === 2 && g < .8) specks.length = 3; // бедната руда се познава трудно по око
  return { kind, g, ore: g >= .5, m: R.range(6, 14), f: [clamp((d - 2.4) / 2, 0, 1), clamp((z - .15) / .8, 0, 1)], d, z, pts, specks, tone: R.range(0, 1) };
}
const net = g => g * 85 * .9 - 38.25; // $/t: стойност на метала минус разходи

export function start(ctx) {
  const { ui, pro } = ctx, R = rng(newSeed()), W = 680, H = 430, k = canvas2d(ctx, W, H, L('Лента с камъни и карта на примерите', 'Belt with rocks and a map of examples'));
  const data = []; let cur = rock(R, pro), revealed = false, model = null, thr = .5, mode = 'label', grid = null, spent = 0, belt = [], results = [], jets = [], training = 0, ep = 0;
  const need = 10, SX = 400, SY = 40, SW = 262, SH = 262, N = pro ? 140 : 80;
  ctx.msg(pro ? L('Проба 1. Анализирай или реши по око.', 'Sample 1. Assay it or decide by eye.') : L('Това руда ли е? Търси зеленикави петна.', 'Is this ore? Look for greenish spots.'));
  const g1 = ui.group(L('1. Дай примери', '1. Give examples')), info1 = g1.text('');
  let assay; if (pro) assay = g1.button(L('🔬 Лабораторен анализ (40 $)', '🔬 Lab assay ($40)'), () => { revealed = true; spent += 40; assay.disabled = true; ctx.msg(L(`Анализ: <b>${r(cur.g, 2)}% Cu</b>. Бортово съдържание: 0.5%.`, `Assay: <b>${r(cur.g, 2)}% Cu</b>. Cut-off: 0.5%.`)); });
  const rw = g1.row(), bO = rw.button(L('Руда', 'Ore'), () => lab(1), 'primary'), bW = rw.button(L('Камък', 'Waste'), () => lab(0));
  const g2 = ui.group(L('2. Тренирай', '2. Train'));
  const hid = pro ? g2.slider({ label: L('Скрити неврони', 'Hidden neurons'), min: 0, max: 12, value: 4, help: L('0 = права граница', '0 = straight boundary') }) : null;
  const bT = g2.button(L('Тренирай мрежата', 'Train the network'), train, 'primary'); bT.disabled = true;
  const g3 = ui.group(L('3. Пусни лентата', '3. Start the belt'));
  const th = g3.slider({ label: pro ? L('Праг за руда', 'Ore threshold') : L('Колко да е сигурна, за да вземе камъка?', 'How sure must it be to take a rock?'), min: .1, max: .9, step: .05, value: .5, fmt: v => pct(v), on: v => { thr = v; } });
  const bR = g3.button(L('▶ Пусни лентата', '▶ Start the belt'), run, 'primary'); bR.disabled = true;
  const st = ui.group().stats([L('Извлечена руда', 'Ore recovered'), L('Чистота', 'Purity'), ...(pro ? [L('Печалба', 'Profit'), L('Съдържание', 'Product grade')] : [])]);
  const cnt = () => info1.set(L(`Примери: ${data.length} (нужни са поне ${need}). Руда: ${data.filter(d => d.y).length}, камък: ${data.filter(d => !d.y).length}.${pro ? ` Похарчени: ${spent} $.` : ''}`, `Examples: ${data.length} (at least ${need} needed). Ore: ${data.filter(d => d.y).length}, waste: ${data.filter(d => !d.y).length}.${pro ? ` Spent: $${spent}.` : ''}`)); cnt();
  function lab(y) {
    if (mode !== 'label') return; const wrong = (y === 1) !== cur.ore;
    data.push({ f: cur.f, y, kind: cur.kind });
    if (!pro) ctx.msg(wrong ? (cur.kind === 1 ? L('Опа, това беше пирит. Той лъже с блясък. Машината обаче ще ти повярва.', 'Oops, that was pyrite. It fools you with its shine. But the machine will believe you.') : L('Опа, сбърка. Машината ще научи и грешката ти.', 'Oops, wrong. The machine will learn your mistake too.')) : L('Точно така! Следващият камък.', 'Right! Next rock.'), wrong ? 'bad' : 'ok');
    else ctx.msg(L(`Записано. Проба ${data.length + 1}.`, `Saved. Sample ${data.length + 1}.`));
    cur = rock(R, pro); revealed = false; if (assay) assay.disabled = false; cnt();
    const both = data.some(d => d.y) && data.some(d => !d.y); bT.disabled = !(data.length >= need && both);
  }
  function train() {
    const n = hid ? hid.value : 5; model = new MLP(n ? [2, n, 1] : [2, 1], { out: 'sigmoid', seed: R.int(1, 1e6) }); training = 1; ep = 0; mode = 'train'; [bT, bO, bW, bR].forEach(b => { b.disabled = true; }); if (assay) assay.disabled = true;
  }
  const inp = f => [f[0] * 2 - 1, f[1] * 2 - 1];
  const prob = f => model.forward(inp(f))[0];
  function mkGrid() { grid = []; for (let j = 0; j < 26; j++) for (let i = 0; i < 26; i++) grid.push(prob([(i + .5) / 26, (j + .5) / 26])); }
  function run() {
    mode = 'run'; belt = []; results = []; jets = []; spawn = 0; made = 0; bR.disabled = bT.disabled = bO.disabled = bW.disabled = true; th.disable(true); if (assay) assay.disabled = true;
    ctx.msg(L('Лентата работи. Зелено = взето, сиво = изхвърлено.', 'The belt is running. Green = taken, grey = discarded.'));
  }
  let spawn = 0, made = 0;
  const calc = () => { const t = results.filter(x => x.take), o = results.filter(x => x.ore), s = (a, f) => a.reduce((q, x) => q + f(x), 0); return { rec: s(t.filter(x => x.ore), x => x.m) / (s(o, x => x.m) || 1), pur: s(t.filter(x => x.ore), x => x.m) / (s(t, x => x.m) || 1), prof: s(t, x => x.m * net(x.g)), best: s(o, x => x.m * net(x.g)), grade: s(t, x => x.m * x.g) / (s(t, x => x.m) || 1) }; };
  function show() { const c = calc(); st[0].set(pct(c.rec)); st[1].set(pct(c.pur)); if (pro) { st[2].set(L(`${r(c.prof - spent)} $`, `$${r(c.prof - spent)}`)); st[3].set(L(`${r(c.grade, 2)}%`, `${r(c.grade, 2)}%`)); } return c; }
  function done() {
    mode = 'label'; const c = show(); [bO, bW, bT].forEach(b => { b.disabled = false; }); bR.disabled = false; th.disable(false); if (assay) assay.disabled = false;
    const pe = results.filter(x => x.kind === 1 && x.take).length, lost = results.filter(x => x.ore && !x.take).length;
    ctx.msg(L('Лентата спря. Можеш да добавиш примери, да тренираш пак или да смениш прага.', 'The belt stopped. You can add examples, retrain or change the threshold.'), 'ok');
    const score = pro ? 100 * (c.prof - spent) / c.best : clamp(((c.rec + c.pur) / 2 - .5) * 200, 0, 100) * 1.02;
    ctx.finish(score, [L(`Хвана <b>${pct(c.rec)}</b> от рудата. Чистота: <b>${pct(c.pur)}</b>.`, `You caught <b>${pct(c.rec)}</b> of the ore. Purity: <b>${pct(c.pur)}</b>.`),
      L(`Пропусната руда: ${lost} къса. Пирит, взет за руда: ${pe}.`, `Ore missed: ${lost} pieces. Pyrite taken as ore: ${pe}.`),
      ...(pro ? [L(`Печалба ${r(c.prof - spent)} $ при възможни ${r(c.best)} $ (след ${spent} $ за анализи).`, `Profit $${r(c.prof - spent)} of a possible $${r(c.best)} (after $${spent} of assays).`)] : [pe > 3 ? L('Съвет: дай още примери с пирит и ги отбележи като камък.', 'Tip: add more pyrite examples and mark them as waste.') : L('Добри примери правят добра машина.', 'Good examples make a good machine.')])]);
  }
  const drawRock = (q, x, y, s, a = 1) => {
    const g = k.g; g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = a; g.beginPath(); q.pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath();
    const v = 118 + q.tone * 40 | 0; g.fillStyle = q.kind === 1 ? `rgb(${v},${v - 6},${v - 22})` : `rgb(${v},${v},${v + 4})`; g.fill(); g.lineWidth = .05; g.strokeStyle = 'rgba(30,30,40,.55)'; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(-.55, -.3); g.lineTo(-.1, -.62); g.lineTo(.25, -.4); g.lineTo(-.2, -.1); g.fill();
    q.specks.forEach(([a0, b, z, t]) => { if (q.kind === 1) { g.fillStyle = t > .5 ? '#F0E2A0' : '#DCCB7C'; g.save(); g.translate(a0, b); g.rotate(t * 1.5); g.fillRect(-z, -z, 2 * z, 2 * z); g.restore(); } else { g.fillStyle = q.kind === 2 ? (t > .45 ? '#2F9E72' : '#C9A227') : '#D9DCE2'; g.beginPath(); g.ellipse(a0, b, z * 1.2, z * .8, t * 3, 0, 7); g.fill(); } }); g.restore();
  };
  ctx.loop((dt, t) => {
    if (training) { const X = data.map(d => inp(d.f)), Y = data.map(d => [d.y]); for (let i = 0; i < 8; i++) { model.epoch(X, Y, { lr: .05, batch: 8, wd: .0008, R }); ep++; } mkGrid(); ctx.msg(L(`Тренирам: минаване ${ep} от 480 през твоите примери`, `Training: pass ${ep} of 480 through your examples`)); if (ep >= 480) { training = 0; mode = 'label'; const ok = data.filter(d => (prob(d.f) > .5) === !!d.y).length; [bT, bO, bW, bR].forEach(b => { b.disabled = false; }); if (assay) assay.disabled = false; ctx.msg(L(`Готово. Мрежата е съгласна с ${ok} от твоите ${data.length} примера. Пусни лентата.`, `Done. The network agrees with ${ok} of your ${data.length} examples. Start the belt.`), 'ok'); } }
    k.begin('#EEF3F8');
    // Карта на примерите
    k.box(SX - 6, SY - 6, SW + 12, SH + 12, C.card, 8, C.line);
    if (grid) for (let j = 0; j < 26; j++) for (let i = 0; i < 26; i++) { const p = grid[j * 26 + i]; k.g.fillStyle = p > thr ? `rgba(20,191,150,${.12 + (p - thr) * .6})` : `rgba(120,120,130,${.08 + (thr - p) * .45})`; k.g.fillRect(SX + i * SW / 26, SY + SH - (j + 1) * SH / 26, SW / 26 + .6, SH / 26 + .6); }
    data.forEach(d => k.dot(SX + d.f[0] * SW, SY + SH - d.f[1] * SH, 5.5, d.y ? C.make : '#fff', d.y ? '#fff' : C.text));
    k.text(pro ? L('Плътност, t/m³  →', 'Density, t/m³  →') : L('По-тежък  →', 'Heavier  →'), SX + SW / 2, SY + SH + 20, { align: 'center', color: C.muted });
    k.g.save(); k.g.translate(SX - 20, SY + SH / 2); k.g.rotate(-Math.PI / 2); k.text(pro ? L('Отношение XRT  →', 'XRT ratio  →') : L('Метал на рентген  →', 'Metal on X-ray  →'), 0, 0, { align: 'center', color: C.muted }); k.g.restore();
    k.text(L('● руда   ○ камък', '● ore   ○ waste'), SX + SW, 18, { align: 'right', color: C.muted });
    if (mode !== 'run') {
      k.box(20, 34, 330, 274, C.card, 12, C.line); drawRock(cur, 185, 150, 92); k.dot(SX + cur.f[0] * SW, SY + SH - cur.f[1] * SH, 9 + Math.sin(t * 5) * 1.5, null, C.orange, 3);
      const p = model && !training ? prob(cur.f) : null;
      k.text(pro ? L(`${r(cur.d, 2)} t/m³ · XRT ${r(cur.z, 2)}${revealed ? ` · ${r(cur.g, 2)}% Cu` : ''}`, `${r(cur.d, 2)} t/m³ · XRT ${r(cur.z, 2)}${revealed ? ` · ${r(cur.g, 2)}% Cu` : ''}`) : L('Оранжевият кръг показва този камък на картата', 'The orange circle shows this rock on the map'), 185, 262, { align: 'center', max: 315 });
      if (p !== null) k.text(L(`Мрежата мисли: ${pct(p)} руда`, `The network thinks: ${pct(p)} ore`), 185, 288, { align: 'center', bold: true, color: C.navy });
    } else {
      spawn -= dt; if (spawn <= 0 && made < N) { const q = rock(R, pro); q.x = -20; q.y = 180; q.vy = 0; q.p = prob(q.f); belt.push(q); made++; spawn = pro ? .1 : .16; }
    }
    // Лента
    const by = 372; k.box(0, by, 360, 12, '#3A4454', 0); k.g.fillStyle = '#5B677A'; for (let i = 0; i < 20; i++) k.g.fillRect(((i * 24 + t * (mode === 'run' ? 260 : 0)) % 384) - 12, by + 3, 10, 5); k.dot(352, by + 6, 10, '#2B3340');
    k.box(196, 320, 34, 26, C.navy, 5); k.text(L('датчик', 'sensor'), 188, 334, { align: 'right', color: C.navy, size: 12 }); k.g.fillStyle = 'rgba(40,170,225,.25)'; k.g.beginPath(); k.g.moveTo(205, 346); k.g.lineTo(221, 346); k.g.lineTo(234, by); k.g.lineTo(192, by); k.g.fill();
    k.box(560, 396, 110, 30, C.make, 5); k.text(L('руда', 'ore'), 615, 411, { align: 'center', color: '#fff', bold: true }); k.box(390, 396, 110, 30, '#6B7280', 5); k.text(L('камък', 'waste'), 445, 411, { align: 'center', color: '#fff', bold: true });
    belt.forEach(q => { if (q.x < 356) { q.x += 330 * dt; q.y = by - 10; if (q.x >= 356) { q.take = q.p > thr; q.vx = q.take ? 330 : 120; q.vy = q.take ? -95 : 0; if (q.take) jets.push([356, by, .15]); } } else { q.x += q.vx * dt; q.vy += 420 * dt; q.y += q.vy * dt; } drawRock(q, q.x, q.y, 11); if (q.take !== undefined) k.dot(q.x, q.y, 14, null, q.take ? C.teal : '#8b93a1', 2); });
    belt = belt.filter(q => { if (q.y > 402) { results.push(q); return false; } return true; });
    jets.forEach(j => { j[2] -= dt; k.g.fillStyle = 'rgba(40,170,225,.5)'; k.g.beginPath(); k.g.moveTo(j[0], j[1] + 20); k.g.lineTo(j[0] + 20, j[1] - 12); k.g.lineTo(j[0] + 34, j[1]); k.g.fill(); }); jets = jets.filter(j => j[2] > 0);
    if (mode === 'run') { show(); k.box(20, 34, 330, 230, C.card, 12, C.line); k.text(L(`Минали късове: ${results.length} от ${N}`, `Rocks sorted: ${results.length} of ${N}`), 40, 62, { bold: true, color: C.navy, size: 17 }); const e = [[L('Руда, взета', 'Ore taken'), x => x.ore && x.take, C.teal], [L('Руда, загубена', 'Ore lost'), x => x.ore && !x.take, C.red], [L('Камък, изхвърлен', 'Waste discarded'), x => !x.ore && !x.take, '#8b93a1'], [L('Камък, взет', 'Waste taken'), x => !x.ore && x.take, C.orange]]; e.forEach(([l, f, c], i) => { const n = results.filter(f).length; k.text(l, 40, 102 + i * 40, { max: 160 }); k.box(200, 92 + i * 40, 100 * Math.min(1, n / (N * .55)) + 2, 18, c, 4); k.text(String(n), 312, 102 + i * 40, { bold: true }); }); if (results.length >= N) done(); }
  });
}
