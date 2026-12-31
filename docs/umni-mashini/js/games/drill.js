import { L, E } from '../core/i18n.js';
import { terminal, barStr } from '../core/term.js';
import { rng, newSeed, clamp, r, pct } from '../core/util.js';
import { C } from '../core/colors.js';

export const info = {
  goal: E('Пробий 60 метра бързо и без да счупиш короната.', 'Drill 60 metres quickly without breaking the drill bit.',
    'Пробий 60 m с най-малко време и износване. Познавай скалата по механичната специфична енергия (MSE).', 'Drill 60 m with the least time and wear. Infer the rock from mechanical specific energy (MSE).'),
  steps: {
    easy: [L('Сондата копае по 5 метра. Не виждаш скалата, само как трепери машината.', 'The drill moves 5 metres at a time. You cannot see the rock, only how the machine shakes.'), L('Гледай какво предполага ИИ. Избери как да копаеш: нежно, средно или силно.', 'See what the AI guesses. Choose how to drill: gently, normally or hard.'), L('Не си сигурен? Извади проба. Тя бави, но показва истината.', 'Not sure? Take a core sample. It costs time but shows the truth.')],
    pro: [L('Задай осово натоварване (kN) и обороти (об/мин) за всеки ход от 5 m.', 'Set weight on bit (kN) and rotation (rpm) for each 5 m run.'), L('Чети скорост, въртящ момент, вибрации и MSE. ИИ обновява вероятностите по Бейс.', 'Read penetration rate, torque, vibration and MSE. The AI updates its probabilities with Bayes’ rule.'), L('Ядковата проба струва 45 мин, но маха съмнението за следващия ход.', 'A core sample costs 45 min but removes the doubt for the next run.')],
  },
  process: {
    easy: [L('Преди да копаят мина, геолозите пробиват дълбоки дупки, за да разберат какво има долу.', 'Before digging a mine, geologists drill deep holes to find out what is below.'), L('Меката глина се пробива лесно. Гранитът е твърд и иска силен натиск. Ако натиснеш силно в напукана скала, короната се чупи.', 'Soft clay is easy to drill. Granite is hard and needs strong pressure. Push hard in cracked rock and the bit breaks.')],
    pro: [L('Производителността зависи от осовото натоварване, оборотите, промивката и якостта на скалата (UCS). Твърде малък натиск полира короната, а твърде голям я претоварва и изкривява сондажа.', 'Performance depends on weight on bit, rotation, flushing and rock strength (UCS). Too little weight polishes the bit. Too much overloads it and deviates the hole.'), L('Данните при пробиване (MWD) дават непрекъснат профил на скалата, който после помага за взривните работи и за блоковия модел.', 'Measure-while-drilling (MWD) data gives a continuous rock profile that later helps blasting and the block model.')],
  },
  ai: {
    easy: [L('ИИ пази списък с предположения: „60% гранит, 30% пясъчник…“. След всеки метър ги поправя според това, което усеща.', 'The AI keeps a list of guesses: “60% granite, 30% sandstone…”. After each run it corrects them based on what it feels.'), L('Той никога не е напълно сигурен. Затова казва и <b>колко</b> е сигурен.', 'It is never fully certain. So it also says <b>how</b> certain it is.')],
    pro: [L('MSE = WOB/A + 2π·N·T/(A·ROP) е енергията за разрушаване на единица обем (Тийл, 1965). При ефективно пробиване е близо до якостта на скалата, затова е добър признак.', 'MSE = WOB/A + 2π·N·T/(A·ROP) is the energy to break a unit volume (Teale, 1965). When drilling is efficient it approaches rock strength, which makes it a good feature.'), L('P(скала | данни) ∝ P(данни | скала) · P(скала). Априорната вероятност идва от предишния ход и матрица на преходите между пластове, т.е. скрит марковски модел.', 'P(rock | data) ∝ P(data | rock) · P(rock). The prior comes from the last run and a layer transition matrix, i.e. a hidden Markov model.')],
  },
  real: {
    easy: L('Умни сонди в мините вече сами избират колко силно да натискат. Човек ги следи от кабина далеч оттам.', 'Smart drills in mines already choose how hard to push. A person watches them from a cabin far away.'),
    pro: L('Автономните сондажни машини регулират натиска и оборотите в затворен контур и засичат заклещване. Числата тук са в правдоподобен порядък, но не са за проектиране.', 'Autonomous drill rigs adjust weight and rotation in closed loop and detect jamming. The numbers here are plausible in magnitude but not for design.'),
  },
  quiz: { q: L('ИИ казва „55% гранит, 45% напукана скала“. Какво е най-разумно?', 'The AI says “55% granite, 45% fractured rock”. What is wisest?'), a: [L('Да натисна силно, гранитът е по-вероятен', 'Push hard, granite is more likely'), L('Да взема проба или да копая внимателно', 'Take a sample or drill carefully'), L('Да изключа ИИ', 'Switch the AI off')], ok: 1, why: L('Вярно. Когато грешката е скъпа, 55% не стигат. Струва си да купиш информация.', 'Correct. When a mistake is expensive, 55% is not enough. It is worth buying information.') },
};
// ucs: якост MPa; wob, rpm: най-добър режим; vib: базова вибрация
const ROCK = [
  { n: L('глина', 'clay'), g: '░', ucs: 12, wob: 6, rpm: 260, vib: .15, m: 0 },
  { n: L('пясъчник', 'sandstone'), g: '▒', ucs: 65, wob: 13, rpm: 420, vib: .3, m: 1 },
  { n: L('гранит', 'granite'), g: '█', ucs: 190, wob: 24, rpm: 700, vib: .45, m: 2 },
  { n: L('напукана скала', 'fractured rock'), g: '╳', ucs: 110, wob: 8, rpm: 300, vib: .95, m: 0 },
  { n: L('медна руда', 'copper ore'), g: '◆', ucs: 125, wob: 18, rpm: 560, vib: .35, m: 1 },
];
const MODE = [{ l: L('Нежно', 'Gently'), wob: 7, rpm: 280 }, { l: L('Средно', 'Normally'), wob: 15, rpm: 480 }, { l: L('Силно', 'Hard'), wob: 24, rpm: 700 }];
const AREA = 0.0026; // m², корона HQ
function physics(k, wob, rpm) {
  const o = ROCK[k], a = wob / o.wob, b = rpm / o.rpm, eff = Math.exp(-1.1 * Math.log(a) ** 2 - .7 * Math.log(b) ** 2);
  const best = 26 / (1 + o.ucs / 38), rop = best * eff; // m/h
  const over = Math.max(0, a - 1.25) * 1.4 + Math.max(0, b - 1.4) * .8, polish = Math.max(0, .5 - a) * 1.2;
  const vib = clamp(o.vib * (.6 + .4 * a * b) + over * .25, 0, 1.6);
  const mse = o.ucs * (1.05 + .9 * (1 - eff)), tq = (mse * 1e6 - wob * 1e3 / AREA) * AREA * (rop / 60) / (6.2832 * rpm); // N·m
  return { rop, vib, mse, tq: Math.max(8, tq), wear: 1.2 + (o.ucs / 190) * 2.2 + over * (k === 3 ? 26 : 13) + polish * 5 };
}
export function start(ctx) {
  const { ui, pro } = ctx, R = rng(newSeed()), t = terminal(ctx), N = 12, layers = [];
  while (layers.length < N) { const k = layers.length === 0 ? 0 : R.pick([1, 2, 3, 4, 2, 1].filter(x => x !== layers.at(-1))); for (let i = R.int(2, 3); i > 0 && layers.length < N; i--) layers.push(k); }
  if (!layers.includes(3)) { layers[6] = layers[7] = 3; } if (!layers.includes(4)) { layers[9] = layers[10] = 4; }
  let bel = [.8, .1, .04, .04, .02], d = 0, time = 0, wear = 0, bits = 0, truth = null, cores = 0; const hist = [], trustN = [0, 0];
  const st = ui.stats([L('Дълбочина', 'Depth'), L('Време', 'Time'), L('Износване', 'Bit wear'), L('Смени на корона', 'Bits broken')]);
  let sw, sr; if (pro) { const g = ui.group(L('Режим на пробиване', 'Drilling parameters')); sw = g.slider({ label: L('Осово натоварване', 'Weight on bit'), min: 3, max: 30, value: 8, fmt: v => v + ' kN' }); sr = g.slider({ label: L('Обороти', 'Rotation'), min: 150, max: 900, step: 10, value: 280, fmt: v => L(v + ' об/мин', v + ' rpm') }); }
  const gb = ui.group(L('Какво мисли ИИ', 'What the AI thinks')), tb = gb.table(null, []), ch = pro ? ui.group().chart({ title: L('MSE по ходове, MPa', 'MSE per run, MPa'), series: [{ color: C.mine, data: [] }], min: 0, x: N }) : null;
  if (pro) { const rf = ui.group(L('Справка: добър режим', 'Reference: good settings')); rf.table([L('Скала', 'Rock'), 'UCS', 'kN', L('об/мин', 'rpm')], ROCK.map(o => [o.n, String(o.ucs), String(o.wob), String(o.rpm)])); }
  else ui.group(L('Съвети', 'Hints')).table(null, [[L('глина, напукана скала', 'clay, fractured rock'), MODE[0].l], [L('пясъчник, медна руда', 'sandstone, copper ore'), MODE[1].l], [L('гранит', 'granite'), MODE[2].l]]);
  const upd = () => { st[0].set(L(`${d * 5} m`, `${d * 5} m`)); st[1].set(L(`${r(time, 1)} ч`, `${r(time, 1)} h`)); st[2].set(pct(wear / 100)); st[3].set(String(bits)); const o = bel.map((p, i) => [p, i]).sort((a, b) => b[0] - a[0]); tb.set(o.map(([p, i]) => [ROCK[i].n, barStr(p, 8), pct(p)])); };
  const predict = () => { const q = bel.map(() => 0); bel.forEach((p, i) => q.forEach((_, j) => { q[j] += p * (i === j ? .56 : .11); })); const s = q.reduce((a, b) => a + b); bel = q.map(x => x / s); };
  function advise() { const i = bel.indexOf(Math.max(...bel)); let best = null; for (const m of MODE) { let c = 0; bel.forEach((p, q) => { const f = physics(q, m.wob, m.rpm); c += p * (5 / f.rop + f.wear * .05); }); if (!best || c < best.c) best = { c, m }; } return { i, p: bel[i], m: best.m }; }
  function menu() {
    if (d >= N) return end(); upd();
    const a = advise(), hi = Math.max(...bel);
    t.print(L(`ИИ: Мисля, че отдолу има ${ROCK[a.i].n.bg} (${pct(a.p)}). ${pro ? (hi < .6 ? 'Увереността е ниска.' : '') : `Съветвам: ${a.m.l.bg.toLowerCase()}.${hi < .6 ? ' Но не съм сигурен.' : ''}`}`, `AI: I think there is ${ROCK[a.i].n.en} below (${pct(a.p)}). ${pro ? (hi < .6 ? 'Confidence is low.' : '') : `My advice: ${a.m.l.en.toLowerCase()}.${hi < .6 ? ' But I am not sure.' : ''}`}`), 'cy');
    const core = { l: L('🧪 Извади проба', '🧪 Take a core sample'), d: pro ? L('45 мин, показва следващия пласт', '45 min, reveals the next layer') : L('Бави 45 минути, но показва истината', 'Takes 45 minutes but shows the truth'), off: truth !== null, on: takeCore };
    if (pro) t.choose([{ l: L('▼ Пробий 5 m', '▼ Drill 5 m'), d: L('с избраните натоварване и обороти', 'with the chosen weight and rotation'), on: () => drill(sw.value, sr.value), kind: 'primary' }, core, { l: L('Режим по съвет на ИИ', 'Use the AI’s settings'), d: L('смесва режимите според вероятностите', 'blends settings by probability'), on: () => { let w = 0, q = 0; bel.forEach((p, i) => { w += p * Math.log(ROCK[i].wob); q += p * Math.log(ROCK[i].rpm); }); sw.set(Math.round(Math.exp(w))); sr.set(Math.round(Math.exp(q) / 10) * 10); } }]);
    else t.choose([...MODE.map((m, i) => ({ l: m.l, d: [L('малък натиск, бавно въртене', 'light push, slow spin'), L('среден натиск', 'medium push'), L('голям натиск, бързо въртене', 'strong push, fast spin')][i], on: () => { trustN[m === a.m ? 0 : 1]++; drill(m.wob, m.rpm); } })), core]);
  }
  function takeCore() { time += .75; cores++; truth = layers[d]; bel = bel.map((_, i) => (i === truth ? .97 : .0075)); t.print(L(`Пробата е горе: ${ROCK[truth].n.bg}. Сега знаем със сигурност.`, `The sample is up: ${ROCK[truth].n.en}. Now we know for sure.`), 'hi'); menu(); }
  function drill(wob, rpm) {
    const k = layers[d], f = physics(k, wob, rpm), z = s => Math.exp(R.gauss(0, s)), o = { rop: f.rop * z(.13), vib: f.vib * z(.16), mse: f.mse * z(.13), tq: f.tq * z(.1) };
    time += 5 / f.rop + .08; wear += f.wear; const lg = bel.map((p, i) => { const e = physics(i, wob, rpm), q = (a, b, s) => -.5 * (Math.log(a / b) / s) ** 2; return Math.log(p + 1e-6) + q(o.rop, e.rop, .2) + q(o.vib, e.vib, .22) + q(o.mse, e.mse, .2); });
    const m = Math.max(...lg), ex = lg.map(x => Math.exp(x - m)), s = ex.reduce((a, b) => a + b); bel = ex.map(x => x / s); d++; truth = null; hist.push(k); if (ch) { ch.series[0].data.push(o.mse); ch.draw(); }
    const b = bel.indexOf(Math.max(...bel)), feelV = o.vib > .8 ? 2 : o.vib > .38 ? 1 : 0;
    if (pro) t.print(L(`[${d * 5 - 5}–${d * 5} m] ${wob} kN · ${rpm} об/мин → ROP ${r(o.rop, 1)} m/h · момент ${r(o.tq)} N·m · вибрации ${r(o.vib, 2)} g · MSE ${r(o.mse)} MPa`, `[${d * 5 - 5}–${d * 5} m] ${wob} kN · ${rpm} rpm → ROP ${r(o.rop, 1)} m/h · torque ${r(o.tq)} N·m · vibration ${r(o.vib, 2)} g · MSE ${r(o.mse)} MPa`));
    else t.print(L(`Метри ${d * 5 - 5}–${d * 5}. Скорост: ${barStr(o.rop / 20, 10)}  Тресене: ${['слабо', 'средно', 'СИЛНО'][feelV]}`, `Metres ${d * 5 - 5}–${d * 5}. Speed: ${barStr(o.rop / 20, 10)}  Shaking: ${['weak', 'medium', 'STRONG'][feelV]}`));
    if (f.rop < 26 / (1 + ROCK[k].ucs / 38) * .45) t.print(L('Върви бавно. Режимът не подхожда на тази скала.', 'Slow going. These settings do not suit this rock.'), 'dim');
    if (wear >= 100) { wear = 0; bits++; time += 3; t.print(L('✖ Короната се счупи. Вадим всичко и сменяме: 3 часа.', '✖ The bit broke. Pull everything up and replace it: 3 hours.'), 'bad'); } else if (f.wear > 14) t.print(L('! Лошо стържене. Короната се износва бързо.', '! Nasty grinding. The bit is wearing fast.'), 'bad');
    t.print(L(`Според датчиците току-що минахме през: ${ROCK[b].n.bg} (${pct(bel[b])}).`, `From the sensors, we just passed through: ${ROCK[b].n.en} (${pct(bel[b])}).`), 'dim'); predict(); menu();
  }
  function end() {
    upd(); t.choose([]); const ideal = layers.reduce((s, k) => s + 5 / physics(k, ROCK[k].wob, ROCK[k].rpm).rop + .08, 0);
    t.print(L('Стигнахме 60 m. Ето какво имаше долу:', 'We reached 60 m. Here is what was down there:'), 'ok');
    t.art(L(layers.map((k, i) => `${String(i * 5).padStart(3)} m ${ROCK[k].g.repeat(10)} ${ROCK[k].n.bg}`).join('\n'), layers.map((k, i) => `${String(i * 5).padStart(3)} m ${ROCK[k].g.repeat(10)} ${ROCK[k].n.en}`).join('\n')));
    const tEase = pro ? ideal : layers.reduce((s, k) => { const m = MODE[ROCK[k].m]; return s + 5 / physics(k, m.wob, m.rpm).rop + .08; }, 0), sc = 100 * clamp(1.12 * tEase / time, 0, 1) - bits * 8 - Math.max(0, wear - 60) * .15;
    ctx.msg(L('Сондажът е готов.', 'The hole is finished.'), 'ok');
    ctx.finish(sc, [L(`Време: <b>${r(time, 1)} ч</b>. Ако знаехме скалата предварително: ${r(tEase, 1)} ч.`, `Time: <b>${r(time, 1)} h</b>. Had we known the rock in advance: ${r(tEase, 1)} h.`), L(`Счупени корони: ${bits}. Проби: ${cores}.`, `Broken bits: ${bits}. Core samples: ${cores}.`), L('Пластовете се сменят, затова ИИ става несигурен точно на границата. Там пробата си струва.', 'Layers change, so the AI gets unsure right at the boundary. That is where a sample pays off.')]);
  }
  ctx.msg(L('Чети дневника и избирай как да копаеш.', 'Read the log and choose how to drill.'));
  t.print(L('СОНДА №7 · смяна 1 · цел 60 m', 'DRILL RIG 7 · shift 1 · target 60 m'), 'hi'); t.print(L('Отгоре почти сигурно има глина. По-надолу никой не знае.', 'The top is almost certainly clay. Below that nobody knows.')); menu();
}
