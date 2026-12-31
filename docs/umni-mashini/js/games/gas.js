import { L, E } from '../core/i18n.js';
import { terminal, barStr } from '../core/term.js';
import { rng, newSeed, clamp, r, pct } from '../core/util.js';
import { C } from '../core/colors.js';

export const info = {
  goal: E('Изкопай колкото можеш повече въглища за 14 хода, без хората да са на опасно място.', 'Dig as much coal as you can in 14 turns without putting people in danger.',
    'Увеличи добива за 14 периода по 15 min, без персонал да работи при над 1.5% метан. Един датчик е повреден.', 'Maximise output over 14 periods of 15 min without crews working above 1.5% methane. One sensor is faulty.'),
  steps: {
    easy: [L('Четири датчика мерят газа. <b>Един от тях лъже</b>.', 'Four sensors measure the gas. <b>One of them is lying</b>.'), L('Всеки ход избираш: копай, проветри, провери датчик или изведи хората.', 'Each turn choose: dig, ventilate, check a sensor or move people out.'), L('Копаенето вдига газа. Проветряването го сваля.', 'Digging raises the gas. Ventilation lowers it.')],
    pro: [L('Датчиците имат шум. Един има дрейф, замръзнал е или отчита занижено.', 'Sensors are noisy. One drifts, is frozen or reads low.'), L('Сравнявай ги с модела на въздушния поток. „Остатък“ = показание минус очаквано.', 'Compare them with the airflow model. “Residual” = reading minus expected.'), L('Над 1.0% действай. Над 1.5% хората излизат. Експлозивният обхват на метана е около 5–15%.', 'Act above 1.0%. Withdraw above 1.5%. Methane is explosive at roughly 5–15%.')],
  },
  process: {
    easy: [L('Във въглищата има скрит газ метан. Когато ги копаеш, той излиза. Ако се събере много и има искра, гърми.', 'Coal hides a gas called methane. Digging lets it out. If a lot builds up and there is a spark, it explodes.'), L('Затова големи вентилатори вкарват чист въздух в мината през цялото време.', 'That is why huge fans push fresh air into the mine all the time.')],
    pro: [L('Отделянето на метан расте с добива и с налягането в пласта, понякога скокообразно. Концентрацията е приток на газ, разделен на дебита на въздуха, с натрупване.', 'Methane release grows with production and seam pressure, sometimes in bursts. Concentration is gas inflow divided by airflow, with accumulation.'), L('В САЩ правилата искат действие при 1.0% и извеждане на хората при 1.5% (30 CFR § 75.323). Други държави имат свои прагове.', 'US rules require action at 1.0% and withdrawal at 1.5% (30 CFR § 75.323). Other countries have their own limits.')],
  },
  ai: {
    easy: [L('ИИ пита всички датчици и гледа кой не е съгласен с другите. На него вярва по-малко.', 'The AI asks all sensors and notices which one disagrees. It trusts that one less.'), L('Така дори с развален датчик пак получава добър отговор.', 'So even with a broken sensor it still gets a good answer.')],
    pro: [L('Сливането е байесово: оценката е претеглена по точността на всеки датчик и по вероятността той да е изправен. Вероятността пада, когато остатъкът е голям спрямо шума.', 'Fusion is Bayesian: the estimate is weighted by each sensor’s precision and the probability that it is healthy. That probability drops when the residual is large relative to the noise.'), L('Важна е цялата неопределеност. Решение по P(CH₄ > 1.5%) е по-безопасно от решение по средната стойност.', 'The full uncertainty matters. Deciding on P(CH₄ > 1.5%) is safer than deciding on the mean.')],
  },
  real: {
    easy: L('Едно време миньорите носели канарче. То усещало лошия въздух първо. Днес това го правят датчици.', 'Long ago miners carried a canary. It sensed bad air first. Today sensors do this job.'),
    pro: L('ИИ може да помага за прогноза и за откриване на повреден датчик. Аварийното изключване остава отделна, проста и сертифицирана система, която не зависи от модела.', 'AI can help with forecasts and with spotting a faulty sensor. The emergency trip stays a separate, simple, certified system that does not depend on the model.'),
  },
  quiz: { q: L('Три датчика показват 1.3%, а един – 0.4%. Какво правиш?', 'Three sensors read 1.3% and one reads 0.4%. What do you do?'), a: [L('Вземам средното и копая', 'Take the average and dig'), L('Вярвам на 0.4%, щом е по-удобно', 'Trust 0.4%, it is more convenient'), L('Проветрявам и проверявам четвъртия', 'Ventilate and check the fourth one')], ok: 2, why: L('Вярно. Три независими датчика са съгласни, а грешката тук струва животи.', 'Correct. Three independent sensors agree, and a mistake here costs lives.') },
};
export function start(ctx) {
  const { ui, pro } = ctx, R = rng(newSeed()), t = terminal(ctx), T = 14;
  const names = [L('A · забой', 'A · face'), L('B · лента', 'B · conveyor'), L('C · изход', 'C · return'), L('D · машина', 'D · cutter')], gain = pro ? [1.08, .92, .97, 1.05] : [1, 1, 1, 1], nz = pro ? [.1, .1, .08, .13] : [.05, .05, .05, .05];
  const bad = R.int(0, 3), fault = R.pick(['low', 'frozen', 'drift']); let gas = .55, fan = 1, turn = 0, coal = 0, exposed = 0, out = false, fixed = false, froz = null, health = [.75, .75, .75, .75], est = .55, sd = .1, burst = R.int(5, 9), read = [], checks = 0, peak = 0; const log = [];
  const st = ui.stats([L('Ход', 'Turn'), L('Добив', 'Output'), L('Оценка на ИИ', 'AI estimate'), L('Риск над 1.5%', 'Risk above 1.5%')]);
  const g = ui.group(L('Доверие в датчиците', 'Trust in the sensors')), tb = g.table(null, []);
  const ch = ui.group().chart({ title: L('Метан според ИИ, %', 'Methane by the AI, %'), series: [{ color: C.mine, data: [] }], min: 0, max: 2.5, band: [1.5, 2.5], x: T + 1 }); ui.text(L('Сивата зона е опасна.', 'The grey zone is dangerous.'));
  const phi = z => .5 * (1 + Math.sign(z) * Math.sqrt(1 - Math.exp(-2 * z * z / Math.PI)));
  function sense() {
    read = gain.map((q, i) => { let v = gas * q + R.gauss(0, nz[i]); if (i === bad && !fixed) { if (fault === 'low') v = gas * .45 + R.gauss(0, .04); else if (fault === 'drift') v = gas * q + (turn + 2) * .11; else { if (froz === null) froz = v; v = froz; } } return Math.max(0, v); });
    // Най-добра оценка: медиана, после тегла по остатъците
    const nrm = read.map((v, i) => v / gain[i]), s = [...nrm].sort((a, b) => a - b); let m = (s[1] + s[2]) / 2;
    for (let it = 0; it < 4; it++) { let W = 0, S = 0; nrm.forEach((v, i) => { const z = (v - m) / (nz[i] * 1.3), good = Math.exp(-.5 * z * z) * health[i], w = good / (good + (1 - health[i]) * .12) / nz[i] ** 2; W += w; S += w * v; }); m = S / (W || 1); sd = Math.sqrt(1 / (W || 1)) + .04; }
    est = m; health = health.map((h, i) => { const z = (nrm[i] - m) / (nz[i] * 1.3), a = Math.exp(-.5 * z * z) * h, b = .12 * (1 - h); return clamp(a / (a + b), .03, .985); });
  }
  const risk = () => 1 - phi((1.5 - est) / sd);
  function screen() {
    const box = L => read.map((v, i) => `${names[i][L].padEnd(12)}${barStr(v / 2.5, 14)} ${r(v, 2)}%${pro ? '  Δ ' + (v - est * gain[i] >= 0 ? '+' : '') + r(v - est * gain[i], 2) : ''}`).join('\n'); t.art(new (names[0].constructor)(box('bg').replace(/(\d)\.(\d)/g, '$1,$2'), box('en')));
    st[0].set(`${Math.min(turn + 1, T)} / ${T}`); st[1].set(L(`${r(coal)} t`, `${r(coal)} t`)); st[2].set(L(`${r(est, 2)}%`, `${r(est, 2)}%`)); st[3].set(pct(risk()));
    tb.set(names.map((n, i) => [n, barStr(health[i], 8), pct(health[i])])); ch.series[0].data.push(est); ch.draw();
  }
  function step(dig) {
    if (!out && gas > 1.5) { exposed++; t.print(L('✖ Хората бяха в забоя при опасен газ!', '✖ People were at the face in dangerous gas!'), 'bad'); }
    const inflow = .12 + (dig ? .2 * dig : 0) + (turn >= burst && turn < burst + 3 ? .3 : 0); gas = clamp(gas + inflow - gas * .24 * fan + R.gauss(0, .03), .1, 6); peak = Math.max(peak, gas); fan = Math.max(1, fan - .8); turn++;
    if (turn === burst) t.print(L('Скалата пука. Миньорите чуват съскане…', 'The rock cracks. The miners hear hissing…'), 'hi'); if (turn >= T) return end(); next();
  }
  function next() {
    t.print(L(`── Ход ${turn + 1} ─────────`, `── Turn ${turn + 1} ─────────`), 'dim'); sense(); screen(); const k = risk(), w = health.indexOf(Math.min(...health));
    t.print(est > 1.45 || k > .35 ? L('ИИ: Опасно! Изведи хората и проветри.', 'AI: Danger! Move people out and ventilate.') : est > .95 || k > .08 ? L('ИИ: Газът расте. По-добре проветри.', 'AI: Gas is rising. Better ventilate.') : L('ИИ: Въздухът изглежда добре.', 'AI: The air looks fine.'), est > 1.45 || k > .35 ? 'bad' : 'cy');
    if (health[w] < .4) t.print(L(`ИИ: Датчик ${names[w].bg} не е съгласен с другите. Подозирам го.`, `AI: Sensor ${names[w].en} disagrees with the others. I suspect it.`), 'hi'); menu();
  }
  function menu() {
    const o = [];
    if (!out) { o.push({ l: L('⛏ Копай', '⛏ Dig'), d: L('+40 t, газът расте', '+40 t, gas rises'), on: () => { coal += 40; t.print(L('> Комбайнът работи. +40 t.', '> The cutter is running. +40 t.')); step(1); } }); if (pro) o.push({ l: L('⛏ Копай бавно', '⛏ Dig slowly'), d: L('+22 t, половин газ', '+22 t, half the gas'), on: () => { coal += 22; t.print(L('> Бавен режим. +22 t.', '> Slow mode. +22 t.')); step(.5); } }); }
    o.push({ l: L('🌀 Проветри', '🌀 Ventilate'), d: L('спира копаенето, въздухът се чисти', 'digging stops, the air clears'), on: () => { fan = 2.8; t.print(L('> Вентилаторите са на макс.', '> Fans at maximum.')); step(0); } });
    o.push(out ? { l: L('👷 Върни хората', '👷 Bring people back'), d: L('отнема ход', 'takes a turn'), on: () => { out = false; t.print(L('> Хората се връщат.', '> The crew returns.')); fan = 1.6; step(0); } } : { l: L('🚨 Изведи хората', '🚨 Move people out'), d: L('безопасно, вентилаторите работят', 'safe, fans keep running'), on: () => { out = true; fan = 2.8; t.print(L('> Хората излязоха. Вентилаторите са на макс.', '> The crew is out. Fans at maximum.')); step(0); } });
    o.push({ l: L('🔧 Провери датчик', '🔧 Check a sensor'), d: L('отнема ход, но поправя, ако е развален', 'takes a turn but fixes it if broken'), on: () => t.choose([...names.map((n, i) => ({ l: n, on: () => { checks++; const hit = i === bad && !fixed; if (hit) fixed = true; health[i] = .98; t.print(hit ? L(`> Да! Датчик ${n.bg} беше развален. Вече е поправен.`, `> Yes! Sensor ${n.en} was broken. It is fixed now.`) : L(`> Датчик ${n.bg} е наред.`, `> Sensor ${n.en} is fine.`), hit ? 'ok' : ''); step(0); } })), { l: L('← Назад', '← Back'), on: menu }]) });
    t.choose(o);
  }
  function end() {
    t.choose([]); const best = pro ? 330 : 320, s = clamp(coal / best, 0, 1) * 100 - exposed * 35; st[0].set(`${T} / ${T}`); st[1].set(L(`${r(coal)} t`, `${r(coal)} t`));
    t.print(L('Смяната свърши.', 'The shift is over.'), 'ok'); const F = { low: L('показваше по-малко газ, отколкото има', 'read less gas than there was'), frozen: L('беше замръзнал на едно число', 'was frozen on one number'), drift: L('бавно се отклоняваше нагоре', 'was slowly drifting upwards') }[fault];
    ctx.msg(exposed ? L('Хора са работили при опасен газ.', 'People worked in dangerous gas.') : L('Всички са добре.', 'Everyone is fine.'), exposed ? 'bad' : 'ok');
    ctx.finish(s, [L(`Добив: <b>${r(coal)} t</b>. Най-висок истински газ: ${r(peak, 2)}%.`, `Output: <b>${r(coal)} t</b>. Highest true gas level: ${r(peak, 2)}%.`), L(`Опасни ходове с хора вътре: <b>${exposed}</b> (–35 точки за всеки).`, `Dangerous turns with people inside: <b>${exposed}</b> (–35 points each).`), L(`Повреденият датчик беше ${names[bad].bg}. Той ${F.bg}. ${fixed ? 'Ти го поправи.' : ''}`, `The faulty sensor was ${names[bad].en}. It ${F.en}. ${fixed ? 'You fixed it.' : ''}`)]);
  }
  ctx.msg(L('Прочети датчиците и реши какво да направиш.', 'Read the sensors and decide what to do.'));
  t.print(L('ДИСПЕЧЕРСКИ ПУЛТ · ЗАБОЙ 12', 'CONTROL ROOM · FACE 12'), 'hi'); next();
}
