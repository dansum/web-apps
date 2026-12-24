/* Изборен ден, преброяване и анализ. Без DOM. Публично: G.Election
   Състояние: S.m.election = { stage:'day'|'night'|'report', seed, teams, teams0, items, i, log, fx, turn, exit, t, gain, base, prev }
   Правила: прагът от 4% е върху действителните гласове за партии; „Не подкрепям никого“ и недействителните бюлетини са извън него.
   Преференции: 7% от гласовете за листата в района. Гласовете от чужбина (МИР 32) влизат само в националния сбор. */
(function () {
'use strict';
var E = G.Election = {}, R = G.RULES, ABROAD = 32, SOFIA = [23, 24, 25];
E.END = 540; /* минути след 20:00, в които свършва броенето (05:00) */
E.clock = function (t) { var m = 20 * 60 + Math.round(t), h = Math.floor(m / 60) % 24, x = m % 60; return (h < 10 ? '0' : '') + h + ':' + (x < 10 ? '0' : '') + x; };
E.NPN = 'Не подкрепям никого';
function M(S) { return G.m(S, 'election', {}); }
function q(S, pid) { var n = S.parties[pid].name; return pid === 'oth' ? 'дребните партии' : /[„“"]/.test(n) ? n : '„' + n + '“'; }
function real(S) { return S.order.filter(function (p) { return p !== 'oth'; }); }
E.leader = function (S, sh) { return real(S).reduce(function (a, b) { return sh[b] > sh[a] ? b : a; }); };
E.fmt = function (v) { return Math.abs(v - R.THRESHOLD) < .1 ? G.pct(v, Math.abs(v - R.THRESHOLD) < .006 ? 4 : 2) : G.pct(v); };
/* победител по райони */
function winners(S, res) { var o = {}; G.REGIONS.forEach(function (r) { o[r.id] = E.leader(S, res.reg[r.id].share); }); return o; }

/* За сравнение „обърнат район“: картината в началото на кампанията (или предишните избори). */
G.on('newGame', function (S) { var c = G.Model.compute(S); G.m(S, 'election').base = { win: winners(S, c), share: c.share, first: true }; });
G.on('phase', function (S, ph) { if (ph === 'election') E.begin(S); });

/* ---- Изборен ден ---- */
E.fraud = function (S) { var rv = S.m.rivals || {}, o = {}; for (var rid in rv.fraud || {}) { var f = rv.fraud[rid]; if (f && f.pid && f.size > 0 && G.region(+rid) && S.parties[f.pid]) o[rid] = f; } return o; };
E.begin = function (S) {
  var old = S.m.election || {}, m = S.m.election = { stage: 'day', cycle: S.cycle, seed: G.int(S, 1, 2e9), i: 0, log: [], t: 0,
    fx: { gotv: {}, mob: {}, cut: {}, cutAll: 0, att: {} }, base: S.result && S.result.reg ? { win: winners(S, S.result), share: S.result.share } : old.base || { win: {}, share: {} } };
  var org = 0; G.REGIONS.forEach(function (r) { org += S.parties.me.org[r.id] || 0; });
  m.teams = m.teams0 = 4 + (org >= 25 ? 1 : 0) + (org >= 60 ? 1 : 0);
  /* активност по часове: официални данни за 11 и 16 часа */
  var c = G.Model.compute(noisy(S, m.seed)), z = { rng: m.seed ^ 77 }; m.turn = {};
  G.REGIONS.forEach(function (r) { var a = c.reg[r.id].turnout; m.turn[r.id] = [Math.round(a * G.range(z, .23, .30) * 10) / 10, Math.round(a * G.range(z, .64, .73) * 10) / 10]; });
  /* четири ситуации: сигнали, две случайни, последният час */
  var mid = G.shuffle(S, Object.keys(DAY).filter(function (k) { return k !== 'signals' && k !== 'last'; })).slice(0, 2).sort(function (a, b) { return DAY[a].time < DAY[b].time ? -1 : 1; });
  m.items = ['signals'].concat(mid, ['last']).map(function (id) { return { id: id, data: DAY[id].make ? DAY[id].make(S) : {} }; });
  return m;
};
var bigTowns = [2, 3, 16, 23, 24, 25, 19, 27];
function plus(o, k, v) { o[k] = Math.round(((o[k] || 0) + v) * 100) / 100; }
function gotv(S, rid, v) { v *= G.mod(S, 'me', 'act.gotv', { region: rid }) * (.65 + .1 * (S.parties.me.org[rid] || 0)); plus(M(S).fx.gotv, rid, v); return v; }
E.gotvGain = function (S, rid, n) { return [0, 7, 12, 15][Math.min(3, n)] * G.mod(S, 'me', 'act.gotv', { region: rid }) * (.65 + .1 * (S.parties.me.org[rid] || 0)); };
var nm = function (rid) { return G.region(rid).name; };

/* Ситуациите. opt: { id, icon, label, teams, target:'region'|'multi'|undefined, hint, run(S, t, data) → {text, tone, fx} } fx е от G.fx */
var DAY = E.DAY = {
  signals: { time: '09:20', icon: 'siren', title: 'Сигнали за натиск',
    text: 'Телефонът на щаба не спира. Хора разказват за списъци, за обещани пари и за началник, който иска снимка на бюлетината. Част от сигналите са верни, част са слухове.',
    make: function (S) { var fr = E.fraud(S), ids = Object.keys(fr).map(Number).slice(0, 4), rest = G.shuffle(S, G.REGIONS.filter(function (r) { return r.id !== ABROAD && ids.indexOf(r.id) < 0; }).map(function (r) { return r.id; }));
      while (ids.length < 4) ids.push(rest.pop());
      return { regs: G.shuffle(S, ids).map(function (id) { return { id: id, n: fr[id] ? G.int(S, 9, 24) : G.int(S, 3, 14), tip: !!(fr[id] && ((S.m.rivals || {}).tips || {})[id]) }; }) }; },
    opts: [
      { id: 'send', icon: 'scale', label: 'Юристи и наблюдатели на място', teams: 2, target: 'region', hint: 'Спира до 70% от контролирания вот в един район, ако сигналите са верни.',
        run: function (S, t) { var f = E.fraud(S)[t]; M(S).fx.cut[t] = .7; gotv(S, t, 1.5); return f ? { text: 'Сигналите от ' + nm(t) + ' се потвърждават. Полицията съставя актове, а списъците изчезват от входа на секцията.', tone: 'up', fx: { trust: 2 } } : { text: G.V(nm(t)) + ' екипът намира спокойни секции и една изгубена чанта. Поне хората видяха твоите застъпници.', fx: {} }; } },
      { id: 'rik', icon: 'file-text', label: 'Жалби до районните комисии', teams: 1, hint: 'Намалява контролирания вот навсякъде с около 20%. Бавно, но сигурно.',
        run: function (S) { M(S).fx.cutAll = .2; return { text: 'Жалбите са приети. Две комисии реагират до обяд, останалите до вечерта.', tone: 'up', fx: { trust: 1 } }; } },
      { id: 'tell', icon: 'megaphone', label: 'Публикувай сигналите веднага', teams: 0, hint: 'Без екипи. Ако сигналите са верни, печелиш доверие. Ако са слухове, губиш.',
        run: function (S, t, d) { var ok = 0, fr = E.fraud(S); d.regs.forEach(function (x) { if (fr[x.id]) ok++; }); var win = G.chance(S, .2 + .22 * ok);
          M(S).fx.att.all = win ? .25 : -.35; if (win) M(S).fx.cutAll = .12; return win ? { text: 'Репортери стигат до две от секциите и заснемат достатъчно. До вечерта всички говорят за твоите сигнали.', tone: 'up', fx: { trust: 2 } } : { text: 'Един от сигналите се оказва отпреди години. Опровержението обикаля по-бързо от новината.', tone: 'down', fx: { trust: -3 } }; } }] },
  queue: { time: '11:40', icon: 'users-round', title: 'Опашки в големите градове',
    text: 'Пред секциите в големите градове се чака по час. Който е на опашката в 20 ч., може да гласува, но до вечерта мнозина ще се откажат.',
    opts: [
      { id: 'water', icon: 'hand-heart', label: 'Доброволци при опашките в един район', teams: 1, target: 'region', only: bigTowns, hint: 'Вода, столове и информация, без агитация. Около +5% твои гласове в района.',
        run: function (S, t) { gotv(S, t, 6); return { text: nm(t) + ': столове за възрастните, вода за всички. Опашката е дълга, но никой не си тръгва.', tone: 'up', fx: {} }; } },
      { id: 'more', icon: 'building', label: 'Настоявай за още кабинки', teams: 0, hint: 'Комисиите решават. Успява в половината случаи и помага на всички партии в градовете.',
        run: function (S) { var ok = G.chance(S, .5); if (ok) { plus(M(S).fx.mob, 'youth', .7); plus(M(S).fx.mob, 'families', .5); } return ok ? { text: 'В част от секциите слагат още кабинки. Опашките тръгват по-бързо за всички.', tone: 'up', fx: { trust: 1 } } : { text: 'Отговорът е учтив и дълъг. Кабинките остават колкото бяха.', fx: {} }; } },
      { id: 'pass', icon: 'clock', label: 'Пази екипите за по-късно', teams: 0, hint: 'Част от младите и семействата си тръгват.',
        run: function (S) { plus(M(S).fx.mob, 'youth', -.5); plus(M(S).fx.mob, 'families', -.3); return { text: 'До обяд опашките намаляват, защото някои хора си отиват вкъщи.', tone: 'down', fx: {} }; } }] },
  machine: { time: '12:50', icon: 'monitor-smartphone', title: 'Машина не работи',
    make: function (S) { return { rid: G.pick(S, G.REGIONS.filter(function (r) { return r.seats >= 6; })).id }; },
    text: function (S, d) { return 'Район ' + nm(d.rid) + ': в няколко секции машините спират. По правилата гласуването продължава с хартиени бюлетини, но хората отпред вече снимат и спорят.'; },
    opts: [
      { id: 'guard', icon: 'shield-check', label: 'Застъпници до края на броенето', teams: 1, hint: 'Пазят протоколите в района. По-малко грешки и около +4% твои гласове там.',
        run: function (S, t, d) { gotv(S, d.rid, 5); M(S).fx.cut[d.rid] = Math.max(M(S).fx.cut[d.rid] || 0, .4); return { text: 'Застъпниците остават при комисиите. Два сбъркани протокола са поправени на място.', tone: 'up', fx: {} }; } },
      { id: 'calm', icon: 'info', label: 'Обясни правилата спокойно', teams: 0, hint: 'Кратко съобщение: гласува се на хартия, всичко е законно. Малък плюс за доверието.',
        run: function (S, t, d) { gotv(S, d.rid, 1); return { text: 'Съобщението ти не е ефектно, но е вярно и полезно. Няколко медии го препечатват.', tone: 'up', fx: { trust: 1 } }; } },
      { id: 'shout', icon: 'flame', label: 'Обяви, че изборите са опорочени', teams: 0, hint: 'Възпламенява разочарованите, отблъсква учителите, лекарите и бизнеса. Доверието пада.',
        run: function (S) { var a = M(S).fx.att; a.lost = (a.lost || 0) + 1.2; a.public = (a.public || 0) - .9; a.business = (a.business || 0) - .7; return { text: 'Изявлението ти е водеща новина за час. После машините тръгват.', tone: 'down', fx: { trust: -3 } }; } }] },
  leak: { time: '15:10', icon: 'bar-chart-3', title: 'Изтекоха „междинни резултати“',
    text: 'В социалните мрежи се въртят числа с имена на плодове и зеленчуци. Законът забранява да се обявяват резултати преди края на гласуването, а агитацията в изборния ден също е забранена.',
    opts: [
      { id: 'quiet', icon: 'lock', label: 'Мълчи и напомни закона', teams: 0, hint: 'Доверието расте. Съперниците ще подгряват своите хора.',
        run: function () { return { text: 'Отказваш да коментираш „плодове и зеленчуци“. Журналистите се усмихват, а юристите ти са спокойни.', tone: 'up', fx: { trust: 2 } }; } },
      { id: 'near', icon: 'target', label: 'Намекни, че всеки глас решава', teams: 0, hint: 'Мобилизира твоите хора с около 1%, но е на ръба на закона: 45% риск от жалба и глоба.',
        run: function (S) { plus(M(S).fx.gotv, 'all', 1.2); return G.chance(S, .45) ? { text: 'Комисията решава, че това е агитация. Глобата идва още същия ден, а хората ти все пак тръгват към секциите.', tone: 'down', fx: { trust: -3, money: -2500 } } : { text: 'Намекът минава за граждански призив. Привържениците ти започват да звънят на приятели.', tone: 'up', fx: {} }; } },
      { id: 'phone', icon: 'smartphone', label: 'Вътрешен сигнал само до активистите', teams: 1, hint: 'Затворен канал, напълно законно. Около +1% твои гласове навсякъде, където имаш структура.',
        run: function (S) { G.REGIONS.forEach(function (r) { var o = S.parties.me.org[r.id] || 0; if (o) plus(M(S).fx.gotv, r.id, .7 + .3 * o); }); return { text: 'Координаторите получават едно изречение: „Проверете кой още не е излязъл.“', tone: 'up', fx: {} }; } }] },
  absent: { time: '10:30', icon: 'user', title: 'Твой човек в комисията не се появи',
    make: function (S) { return { rid: G.pick(S, G.REGIONS.filter(function (r) { return r.seats >= 8 && r.id !== ABROAD; })).id }; },
    text: function (S, d) { return 'Район ' + nm(d.rid) + ': трима членове на комисии, предложени от партията, ги няма. Единият е болен, вторият не си вдига телефона, а третият се е уговорил с друга партия. В комисията са длъжни да са безпристрастни, който и да ги е предложил.'; },
    opts: [
      { id: 'sub', icon: 'user-plus', label: 'Прати заместници', teams: 1, hint: 'Комисиите работят в пълен състав: по-малко грешки в протоколите и по-малко натиск в района.',
        run: function (S, t, d) { M(S).fx.cut[d.rid] = Math.max(M(S).fx.cut[d.rid] || 0, .6); return { text: 'Заместниците пристигат с документите и с кафе за цялата комисия.', tone: 'up', fx: { trust: 1 } }; } },
      { id: 'local', icon: 'users', label: 'Да се оправят местните', teams: 0, hint: 'Става само ако структурата в района е поне ниво 2. Иначе губиш гласове там.',
        run: function (S, t, d) { var ok = (S.parties.me.org[d.rid] || 0) >= 2; if (!ok) plus(M(S).fx.gotv, d.rid, -4); return ok ? { text: 'Местната структура намира заместници за половин час.', tone: 'up', fx: { unity: 1 } } : { text: 'Местната структура е един човек с два телефона. Местата остават празни до вечерта.', tone: 'down', fx: { unity: -1 } }; } }] },
  storm: { time: '14:00', icon: 'cloud-off', title: 'Буря и прекъснат ток',
    make: function (S) { return { rid: G.pick(S, G.REGIONS.filter(function (r) { return r.urban < .6 && r.seats >= 6; })).id }; },
    text: function (S, d) { return 'Район ' + nm(d.rid) + ': буря, паднали клони и села без ток. Секциите работят на фенери, а по-възрастните хора не излизат.'; },
    opts: [
      { id: 'cars', icon: 'hard-hat', label: 'Високопроходими коли и генератори', teams: 1, hint: 'За всички хора, без въпроси за вота. Около +5% твои гласове в района и доверие.',
        run: function (S, t, d) { gotv(S, d.rid, 6); return { text: 'Две коли обикалят селата до тъмно. Никой не е питан за кого гласува.', tone: 'up', fx: { trust: 1 } }; } },
      { id: 'call', icon: 'building-2', label: 'Обади се на кмета и на областния щаб', teams: 0, hint: 'Помощта идва от общината. Без загуби, но и без твоя заслуга.',
        run: function () { return { text: 'Токът се връща към 16 ч. Кметът благодари на всички поравно.', fx: { infl: 1 } }; } },
      { id: 'skip', icon: 'clock', label: 'Гледай големите райони', teams: 0, hint: 'Губиш около 5% от гласовете си в района.',
        run: function (S, t, d) { plus(M(S).fx.gotv, d.rid, -5); return { text: 'Хората в района ще запомнят, че партията ти не помогна.', tone: 'down', fx: {} }; } }] },
  last: { time: '17:30', icon: 'timer', title: 'Последни часове: транспорт и обаждания',
    text: 'Остават два часа и половина. Доброволците звънят на хора, които сами са оставили номера си, и карат до секцията онези, които трудно ходят. Къде пращаш останалите екипи?',
    opts: [
      { id: 'go', icon: 'vote', label: 'Разпредели останалите екипи', teams: 0, target: 'multi', hint: 'Първият екип в район носи най-много, следващите по-малко. Най-много помагат там, където имаш структура и привърженици, които още не са гласували.',
        run: function (S, t) { var n = 0, l = []; for (var rid in t || {}) if (t[rid] > 0) { n += t[rid]; l.push(nm(+rid)); plus(M(S).fx.gotv, rid, E.gotvGain(S, +rid, t[rid])); } M(S).teams -= n;
          return n ? { text: G.pl(n, 'екип работи', 'екипа работят') + ' до последната минута: ' + l.join(', ') + '.', tone: 'up', fx: {} } : { text: 'Щабът е пред телевизора и чака да стане 20:00 ч.', fx: {} }; } }] }
};
E.item = function (S) { var m = M(S), it = m.items[m.i]; if (!it) return null; var d = DAY[it.id]; return { id: it.id, data: it.data, def: d, time: d.time, title: d.title, icon: d.icon, text: typeof d.text === 'function' ? d.text(S, it.data) : d.text, opts: d.opts }; };
E.canPick = function (S, o, t) {
  var m = M(S); if (o.teams > m.teams) return 'Няма достатъчно свободни екипи.';
  if (o.target === 'region' && !G.region(+t)) return 'Избери район.'; if (o.only && o.only.indexOf(+t) < 0) return 'Опашки има само в големите градове.'; if (o.target === 'region' && +t === ABROAD) return 'Екипите са само в страната.';
  if (o.target === 'multi') { var n = 0; for (var k in t || {}) { if (t[k] > 3 || t[k] < 0 || !G.region(+k) || +k === ABROAD) return 'Най-много три екипа в район в страната.'; n += t[k]; } if (n > m.teams) return 'Няма толкова екипи.'; }
  return true;
};
/* Решава текущата ситуация. t е район или {район: екипи}. */
E.decide = function (S, optId, t) {
  var m = M(S), it = E.item(S); if (!it || m.stage !== 'day') return { error: 'Денят свърши.' };
  var o = G.byId(it.opts, optId), ok = E.canPick(S, o, t); if (ok !== true) return { error: ok };
  m.teams -= o.teams; if (o.target === 'region') t = +t; var r = o.run(S, t, it.data); G.fx.apply(S, r.fx, { src: 'election' });
  var row = { id: it.id, time: it.time, title: it.title, opt: o.label, text: r.text, tone: r.tone || '', fx: r.fx }; m.log.push(row); m.i++; S.stats.decisions++;
  if (m.i >= m.items.length) E.finish(S); return row;
};

/* ---- Истинският резултат ---- */
function noisy(S, seed) {
  var c = G.clone({ order: S.order, parties: S.parties, att: S.att, gotv: S.gotv, mob: S.mob, salience: S.salience, turnoutMood: S.turnoutMood }), z = { rng: seed | 0 }, k = E.noise === undefined ? 1 : E.noise;
  var nat = {}, gr = {}; S.order.forEach(function (p) { nat[p] = G.gauss(z) * .5 * k; gr[p] = {}; G.GROUPS.forEach(function (g) { gr[p][g.id] = G.gauss(z) * .55 * k; }); });
  G.REGIONS.forEach(function (r) { S.order.forEach(function (p) { var x = G.gauss(z) * .75 * k; G.GROUPS.forEach(function (g) { var a = c.att[r.id][g.id]; a[p] = (a[p] || 0) + nat[p] + gr[p][g.id] + x; }); }); });
  c.turnoutMood *= 1 + G.gauss(z) * .025; G.GROUPS.forEach(function (g) { c.mob[g.id] = (c.mob[g.id] || 0) + G.gauss(z) * .7; });
  return c;
}
/* fx: ефектите от изборния ден; null = без тях */
E.simulate = function (S, seed, fx) {
  var c = noisy(S, seed), k, z = { rng: (seed ^ 0x5bd1e995) | 0 };
  if (fx) {
    G.REGIONS.forEach(function (r) { var g = c.gotv[r.id] = c.gotv[r.id] || {}; g.me = (g.me || 0) + (fx.gotv[r.id] || 0) + (r.id !== ABROAD && fx.gotv.all || 0);
      G.GROUPS.forEach(function (x) { c.att[r.id][x.id].me += (fx.att[x.id] || 0) + (fx.att.all || 0); }); });
    for (k in fx.mob) c.mob[k] = (c.mob[k] || 0) + fx.mob[k];
  }
  var o = G.Model.compute(c), fr = E.fraud(S), watch = (S.m.rivals || {}).watch || {};
  var res = { votes: {}, share: {}, reg: {}, grp: {}, total: 0, npn: 0, invalid: 0, voted: 0, elig: 0, fraud: {} };
  S.order.forEach(function (p) { res.votes[p] = 0; });
  G.REGIONS.forEach(function (r) {
    var a = o.reg[r.id], v = {}, tot = 0, inv = G.range(z, .013, .026) + .012 * (1 - r.urban), npn = G.range(z, .02, .034) + .01 * r.urban, clean = 1 - inv - npn;
    S.order.forEach(function (p) { v[p] = a.votes[p] * clean; });
    /* контролиран вот: size е % от гласовалите в района (над 40 се чете като брой гласове); наблюдението и екипите го свиват */
    var f = fr[r.id]; if (f) {
      var w = watch[r.id]; w = typeof w === 'number' ? w : w && (w.lvl || w.level) || (w ? 1 : 0); var keep = (1 - Math.min(1, .5 * w)) * (1 - (fx && fx.cut[r.id] || 0)) * (1 - (fx && fx.cutAll || 0));
      var full = Math.min(f.size > 40 ? f.size : a.total * f.size / 100, a.total * .2), x = full * keep;
      S.order.forEach(function (p) { if (p !== f.pid) v[p] -= v[p] / Math.max(1, a.total) * x * .5; }); v[f.pid] += x; res.fraud[r.id] = { pid: f.pid, votes: Math.round(x), stopped: Math.round(full - x) };
    }
    S.order.forEach(function (p) { v[p] = Math.max(0, Math.round(v[p])); tot += v[p]; res.votes[p] += v[p]; });
    var sh = {}; S.order.forEach(function (p) { sh[p] = 100 * v[p] / (tot || 1); }); var i1 = Math.round(a.total * inv), n1 = Math.round(a.total * npn), voted = tot + i1 + n1;
    res.reg[r.id] = { votes: v, share: sh, total: tot, npn: n1, invalid: i1, voted: voted, turnout: 100 * voted / r.voters };
    res.total += tot; res.npn += n1; res.invalid += i1; res.voted += voted; if (r.id !== ABROAD) res.elig += r.voters;
  });
  S.order.forEach(function (p) { res.share[p] = 100 * res.votes[p] / res.total; });
  G.GROUPS.forEach(function (g) { res.grp[g.id] = {}; S.order.forEach(function (p) { res.grp[g.id][p] = Math.round(o.grp[g.id][p] * 10) / 10; }); });
  res.turnout = 100 * (res.voted - res.reg[ABROAD].voted) / res.elig;
  var s = G.Model.seats(res); res.seats = {}; S.order.forEach(function (p) { res.seats[p] = s.nat[p] || 0; }); res.regSeats = s.reg; res.passed = s.passed;
  return res;
};
E.finish = function (S) {
  var m = M(S), res = S.result = E.simulate(S, m.seed, m.fx), raw = E.simulate(S, m.seed, null);
  m.gain = { share: res.share.me - raw.share.me, seats: res.seats.me - raw.seats.me };
  res.prefs = E.prefs(S, res);
  /* екзитпол */
  var ex = {}, t = 0, z = { rng: m.seed ^ 991 }; S.order.forEach(function (p) { ex[p] = Math.max(.3, res.share[p] * Math.exp(G.gauss(z) * .055) + G.gauss(z) * .35); t += ex[p]; });
  S.order.forEach(function (p) { ex[p] = Math.round(1000 * ex[p] / t) / 10; }); m.exit = { s: ex, turnout: Math.round(res.turnout * (1 + G.gauss(z) * .02) * 10) / 10 };
  m.stage = 'night'; m.t = 0; return res;
};

/* ---- Преференции (листата на играча) ---- */
var N1 = ['Иван', 'Георги', 'Петър', 'Димитър', 'Николай', 'Стоян', 'Тодор', 'Христо', 'Калин', 'Мартин'], N2 = ['Мария', 'Елена', 'Десислава', 'Ивелина', 'Радка', 'Галя', 'Невена', 'Силвия', 'Теодора', 'Йоана'],
  F = ['Ковачев', 'Стоименов', 'Дончев', 'Василев', 'Тонев', 'Караджов', 'Милев', 'Гочев', 'Станев', 'Русев', 'Лазаров', 'Белчев', 'Желев', 'Златев', 'Минков', 'Панов'];
E.prefs = function (S, res) {
  var z = { rng: M(S).seed ^ 4242 }, cands = (S.m.people || {}).cands || {}, out = {};
  function person() { var f = G.chance(z, .5); return G.pick(z, f ? N2 : N1) + ' ' + G.pick(z, F) + (f ? 'а' : ''); }
  G.REGIONS.forEach(function (r) {
    var n = (res.regSeats[r.id] || {}).me || 0; if (!r.seats) return;
    var c = cands[r.id], total = res.reg[r.id].votes.me, L = [], len = Math.max(4, Math.min(8, n + 3)), seen = {};
    var pop = c ? (c.pop !== undefined ? c.pop : c.appeal !== undefined ? c.appeal : c.q !== undefined ? c.q * 20 : 50) : 30;
    if (pop <= 5) pop *= 20;
    for (var i = 0; i < len; i++) { var nmx = i === 0 && c && c.name && !/^Служебен/.test(c.name) ? c.name : person(); while (seen[nmx]) nmx = person(); seen[nmx] = 1;
      var pc = i === 0 ? G.clamp(8 + pop * .22 + G.gauss(z) * 4, 3, 45) : G.clamp(2.6 + G.gauss(z) * 1.5 + (G.chance(z, .13) ? G.range(z, 4, 13) : 0), .3, 24);
      L.push({ no: i + 1, name: nmx, pct: Math.round(pc * 10) / 10, votes: Math.round(total * pc / 100) }); }
    /* бюлетина без преференция се зачита за водача (чл. 278, ал. 5 ИК) */
    var oth = 0; L.forEach(function (p, i) { if (i) oth += p.pct; }); if (L.length) { L[0].pct = Math.round((100 - Math.min(70, oth)) * 10) / 10; L[0].votes = Math.round(total * L[0].pct / 100); }
    var ord = L.slice().sort(function (a, b) { var A = a.pct >= 7, B = b.pct >= 7; return A && B ? b.pct - a.pct : A ? -1 : B ? 1 : a.no - b.no; });
    ord.forEach(function (p, i) { p.in = i < n; p.up = p.in && p.no > n; p.lost = !p.in && p.no <= n; });
    if (n) out[r.id] = ord.filter(function (p, i) { return i < n || p.lost; });
  });
  return out;
};

/* ---- Изборната нощ: какво е преброено в минута t ---- */
var cache = {};
function plan(S) {
  var m = M(S); if (cache.res === S.result && cache.seed === m.seed) return cache;
  var z = { rng: m.seed ^ 1717 }, res = S.result, cur = {}, bias = {};
  /* малките селски секции броят първи: партиите, силни там, водят в началото */
  S.order.forEach(function (p) { var rur = .6 * res.grp.regions[p] + .4 * res.grp.seniors[p]; bias[p] = G.clamp((rur / Math.max(.5, res.share[p]) - 1) * .5 + G.gauss(z) * .07, -.45, .5); });
  G.REGIONS.forEach(function (r) { var s = 12 + G.rnd(z) * 50 + r.urban * 65 + r.seats * 1.5, d = 85 + G.rnd(z) * 80 + r.urban * 140 + r.seats * 4; if (r.id === ABROAD) { s = 235; d = E.END - 10 - s; } if (SOFIA.indexOf(r.id) >= 0) s += 15; cur[r.id] = [s, Math.min(d, E.END - 45 - s)]; });
  if (cur[ABROAD][1] < 100) cur[ABROAD][1] = E.END - 10 - cur[ABROAD][0];
  cache = { res: res, seed: m.seed, cur: cur, bias: bias, at: {} }; return cache;
}
E.at = function (S, t) {
  t = G.clamp(Math.round(t), 0, E.END); var P = plan(S), res = S.result; if (P.at[t]) return P.at[t];
  var o = { t: t, votes: {}, share: {}, reg: {}, total: 0, abroad: 0 }, pv = {}, pt = 0, ex = M(S).exit.s, done = t >= E.END, doneN = 0; S.order.forEach(function (p) { o.votes[p] = 0; pv[p] = 0; });
  G.REGIONS.forEach(function (r) {
    var c = P.cur[r.id], x = done ? 1 : G.clamp((t - c[0]) / c[1], 0, 1), f = x * x * (3 - 2 * x); if (x >= 1) { f = 1; doneN++; }
    var a = res.reg[r.id], g = o.reg[r.id] = { votes: {}, share: {}, total: 0, frac: f };
    S.order.forEach(function (p) { var v = f >= 1 ? a.votes[p] : Math.floor(a.votes[p] * f * (1 + P.bias[p] * (1 - f))); g.votes[p] = v; g.total += v; o.votes[p] += v; });
    S.order.forEach(function (p) { g.share[p] = g.total ? 100 * g.votes[p] / g.total : 0; });
    o.total += g.total;
    /* прогноза: преброеното в района, допълнено с екзитпола, при очаквания брой гласували */
    var w = Math.min(1, f / .3), est = Math.round(a.total * (1 - f) + g.total); if (g.total < 200) w = 0;
    S.order.forEach(function (p) { var s = (w * g.share[p] + (1 - w) * ex[p]) / 100; pv[p] += f >= 1 ? a.votes[p] : est * s; }); pt += est;
  });
  S.order.forEach(function (p) { o.share[p] = o.total ? 100 * o.votes[p] / o.total : 0; });
  o.pct = 100 * o.total / res.total; o.doneN = doneN; o.done = done;
  o.proj = { share: {}, votes: pv }; S.order.forEach(function (p) { o.proj.share[p] = 100 * pv[p] / pt; });
  if (done) { o.share = res.share; o.seats = res.seats; o.proj = { share: res.share, votes: res.votes, seats: res.seats }; o.pct = 100; }
  else { o.seats = o.total > 500 ? natSeats(S, o) : null; o.proj.seats = natSeats(S, o.proj); }
  return (P.at[t] = o);
};
function natSeats(S, x) { var v = {}, o = {}; real(S).forEach(function (p) { o[p] = 0; if (x.share[p] >= R.THRESHOLD) v[p] = x.votes[p]; }); var h = G.Model.hare(v, R.SEATS); for (var p in h) o[p] = h[p]; o.oth = 0; return o; }
E.natSeats = natSeats;

/* ---- Студиото: коментари с контекст. Връща [{t, icon, text, tone, rid?, big?}] за цялата нощ ---- */
E.commentary = function (S) {
  var P = plan(S); if (P.com) return P.com;
  var m = M(S), z = { rng: m.seed ^ 313 }, out = [], res = S.result, poll = S.polls && S.polls[0], ex = m.exit.s, seen = {}, cool = {}, lastT = -99;
  function say(t, icon, text, tone, o) { o = o || {}; if (o.once) { if (seen[o.once]) return false; seen[o.once] = 1; } if (!o.big && t - lastT < 9) return false; lastT = t; out.push({ t: t, icon: icon, text: text, tone: tone || '', rid: o.rid, big: !!o.big, hq: / нас[ .,:]|сме[ .!]|Нашият|нашия|Щабът/.test(text) }); return true; }
  function v(a) { return G.pick(z, a); }
  var lead = E.leader(S, ex), ord = real(S).slice().sort(function (a, b) { return ex[b] - ex[a]; }), sec = ord[1];
  say(0, 'tv', '20:00 ч. Гласуването приключи. Екзитпол: ' + q(S, lead) + ' ' + G.pct(ex[lead]) + ', ' + q(S, sec) + ' ' + G.pct(ex[sec]) + (ex[lead] - ex[sec] < 2 ? '. Разликата е в рамките на грешката.' : '.'), '', { big: 1 });
  say(3, 'chart-line', (function () { if (!poll) return 'Нямаше скорошни проучвания, така че екзитполът е първата ориентировка за вечерта.';
    var b = real(S).slice().sort(function (x, y) { return Math.abs(ex[y] - poll.s[y]) - Math.abs(ex[x] - poll.s[x]); })[0], d = ex[b] - poll.s[b];
    return Math.abs(d) < 1.6 ? 'Екзитполът почти повтаря последното проучване. Социолозите си отдъхват, засега.' : 'Изненада спрямо последното проучване: ' + q(S, b) + ' ' + (d > 0 ? 'се качва' : 'пада') + ' ' + G.s(G.pct(Math.abs(d)).replace('%', '')) + ' пункта.'; })(), '', { big: 1 });
  var edge = real(S).filter(function (p) { return Math.abs(ex[p] - 4) < 1; });
  if (edge.length) say(8, 'percent', 'На ръба на прага според екзитпола: ' + edge.map(function (p) { return q(S, p) + ' ' + G.s(G.pct(ex[p])); }).join(', ') + '. При грешка от около пункт всичко е възможно.', '', { big: 1 });
  say(16, 'vote', 'Активност: ' + G.pct(m.exit.turnout) + '. ' + (res.turnout > 50 ? 'Това е много. Когато гласуват много нови хора, прогнозите са по-неточни.' : res.turnout < 42 ? 'Ниска активност: твърдите ядра тежат повече.' : 'Близо до обичайното.'), '');
  var side = {}, wasLead = null, regDone = {}, meWins = 0, leads = 0, half = false;
  for (var t = 20; t < E.END; t += 3) {
    var o = E.at(S, t); if (o.total < 1000) continue; var L = E.leader(S, o.share), p;
    if (!seen.first) { var fr = G.REGIONS.filter(function (r) { return o.reg[r.id].total > 100; })[0]; say(t, 'radio', 'Първи протоколи: ' + fr.name + '. Малките секции броят най-бързо и рядко приличат на цялата страна. Не вярвай на първите числа.', '', { once: 'first', big: 1, rid: fr.id }); }
    if (o.pct > 4 && wasLead && L !== wasLead && t - (cool.lead || -99) > 24) { leads++; cool.lead = t;
      say(t, 'arrow-right', L === 'me' ? v(['Първи сме! След ' + G.pct(o.pct, 0) + ' преброени гласове ' + q(S, 'me') + ' изпреварва ' + q(S, wasLead) + '.', 'Щабът скача: ' + q(S, 'me') + ' излиза отпред ' + G.s(G.pl(o.votes.me - o.votes[wasLead], 'глас', 'гласа')) + '.']) : wasLead === 'me' ? 'Втори сме. ' + q(S, L) + ' минава отпред при ' + G.pct(o.pct, 0) + ' преброени гласове.' : 'Нов водач: ' + q(S, L) + ' изпреварва ' + q(S, wasLead) + '.', L === 'me' ? 'up' : wasLead === 'me' ? 'down' : '', { big: L === 'me' || wasLead === 'me' }); wasLead = L; }
    if (o.pct > 4 && !wasLead) { wasLead = L; var up = real(S).slice().sort(function (a, b) { return (o.share[b] - ex[b]) - (o.share[a] - ex[a]); })[0];
      say(t, 'landmark', 'Първите ' + G.pct(o.pct, 0) + ' от гласовете: води ' + q(S, L) + '. ' + (o.share[up] - ex[up] > 2 ? q(S, up) + ' е ' + G.s(G.pct(o.share[up] - ex[up]).replace('%', '')) + ' пункта над екзитпола, но това са главно села и малки градове.' : 'Засега числата следват екзитпола.'), '', { big: 1 }); }
    if (o.pct > 14 && !seen.myst) { var lw = G.REGIONS.filter(function (r) { return o.reg[r.id].frac > .3; }).sort(function (a, b) { return (o.reg[b.id].share.me - ex.me) - (o.reg[a.id].share.me - ex.me); }); if (lw.length > 2) { var hi = lw[0]; say(t, 'scan-eye', 'Гледаме по райони: най-силни сме ' + G.v(hi.name) + ', ' + G.s(G.pct(o.reg[hi.id].share.me)) + ', най-слаби ' + G.v(lw[lw.length - 1].name) + ', ' + G.s(G.pct(o.reg[lw[lw.length - 1].id].share.me)) + '.', '', { once: 'myst', rid: hi.id }); } }
    if (o.pct > 25 && !seen.q) { var dn = real(S).slice().sort(function (a, b) { return Math.abs(o.proj.share[b] - o.share[b]) - Math.abs(o.proj.share[a] - o.share[a]); })[0], dv = o.proj.share[dn] - o.share[dn];
      say(t, 'activity', 'Една четвърт е преброена. Прогнозата се различава от преброеното досега: за ' + q(S, dn) + ' очаква ' + (dv > 0 ? 'повече' : 'по-малко') + ', около ' + G.pct(o.proj.share[dn]) + ' вместо ' + G.pct(o.share[dn]) + '.', '', { once: 'q', big: 1 }); }
    /* прагът */
    if (o.pct > 12) for (var i = 0; i < S.order.length; i++) { p = S.order[i]; if (p === 'oth') continue; var now = o.share[p] >= 4;
      if (side[p] !== undefined && side[p] !== now && t - (cool['t' + p] || -99) > 30) { cool['t' + p] = t; var gap = Math.round(Math.abs(o.votes[p] - .04 * o.total));
        say(t, now ? 'trending-up' : 'trending-down', now ? q(S, p) + ' минава прага: ' + E.fmt(o.share[p]) + ', само ' + G.pl(gap, 'глас', 'гласа') + ' над чертата.' : q(S, p) + ' пада под 4%: ' + (gap === 1 ? 'не достига ' : 'не достигат ') + G.pl(gap, 'глас', 'гласа') + '. Ако остане така, местата отиват при другите.', p === 'me' ? (now ? 'up' : 'down') : '', { big: p === 'me' }); }
      side[p] = now; }
    /* готови райони */
    G.REGIONS.forEach(function (r) { var g = o.reg[r.id]; if (g.frac < 1 || regDone[r.id]) return; regDone[r.id] = 1; if (r.id === ABROAD) return; var w = E.leader(S, g.share), strong = real(S).filter(function (x) { return x !== 'me' && (S.parties[x].reg[r.id] || 0) >= 4 && m.base.win[r.id] === x; })[0], was = m.base.win[r.id];
      if (w === 'me') { meWins++; if (say(t, 'map-pinned', v([r.name + ' е за ' + q(S, 'me') + ' ' + G.s(G.pct(g.share.me)) + '.', 'Първо място ' + G.v(r.name) + '. ' + (strong ? 'Това беше крепост на ' + q(S, strong) + '.' : was && was !== 'me' ? 'В началото там водеше ' + q(S, was) + '.' : '')]), 'up', { rid: r.id, big: meWins === 1 || !!strong })) return; }
      if (strong && w !== strong && w !== 'me') { if (say(t, 'landmark', 'Паднала крепост: ' + q(S, strong) + ' губи ' + r.name + ' от ' + q(S, w) + '.', '', { rid: r.id, big: 1, once: 'fort' + r.id })) return; }
      if (was && w !== was && w !== 'me') { if (say(t, 'refresh-cw', 'Нов водач: район ' + r.name + ' минава от ' + q(S, was) + ' към ' + q(S, w) + '.', '', { rid: r.id })) return; }
      if (res.regSeats[r.id].me) { var n = res.regSeats[r.id].me; say(t, 'check', 'Район ' + r.name + ' е преброен: ' + G.pct(g.share.me) + ' и ' + G.pl(n, 'място', 'места') + ' за нас.', '', { rid: r.id }); }
      else if (r.seats >= 8) say(t, 'check', 'Район ' + r.name + ' е преброен. Печели ' + q(S, w) + ' ' + G.s(G.pct(g.share[w])) + '.', '', { rid: r.id }); });
    var so = SOFIA.reduce(function (a, r) { return a + o.reg[r].frac; }, 0) / 3;
    if (so > .15) say(t, 'building-2', 'Започват да идват данни и от София. Столицата носи 46 места, а броенето там е бавно. ' + (res.reg[24].share.me > res.share.me ? 'За нас това е добра новина.' : 'Градските партии ще се качат.'), '', { once: 'sofia' });
    if (o.pct > 50 && !half) { half = true; var s2 = real(S).slice().sort(function (a, b) { return o.share[b] - o.share[a]; }), dd = o.votes[s2[0]] - o.votes[s2[1]];
      say(t, 'gauge', 'Половината гласове са преброени. ' + q(S, s2[0]) + ' води ' + G.s(G.pl(dd, 'глас', 'гласа')) + ' пред ' + q(S, s2[1]) + '. ' + (Math.abs(o.share.me - ex.me) > 1.2 ? 'Резултатът на ' + q(S, 'me') + ' е ' + (o.share.me > ex.me ? 'над' : 'под') + ' екзитпола.' : 'Засега екзитполът се потвърждава.'), '', { big: 1 }); }
    if (o.reg[ABROAD].frac > .05) say(t, 'plane', 'Започват да идват резултатите от чужбина. Те не носят места за отделен район, но тежат в националния сбор и в сметката за прага.', '', { once: 'abroad', big: 1 });
    if (o.pct > 70 && o.seats && res.seats.me) say(t, 'users-round', (o.proj.seats.me >= 121 ? 'Прогнозата дава самостоятелно мнозинство. Такова нещо почти не се случва.' : 'Прогноза за нас: ' + G.pl(o.proj.seats.me, 'място', 'места') + '. За кабинет трябват 121, значи ще са нужни партньори.'), '', { once: 'coal' });
    if (o.pct > 80 && t - lastT > 50) say(t, 'coffee', v(['В студиото сменят кафето. Остават градските секции и чужбина.', 'Последните протоколи са най-бавни: дълги опашки в комисиите и уморени хора.', 'Местата на партиите още се менят с по едно. Последните се раздават по най-големите остатъци.']), '');
  }
  /* чужбина: какво обърна */
  var no = { votes: {}, share: {} }, nt = res.total - res.reg[ABROAD].total; S.order.forEach(function (p) { no.votes[p] = res.votes[p] - res.reg[ABROAD].votes[p]; no.share[p] = 100 * no.votes[p] / nt; });
  var ns = natSeats(S, no), sw = real(S).filter(function (p) { return (no.share[p] >= 4) !== (res.share[p] >= 4); }), l0 = E.leader(S, no.share), l1 = E.leader(S, res.share);
  var ab = sw.length ? 'Чужбина реши: ' + q(S, sw[0]) + (res.share[sw[0]] >= 4 ? ' минава прага само заради гласовете оттам.' : ' пада под прага след гласовете оттам.') : l0 !== l1 ? 'Гласовете от чужбина обръщат първото място: ' + q(S, l1) + ' изпреварва ' + q(S, l0) + '.' : ns.me !== res.seats.me ? 'Чужбина промени резултата на ' + q(S, 'me') + ' ' + G.s(G.sign(res.seats.me - ns.me)) + ' ' + (Math.abs(res.seats.me - ns.me) === 1 ? 'място' : 'места') + '.' : 'Чужбина е преброена. Най-силен там е резултатът на ' + q(S, E.leader(S, res.reg[ABROAD].share)) + ', но голямата картина не се променя.';
  m.abroad = { seats: ns, swing: sw }; lastT = -99; say(E.END - 8, 'plane', ab, sw[0] === 'me' || ns.me !== res.seats.me ? (res.seats.me >= ns.me ? 'up' : 'down') : '', { big: 1 });
  var me = res.seats.me, rank = real(S).slice().sort(function (a, b) { return res.votes[b] - res.votes[a]; }).indexOf('me') + 1;
  lastT = -99; say(E.END, 'flag', me ? (rank === 1 ? 'Окончателно: ' + q(S, 'me') + ' е първа сила ' + G.s(G.pct(res.share.me)) + ' и ' + G.pl(me, 'място', 'места') + '.' : 'Окончателно: ' + G.pct(res.share.me) + ', ' + rank + (rank === 2 ? '-ро' : rank < 5 ? '-то' : '-о') + ' място и ' + G.pl(me, 'място', 'места') + ' за ' + q(S, 'me') + '.') : 'Окончателно: ' + E.fmt(res.share.me) + '. ' + q(S, 'me') + ' остава извън парламента. Не достигат ' + G.pl(E.missing(S).votes, 'глас', 'гласа') + ' до прага.', me ? 'up' : 'down', { big: 1 });
  out.sort(function (a, b) { return a.t - b.t; }); P.com = out; return out;
};

/* ---- Анализ ---- */
function hareWith(res, pid, x) { var v = {}; res.passed.forEach(function (p) { v[p] = res.votes[p]; }); v[pid] = res.votes[pid] + x; return G.Model.hare(v, R.SEATS)[pid]; }
/* колко гласа са липсвали на pid за още един мандат (или до прага) */
E.missing = function (S, pid) {
  pid = pid || 'me'; var res = S.result, v = res.votes[pid];
  if (res.share[pid] < R.THRESHOLD) return { type: 'threshold', votes: Math.ceil((.04 * res.total - v) / .96) };
  var lo = 0, hi = 60000, cur = res.seats[pid]; while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (hareWith(res, pid, mid) > cur) hi = mid; else lo = mid; }
  var a = 0, b = Math.min(60000, v); while (b - a > 1) { var md = (a + b) >> 1; if (hareWith(res, pid, -md) < cur) b = md; else a = md; }
  return { type: 'seat', votes: hi, spare: b };
};
E.lastSeat = function (S) {
  var res = S.result, t = 0; res.passed.forEach(function (p) { t += res.votes[p]; });
  var l = res.passed.map(function (p) { var k = res.votes[p] * R.SEATS / t; return { pid: p, quota: k, rem: k - Math.floor(k), got: res.seats[p] > Math.floor(k) }; }), quota = t / R.SEATS;
  var w = l.filter(function (x) { return x.got; }).sort(function (a, b) { return a.rem - b.rem; })[0], n = l.filter(function (x) { return !x.got; }).sort(function (a, b) { return b.rem - a.rem; })[0];
  return { won: w ? w.pid : null, wonRem: w && w.rem, next: n ? n.pid : null, nextRem: n && n.rem, quota: quota, need: n ? E.missing(S, n.pid).votes : 0, list: l };
};
/* Минимални мнозинства: без никого от тях няма 121. spread = най-голямото разстояние по компаса */
E.majorities = function (S, need) {
  need = need || R.MAJORITY; var ids = real(S).filter(function (p) { return S.result.seats[p] > 0; }), o = [];
  for (var b = 1; b < 1 << ids.length; b++) { var a = ids.filter(function (p, i) { return b >> i & 1; }), s = 0, mn = 999; a.forEach(function (p) { s += S.result.seats[p]; mn = Math.min(mn, S.result.seats[p]); });
    if (s < need || s - mn >= need) continue; var sp = 0; a.forEach(function (x) { a.forEach(function (y) { var X = S.parties[x].pos, Y = S.parties[y].pos; sp = Math.max(sp, Math.hypot(X[0] - Y[0], X[1] - Y[1])); }); });
    o.push({ pids: a.sort(function (x, y) { return S.result.seats[y] - S.result.seats[x]; }), seats: s, spread: Math.round(sp), me: a.indexOf('me') >= 0 }); }
  return o.sort(function (x, y) { return x.pids.length - y.pids.length || x.spread - y.spread; });
};
E.polls = function (S) {
  var res = S.result, from = S.weeks - 5, seen = {};
  return (S.polls || []).filter(function (p) { if (!p.s || p.w < from || (p.c && p.c !== S.cycle) || seen[p.house]) return false; seen[p.house] = 1; return true; }).map(function (p) {
    var e = 0, n = 0, w = null; real(S).forEach(function (x) { if (p.s[x] === undefined) return; var d = p.s[x] - res.share[x]; e += Math.abs(d); n++; if (!w || Math.abs(d) > Math.abs(w.d)) w = { pid: x, d: d }; });
    return { house: p.house || p.name || 'Проучване', name: p.name || p.house, w: p.w, err: e / Math.max(1, n), me: p.s.me - res.share.me, worst: w, moe: p.moe }; }).sort(function (a, b) { return a.err - b.err; });
};
/* движение на кампанията: истинските дялове по седмици, разкрити след края, и най-големите скокове */
E.campaign = function (S) {
  var h = S.hist.filter(function (x) { return x.c === S.cycle; }), j = []; for (var i = 1; i < h.length; i++) { var d = h[i].s.me - h[i - 1].s.me, w = h[i - 1].w; j.push({ w: w, d: d, log: h[i].y ? G.Engine.reasons(h[i], d) : S.log.filter(function (l) { return l.c === S.cycle && l.w === w && l.k; }).slice(0, 2).map(function (l) { return l.t; }) }); }
  return { hist: h, up: j.slice().sort(function (a, b) { return b.d - a.d; }).filter(function (x) { return x.d > .1; }).slice(0, 2), down: j.slice().sort(function (a, b) { return a.d - b.d; }).filter(function (x) { return x.d < -.1; }).slice(0, 2) };
};
E.next = function (S) { if (!S.result) return; M(S).stage = 'closed'; if (S.result.seats.me > 0) { S.flags.out = false; G.Engine.setPhase(S, 'coalition'); } else { S.flags.out = true; G.Engine.setPhase(S, 'over'); } };
E.log = function (S) { var m = M(S), res = S.result; if (m.logged) return; m.logged = true; G.Engine.log(S, 'vote', 'Избори: ' + E.fmt(res.share.me) + ' и ' + G.pl(res.seats.me, 'място', 'места') + '.', res.seats.me ? 'up' : 'down'); };
E.report = function (S) { M(S).stage = 'report'; M(S).t = E.END; E.log(S); };

/* ---- Бот ---- */
E.best = function (S) { var c = G.Model.compute(S); return G.REGIONS.filter(function (r) { return r.id !== ABROAD; }).map(function (r) { return { id: r.id, k: c.reg[r.id].votes.me * E.gotvGain(S, r.id, 1) }; }).sort(function (a, b) { return b.k - a.k; }).map(function (x) { return x.id; }); };
G.phases.election = { auto: function (S, skill) {
  var m = S.m.election; if (!m || !m.stage || m.stage === 'closed') m = E.begin(S);
  var best = skill > 0 ? E.best(S) : G.shuffle(S, G.REGIONS.filter(function (r) { return r.id !== ABROAD; }).map(function (r) { return r.id; })), g = 0;
  while (m.stage === 'day' && g++ < 20) { var it = E.item(S), smart = G.chance(S, skill), t, o;
    if (it.id === 'last') { t = {}; var n = m.teams, i = 0; while (n-- > 0) { t[best[i % best.length]] = (t[best[i % best.length]] || 0) + 1; i++; } o = it.opts[0]; }
    else { o = smart ? it.opts[{ signals: 1, queue: 0, machine: 0, leak: 2, absent: 0, storm: 0 }[it.id]] : G.pick(S, it.opts); if (o.teams > m.teams) o = it.opts.filter(function (x) { return x.teams <= m.teams; })[0];
      t = o.target === 'region' ? (o.only ? (best.filter(function (r) { return o.only.indexOf(r) >= 0; })[0]) : it.data.regs ? it.data.regs[0].id : best[0]) : undefined; }
    var r = E.decide(S, o.id, t); if (r.error) throw Error('изборен ден: ' + r.error); }
  if (m.stage === 'night') E.report(S); E.next(S);
} };
})();
