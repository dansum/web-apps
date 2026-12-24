/* Режими: S.sim = 'game' | 'real' (Игрово, Реалистично), S.heat = 'mild' | 'hot' (Постно, Пиперливо).
   Реалистичните функции: изборен календар с подписка и депозит, проверка на дарителите, застъпници,
   две четения на законите, Конституционен съд, национален референдум и население. Без DOM. */
(function () {
'use strict';
var X = G.Realism = {}, Q = G.Government, K = G.Coalition, E = G.Engine, R = G.RULES, A = G.Actions.define, clamp = G.clamp, sg = Math.sign;
var r1 = function (v) { return Math.round(v * 10) / 10; }, num = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u00a0'); };
X.num = num;
X.SIMS = [{ id: 'game', name: 'Игрово', line: 'Кампания и управление без излишни документи. Подходящо за първа игра.' },
  { id: 'real', name: 'Реалистично', line: 'Добавя подписка за регистрация, проверка на дарителите, две четения на законите, Конституционен съд, референдуми и население.' }];
X.HEATS = [{ id: 'mild', name: 'Постно', line: 'Без Русия, войната, спорове за историята и други чувствителни теми.' },
  { id: 'hot', name: 'Пиперливо', line: 'Включва и чувствителните теми. Играта не взема страна: всяка позиция печели едни хора и губи други.' }];
X.on = function (S) { return !!S && S.sim === 'real'; };
X.hot = function (S) { return !!S && S.heat === 'hot'; };
/* Може ли това съдържание да излезе в избрания режим */
X.ok = function (S, e) { return X.hot(S) || !(e.hot || ((G.Topics || {}).HOT || {})[e.id]); };

/* ================= КАМПАНИЯ ================= */
X.SIGN = 2500; X.DEPOSIT = 1278;
function D(S) { var d = S.m.cal; if (!d || d.c !== S.cycle) { var o = 0; for (var k in S.parties.me.org) o += S.parties.me.org[k]; d = S.m.cal = { c: S.cycle, sig: Math.min(900, o * 45), reg: 0, bad: r1(G.fate(S, 'sig' + S.cycle) * 14 + 8), dirty: 0, watch: 0, audit: 0 }; } return d; }
X.cal = D;
X.regDue = function (S) { return Math.max(4, S.weeks - 6); };
var only = function (S) { return X.on(S); };
A({ id: 'sign', name: 'Подписка за регистрация', cat: 'party', icon: 'scroll-text', target: 'none', perWeek: 1, show: function (S) { return only(S) && !D(S).reg; }, desc: 'Доброволците ти събират подписи на масички по улиците. За регистрация трябват подписите на поне 2500 избиратели. Част от подписите отпадат при проверка, затова събери и запас.',
  cost: { ap: 1, energy: 6, money: 1200 }, info: function (S) { return 'Събрани досега: ' + num(D(S).sig) + '.'; },
  run: function (S) { var d = D(S), o = 0; for (var k in S.parties.me.org) o += S.parties.me.org[k]; var n = Math.round(G.range(S, 750, 1150) + Math.min(700, o * 45)); d.sig += n; return { text: 'Подписка: още ' + num(n) + ' подписа. Общо са ' + num(d.sig) + '.', fx: { ent: 1, xp: 2 }, tone: 'up' }; } });
A({ id: 'register', name: 'Регистрация в ЦИК', cat: 'party', icon: 'landmark', target: 'none', perWeek: 1, show: function (S) { return only(S) && !D(S).reg; }, desc: 'Подаваш подписите, документите и депозита в Централната избирателна комисия. Ако валидните подписи са под 2500, комисията те връща да събереш още.',
  cost: { ap: 0, money: X.DEPOSIT }, can: function (S) { return D(S).sig >= X.SIGN ? true : 'Нужни са поне 2500 подписа, а имаш ' + num(D(S).sig) + '.'; },
  run: function (S) { var d = D(S), v = Math.floor(d.sig * (1 - d.bad / 100)); if (v < X.SIGN) { S.money += X.DEPOSIT; S.spent -= X.DEPOSIT; d.sig = v; return { text: 'ЦИК призна само ' + num(v) + ' подписа. Получаваш депозита си обратно. Събери още подписи и опитай пак.', fx: { trust: -1 }, tone: 'down' }; }
    d.sig = v; d.reg = S.week; return { text: 'Партията е регистрирана за изборите с ' + num(v) + ' валидни подписа.', fx: { trust: 1, unity: 2, xp: 5 }, tone: 'up' }; } });
A({ id: 'vet', name: 'Проверка на дарителите', cat: 'money', icon: 'shield-check', target: 'none', perWeek: 1, show: only, desc: 'Счетоводителят проверява кой дава парите и може ли да си го позволи. Съмнителните дарения се връщат.',
  cost: { ap: 1, energy: 3, money: 600 }, can: function (S) { return D(S).dirty >= 5000 ? true : 'Няма достатъчно нови дарения за проверка.'; }, info: function (S) { return 'Непроверени дарения: ' + G.eur(D(S).dirty) + '.'; },
  run: function (S) { var d = D(S), back = Math.round(d.dirty * G.range(S, .03, .09) / 100) * 100; d.dirty = 0; d.seen = 0; return { text: 'Дарителите са проверени. Връщаш съмнителни дарения за ' + G.eur(back) + '.', fx: { money: -back, trust: 1, risk: -2 }, tone: 'up' }; } });
A({ id: 'watch', name: 'Обучение за изборния ден', cat: 'field', icon: 'eye', target: 'none', perWeek: 1, show: only, desc: 'Застъпниците ти следят броенето в секциите, а привържениците ти научават как да не сгрешат бюлетината. Действа в районите, в които имаш структура.',
  cost: { ap: 1, energy: 6, money: 5000 }, can: function (S) { return !E.isOfficial(S) ? 'Обучението започва в последните четири седмици.' : D(S).watch >= 3 ? 'Обучени са достатъчно хора.' : Object.keys(S.parties.me.org).some(function (r) { return S.parties.me.org[r] > 0; }) ? true : 'Трябва поне една структура.'; },
  run: function (S) { var o = {}, me = S.parties.me; D(S).watch++; for (var r in me.org) if (me.org[r] > 0) o[r] = 1.5; return { text: 'Обучени са още застъпници за изборния ден.', fx: { gotv: o, unity: 1, xp: 2 }, tone: 'up' }; } });

G.on('afterAction', function (S, d) { if (!only(S) || d.id !== 'fund') return; var m = d.res && d.res.fx && d.res.fx.money; if (m > 0) D(S).dirty += m; });
/* Проверката: веднъж по време на кампанията, веднъж след вота */
X.auditP = function (v) { return v < 8000 ? 0 : clamp(v / 140000, .08, .8); };
function audit(S, d, after) {
  var v = Math.max(0, d.dirty - (d.seen || 0)), p = X.auditP(v); d.audit++; d.seen = d.dirty;
  if (after && v < 8000) return; if (!p) { E.log(S, 'shield-check', 'Журналисти провериха даренията на партиите. При теб всичко е наред.', 'up'); G.fx.apply(S, { trust: 1 }); return; }
  if (G.fate(S, 'audit' + S.cycle + d.audit) < p) { var f = Math.round((3000 + v * .12) / 100) * 100; G.fx.apply(S, { money: -f, trust: -4, groups: { lost: -.8, diaspora: -.5 } }); E.log(S, 'triangle-alert', (after ? 'Сметната палата намери в отчета за кампанията' : 'Журналисти откриха сред дарителите ти') + ' хора без доходи, които са дали хиляди. Глобата и върнатите дарения струват общо ' + G.eur(f) + '.', 'down'); if (after && Q.V(S)) Q.log(S, 'triangle-alert', 'Сметната палата намери съмнителни дарения в отчета за кампанията: ' + G.eur(f) + '.', 'down'); }
  else E.log(S, 'shield-check', after ? 'Сметната палата прие отчета за кампанията.' : 'Журналисти питаха откъде идват даренията ти. Обяснението ти засега е достатъчно.', '');
}
/* Срокът за регистрация: който закъснее, влиза с чужда регистрация. Това се случва и наистина */
X.rescue = function (S) { return { money: -Math.round(clamp(S.money * .3, 12000, 45000) / 500) * 500, trust: -4, unity: -5 }; };
G.on('weekStart', function (S) {
  if (!only(S) || S.phase !== 'campaign') return; var d = D(S), o = 0; if (!d.reg) { for (var k in S.parties.me.org) o += S.parties.me.org[k]; d.sig += Math.min(220, o * 14); }
  if (!d.reg && S.week > X.regDue(S)) { var fx = X.rescue(S); d.reg = S.week; d.late = 1; G.fx.apply(S, fx); E.log(S, 'triangle-alert', 'Изпусна срока за регистрация. Влизаш в изборите с регистрацията на малка партия, която поиска ' + G.eur(-fx.money) + ' и места в листите.', 'down'); }
  if (S.week === X.audit1(S) || S.week === S.weeks - 2) audit(S, d);
}, 55);
X.audit1 = function (S) { return Math.round(S.weeks / 2); };
/* Изборният календар за екрана: [{w, icon, t, d, st: 'done'|'now'|'late'|'next', act}] */
X.calendar = function (S) {
  var d = D(S), o = [], due = X.regDue(S), w0 = S.weeks - R.OFFICIAL_WEEKS + 1, pc = S.m.people && S.m.people.cands, no = pc ? G.REGIONS.filter(function (r) { return r.seats && !pc[r.id]; }).length : 0;
  function add(w, icon, t, txt, done, act) { o.push({ w: w, icon: icon, t: t, d: txt, st: done ? 'done' : w < S.week ? 'past' : w - S.week <= 2 ? 'now' : 'next', act: act }); }
  add(due, 'scroll-text', 'Подписка: 2500 валидни подписа', d.reg ? d.late ? 'Влезе с чужда регистрация.' : 'Признати са ' + num(d.sig) + '.' : 'Събрани са ' + num(d.sig) + '. Обикновено отпада между 8 и 22 на сто.', d.reg || d.sig >= 3200, d.reg ? '' : 'sign');
  add(due, 'landmark', 'Регистрация в ЦИК', d.reg ? 'Готово в седмица ' + d.reg + '.' : 'Депозитът е ' + G.eur(X.DEPOSIT) + '. Ако изпуснеш срока, влизаш с чужда регистрация и плащаш скъпо.', d.reg, d.reg ? '' : 'register');
  if (pc) add(w0 - 1, 'user-plus', 'Водачи на листите', no ? 'Липсва водач в ' + G.pl(no, 'район', 'района') + '.' : 'Всички листи имат водач.', !no, no ? '@party' : '');
  add(w0, 'megaphone', 'Начало на официалната кампания', 'Рекламата поскъпва двойно. Вече можеш да използваш „Извеждане на вота“ и да обучаваш застъпници.', S.week >= w0);
  [[X.audit1(S), 'Първа проверка на даренията'], [S.weeks - 2, 'Втора проверка на даренията']].forEach(function (x) { var left = Math.max(0, d.dirty - (d.seen || 0)), done = S.week >= x[0]; add(x[0], 'shield-check', x[1], done ? 'Мина.' : left >= 5000 ? 'Непроверени са ' + G.eur(left) + '. Шанс за скандал: ' + Q.pc(X.auditP(left)) + '.' : 'Засега няма непроверени дарения.', done, !done && left >= 5000 ? 'vet' : ''); });
  add(S.weeks, 'eye', 'Застъпници за изборния ден', d.watch ? 'Обучения: ' + d.watch + ' от 3.' : 'Без застъпници губиш гласове от сгрешени бюлетини.', d.watch >= 3, d.watch < 3 && E.isOfficial(S) ? 'watch' : '');
  add(S.weeks + 1, 'vote', 'Ден за размисъл и избори', 'В деня преди вота и в самия изборен ден агитацията е забранена.', false);
  return o.sort(function (a, b) { return a.w - b.w; });
};
G.bot = (G.bot || []).concat(function (S, skill) {
  if (!only(S) || S.phase !== 'campaign' || S.queue.length || !skill) return; var d = D(S);
  function go(id) { var a = G.Actions.get(id); if (G.Actions.can(S, a) === true) G.Actions.run(S, id); }
  if (!d.reg) { if (d.sig >= 3250) go('register'); else if (S.week >= 2) go('sign'); } if (d.dirty > 45000) go('vet'); if (E.isOfficial(S) && S.money > 40000) go('watch');
});

/* ================= УПРАВЛЕНИЕ ================= */
function T(S) { var V = Q.V(S); return V.real = V.real || { read: [], kc: [], ref: null, refb: {} }; }
X.gov = T;
/* Населението: НСИ за 2025 г. В хиляди на година */
X.BASE = { n: 6423.2, birth: 50.2, death: 99.5, inn: 44.6, out: 9.6, year: 2025 };
X.pop = function (S) { var d = S.m.pop; return d || (S.m.pop = { n: X.BASE.n, birth: X.BASE.birth, death: X.BASE.death, inn: X.BASE.inn, out: X.BASE.out, h: [X.BASE.n], q: 0, p: 0 }); };
/* Какво ги движи: стойности спрямо началото, в хиляди души на година */
X.popWhy = function (S) {
  var I = S.m.state.ind, L = S.m.state.laws, B = function (k) { return Q.ind(k).base; }, o = { birth: [], death: [], inn: [], out: [] };
  function add(k, t, v) { v = r1(v); if (Math.abs(v) >= .1) o[k].push({ t: t, v: v }); }
  add('birth', 'По-малко жени на възраст за деца', -.55 * X.pop(S).q / 4); add('birth', 'Образование и детски градини', (I.edu - B('edu')) * .06); add('birth', 'Доходи', (I.growth - 2.1) * .5 - Math.max(0, I.infl - 3.6) * .3);
  add('death', 'Здравеопазване', -(I.health - B('health')) * .16);
  add('inn', 'Растеж и работа', (I.growth - 2.1) * 2.2); add('inn', 'Доверие в институциите', (I.inst - B('inst')) * .12);
  add('out', 'Растеж и работа', -(I.growth - 2.1) * 1.4); add('out', 'Разлики между районите', (I.gap - B('gap')) * .1); add('out', 'Цени', Math.max(0, I.infl - 3.6) * .6);
  Q.LAWS.forEach(function (l) { if (L[l.id] && l.pop) for (var k in l.pop) add(k, 'Закон „' + l.name + '“', l.pop[k]); });
  if (L.kinder) add('birth', 'Място в градина за всяко дете', 1.1); if (L.homes) add('birth', 'Общински жилища', .6); return o;
};
function popStep(S) {
  var P = X.pop(S), W = X.popWhy(S), k; P.q++;
  for (k in W) { var t = X.BASE[k] + G.sum(W[k].map(function (x) { return x.v; })); P[k] = Math.max(2, Math.round((P[k] + (t - P[k]) * .3) * 100) / 100); }
  P.n = Math.round((P.n + (P.birth - P.death + P.inn - P.out) / 4) * 10) / 10; P.h.push(P.n); if (P.h.length > 40) P.h.shift();
  /* по-малко хора, по-малко данъци: разликата спрямо очакваното влиза в бюджета */
  var net = P.birth - P.death + P.inn - P.out, d = clamp((-14.2 - net) * .0006, -.02, .02); S.m.state.run = Math.round((S.m.state.run - d) * 1000) / 1000; P.p = Math.round((P.p - d) * 1000) / 1000;
}
/* ---- Две четения: true, ако законът спира до второто ---- */
X.first = function (S, l, pr, v) { if (!X.on(S) || l.maj === 'const') return false; T(S).read.push({ id: l.id, q: Q.V(S).q + 1, am: !!pr.am, y: v.res.y, deals: G.clone(pr.deals || {}) }); Q.log(S, 'gavel', '„' + l.name + '“ мина на първо четене с ' + v.res.y + ' гласа. Второто е следващото тримесечие.', 'up'); return true; };
X.reading = function (S, id) { return X.on(S) && T(S).read.filter(function (x) { return x.id === id; })[0]; };
function second(S, it) {
  var l = Q.law(it.id), o = [], as = { am: it.am, deals: it.deals || {} }, v0 = Q.lawVote(S, l, 'me', as, { dry: 1 }), v1 = Q.lawVote(S, l, 'me', { am: true, deals: it.deals || {} }, { dry: 1 }), op = v0.res.rows.filter(function (r) { return r.p === it.sw; })[0] || v0.res.rows.filter(function (r) { return r.p !== 'me' && r.st !== 'for'; })[0], who = op ? K.nm(S, op.p) : 'опозицията', p = function (v) { return 'Очаквани гласове „за“: ' + K.oddsText(v.odds) + '. Шанс: ' + Q.pc(v.odds.p) + '.'; };
  o.push({ l: 'Гласуваш закона без промени', n: p(v0), id: 'vote', chips: [] });
  if (!it.am) o.push({ l: 'Приемаш поправките на ' + who, n: 'Законът става по-мек и ефектът му намалява с една трета. ' + p(v1), id: 'am', chips: [] });
  if (op && !as.deals[op.p] && S.infl >= 7) { var d2 = G.clone(as.deals); d2[op.p] = 'infl'; o.push({ l: 'Говориш лично с водачите на ' + who, n: 'Струва 7 влияние. ' + p(Q.lawVote(S, l, 'me', { am: it.am, deals: d2 }, { dry: 1 })), id: 'talk', to: op.p, chips: [], fx: { infl: -7 } }); }
  if (!it.w) o.push({ l: 'Отлагаш второто четене', n: 'Депутатите от твоята партия говорят с колебаещите се и следващото тримесечие шансът е по-добър. Може само веднъж.', id: 'wait', chips: Q.inCab(S) ? Q.gvList(S, { stab: -1 }) : [] });
  o.push({ l: 'Оттегляш закона', n: 'Можеш да го внесеш отново след време.', id: 'drop', chips: G.fx.list(S, { unity: -1 }), fx: { unity: -1 } });
  return { icon: 'gavel', title: 'Второ четене: „' + l.name + '“', text: l.txt + ' На първо четене законът събра ' + it.y + ' гласа. ' + (it.sw ? K.nm(S, it.sw) + ' вече не е сигурна в подкрепата си и иска поправки.' : 'Между двете гласувания депутатите предложиха поправки.'), note: 'Как е наистина: Народното събрание приема законите с две гласувания, по правило на отделни заседания (чл. 88 от Конституцията).', opts: o, vote: v0, law: l };
}
function done2(S, it, a, out) {
  var l = Q.law(it.id), am = it.am || a.id === 'am', V = Q.V(S);
  if (a.id === 'wait') { T(S).read.push({ id: it.id, q: V.q + 1, am: it.am, y: it.y, w: 1, deals: it.deals }); if (Q.inCab(S)) V.stab -= 1; out.text = 'Гласуването се мести за следващото тримесечие.'; return out; }
  if (a.id === 'drop') { V.laws[l.id] = { st: 'failed', q: V.q }; out.text = 'Законът е оттеглен. Можеш да го внесеш отново по-късно.'; return out; }
  var dl = G.clone(it.deals || {}); if (a.id === 'talk') dl[a.to] = 'infl'; var v = Q.lawVote(S, l, 'me', { am: am, deals: dl }); out.vote = v; if (v.pass) { Q.passed(S, l, am, v); out.text = v.veto ? 'Законът мина на второ четене, но президентът го върна за ново обсъждане.' : 'Законът е приет окончателно.'; out.tone = 'up'; } else { Q.failed(S, l, v); out.text = 'Законът падна на второ четене. Този път гласовете „за“ не стигнаха.'; out.tone = 'down'; }
  return out;
}
/* ---- Конституционен съд ---- */
X.court = function (S, l, by) { if (!X.on(S) || Math.abs(l.d) < 2 || l.maj === 'const' || by === 'ref' || S.m.state.laws[l.id] === 2) return; if (G.fate(S, 'kc' + l.id + S.cycle) < .3) { T(S).kc.push({ id: l.id, q: Q.V(S).q + 2 }); Q.log(S, 'scale', 'Депутати оспориха „' + l.name + '“ пред Конституционния съд. Решението идва след две тримесечия.'); } };
function rule(S, c) { var l = Q.law(c.id), V = Q.V(S); if (!S.m.state.laws[l.id]) return; if (G.chance(S, .6)) { Q.log(S, 'scale', 'Конституционният съд потвърди „' + l.name + '“.', 'up'); return; }
  for (var i in l.ind) V.off[i] = (V.off[i] || 0) - l.ind[i] * .4; for (var g in l.g) V.lawg[g] -= l.g[g] * .2; S.m.state.run = Math.round((S.m.state.run - l.bud * .4) * 1000) / 1000; Q.log(S, 'scale', 'Конституционният съд отмени част от „' + l.name + '“. Ефектът на закона отслабва.', 'down'); }

/* ---- Национален референдум ----
   ref: {id, st: 'sign'|'camp', sig, q (кога изтича етапът), pos: 1|-1|0, yes, turn, w: 1 = заедно с избори} */
X.REF = { must: 400000, may: 200000 };
var NO = { tax: 1, welfare: 1 }; /* данъци и бюджет не се решават с референдум */
X.refQs = function (S) { return Q.LAWS.filter(function (l) { return !NO[l.i] && !l.maj && !S.m.state.laws[l.id] && !T(S).refb[l.id] && !Q.V(S).pending && !X.reading(S, l.id) && X.ok(S, l) && ['green', 'order', 'digital', 'edu', 'europe', 'justice', 'health', 'local'].indexOf(l.i) >= 0; }); };
X.lastTurn = function (S) { return (S.result && S.result.turnout) || 45; };
/* Нагласи: „за“ по групи, в % */
X.refYes = function (S, l, ref) { var ix = G.ISSUE_IDS.indexOf(l.i), k = 0, by = {}, t = Q.avg(G.GROUPS.reduce(function (o, g) { var z = G.IDEALS[g.id][ix]; by[g.id] = clamp(50 + z[0] * sg(l.d) * z[1] * 8 + (l.g[g.id] || 0) * 1.6, 12, 88); o[g.id] = by[g.id]; return o; }, {})); return { all: clamp(t + (ref ? ref.yes || 0 : 0), 8, 92), by: by }; };
X.refTurn = function (S, ref) { return clamp(X.lastTurn(S) * (.55 + (ref.sig >= X.REF.must ? .08 : 0)) * (ref.w ? 1.45 : 1) + (ref.turn || 0), 5, 85); };
X.refCan = function (S, how) { var t = T(S), V = Q.V(S); return V.stage !== 'play' ? 'Мандатът приключи.' : V.q > V.max - (how === 'sign' ? 3 : 1) ? 'До края на мандата няма достатъчно време за референдум.' : t.ref ? 'Вече има започнат референдум.' : t.refq && Q.V(S).q - t.refq < 4 ? 'Нов референдум може след ' + G.pl(4 - Q.V(S).q + t.refq, 'тримесечие', 'тримесечия') + '.' : true; };
X.refHouse = function (S, l, bonus, dry) { var st = {}, wob = {}; K.inHouse(S).forEach(function (p) { var s = p === 'me' ? 1 : Q.lawScore(S, l, p, 'me').s + bonus; st[p] = s > .25 ? 'for' : s < -.25 ? 'against' : 'abstain'; wob[p] = K.defect(S, p); }); var t = dry ? K.ballot(S, st, {}) : K.roll(S, st, wob, function () { return G.rnd(S); }), v = { res: t, need: 0, pass: K.passes(t, 0), title: 'Референдум: ' + l.name }; if (dry) v.odds = K.odds(S, st, wob, 0); return v; };
X.refStart = function (S, id, how, pos) {
  var ok = X.refCan(S, how), V = Q.V(S), l = Q.law(id); if (ok !== true) return { error: ok }; if (V.ap < 1) return { error: 'Нямаш повече време това тримесечие.' }; V.ap--;
  if (how === 'house') { var v = X.refHouse(S, l, .45); if (v.pass) camp(S, id, 0, pos, 0); else { T(S).refq = V.q; Q.log(S, 'x', 'Парламентът отказа референдум за „' + l.name + '“.', 'down'); } return { vote: v }; }
  T(S).ref = { id: id, st: 'sign', sig: 0, q: V.q + 1, pos: pos, yes: 0, turn: 0 }; Q.log(S, 'scroll-text', 'Започва подписка за референдум: „' + l.name + '“.'); return { ok: true };
};
/* Други избори по време на мандата: два пъти, в различни тримесечия */
X.others = function (S) { var a = 4 + Math.floor(G.fate(S, 'oth' + S.cycle) * 3), n = ['местните избори', 'изборите за президент', 'изборите за Европейски парламент'], i = Math.floor(G.fate(S, 'othn' + S.cycle) * 3); return [{ q: a, n: n[i] }, { q: a + 7, n: n[(i + 1) % 3] }]; };
X.nextOther = function (S) { var V = Q.V(S); return X.others(S).filter(function (x) { return x.q > V.q && x.q <= V.q + 3 && x.q < V.max; })[0] || null; };
function camp(S, id, sig, pos, w) { T(S).ref = { id: id, st: 'camp', sig: sig, q: Q.V(S).q + (w ? 1 : 0), pos: pos, yes: 0, turn: 0, w: w }; Q.log(S, 'vote', 'Насрочен е национален референдум: „' + Q.law(id).name + '“.', 'up'); }
X.refWith = function (S) { var f = T(S).ref; var e = X.nextOther(S); if (f && f.st === 'camp' && !f.w && e) { f.w = 1; f.q = e.q; Q.log(S, 'calendar', 'Референдумът ще е в един ден с ' + e.n + '.'); } };
var less = function (f, k) { f.n = f.n || {}; var n = f.n[k] = (f.n[k] || 0) + 1; return Math.pow(.8, n - 1); };
X.REFACT = {
  sign: { name: 'Събираш подписи в цялата страна', icon: 'scroll-text', ap: 1, money: 12000, st: 'sign', n: 'Обикновено между 65 000 и 145 000 подписа. Броят зависи от структурите ти и от това колко хора биха казали „да“.', run: function (S, f, l) { var o = 0, k; for (k in S.parties.me.org) o += S.parties.me.org[k]; var n = Math.round((52000 + Math.min(45000, o * 1100) + X.refYes(S, l).all * 500) * G.range(S, .85, 1.15) / 100) * 100; f.sig += n; return 'Още ' + num(n) + ' подписа.'; } },
  talk: { name: 'Обясняваш позицията си', icon: 'mic', ap: 1, money: 6000, st: 'camp', n: 'Убеждаваш колебаещите се. Действа по-силно, ако ти вярват, и по-слабо при всяко повторение.', can: function (f) { return f.pos ? true : 'Първо избери позиция: „да“ или „не“.'; }, run: function (S, f) { var d = G.range(S, 1.2, 2.4) * clamp(S.parties.me.trust / 50, .5, 1.5) * less(f, 'talk'); f.yes += d * f.pos; return 'Нагласите се преместиха ' + G.s(d.toFixed(1).replace('.', ',')) + ' пункта към „' + (f.pos > 0 ? 'да' : 'не') + '“.'; } },
  turn: { name: 'Каниш всички да гласуват', icon: 'vote', ap: 1, money: 8000, st: 'camp', n: 'Вдига активността, без да казваш на хората как да гласуват. При всяко повторение действа по-слабо.', run: function (S, f) { var d = G.range(S, 1.8, 3.4) * less(f, 'turn'); f.turn += d; return 'Очакваната активност расте ' + G.s(d.toFixed(1).replace('.', ',')) + ' пункта.'; } }
};
X.refAct = function (S, id) { var a = X.REFACT[id], f = T(S).ref, V = Q.V(S), c = X.refActOk(S, id); if (c !== true) return { error: c }; V.ap -= a.ap; S.money -= a.money; var t = a.run(S, f, Q.law(f.id)); Q.log(S, a.icon, 'Референдум: ' + t.charAt(0).toLowerCase() + t.slice(1)); return { text: t }; };
X.refActOk = function (S, id) { var a = X.REFACT[id], f = T(S).ref, V = Q.V(S); return !f || f.st !== a.st ? 'Сега не е моментът.' : V.ap < a.ap ? 'Нямаш повече време това тримесечие.' : S.money < a.money ? 'Струва ' + G.eur(a.money) + ', а в касата има ' + G.eur(S.money) + '.' : a.can ? a.can(f) : true; };
/* Другата страна също води кампания: мести нагласите срещу твоята позиция и ако губи, кара хората да не гласуват */
function rival(S, f) {
  if (f.rv >= 2) return; f.rv = (f.rv || 0) + 1; var dir = f.pos ? -f.pos : -1, d = G.range(S, 1.5, 3.5), y = X.refYes(S, Q.law(f.id), f).all; f.yes += d * dir;
  if (dir < 0 && y > 54) { var b = G.range(S, 1.5, 3.5); f.turn -= b; Q.log(S, 'megaphone', 'Противниците на „да“ призоваха хората да не гласуват. Очакваната активност пада ' + G.s(b.toFixed(1).replace('.', ',')) + ' пункта.', 'down'); }
  else Q.log(S, 'megaphone', 'Привържениците на „' + (dir > 0 ? 'да' : 'не') + '“ проведоха своя кампания. Нагласите се преместиха ' + G.s(d.toFixed(1).replace('.', ',')) + ' пункта към тях.', '');
}
X.fell = function (S) { var V = Q.V(S); if (!X.on(S) || !V.real || !V.real.ref) return; Q.log(S, 'vote', 'Референдумът „' + Q.law(V.real.ref.id).name + '“ няма да се проведе, защото кабинетът падна.', 'down'); V.real.ref = null; };
function refStep(S, push) {
  var t = T(S), f = t.ref, V = Q.V(S); if (f && f.st === 'camp') rival(S, f); if (!f || f.q >= V.q) return; var l = Q.law(f.id); if (S.m.state.laws[l.id]) { t.ref = null; t.refq = V.q; Q.log(S, 'vote', 'Референдумът отпада: парламентът вече прие „' + l.name + '“.'); return; }
  if (f.st === 'sign') { var ok = Math.round(f.sig * G.range(S, .82, .92) / 100) * 100;
    if (ok >= X.REF.must) { Q.log(S, 'check', 'Валидните подписи са ' + num(ok) + '. Парламентът е длъжен да насрочи референдум.', 'up'); camp(S, f.id, ok, f.pos, 0); }
    else if (ok >= X.REF.may) { var v = X.refHouse(S, l, .75); if (v.pass) { Q.log(S, 'check', 'Валидните подписи са ' + num(ok) + ' и парламентът се съгласи на референдум.', 'up'); camp(S, f.id, ok, f.pos, 0); } else { t.ref = null; t.refq = V.q; Q.log(S, 'x', 'Валидните подписи са ' + num(ok) + '. Парламентът ги разгледа, но отказа референдум.', 'down'); } }
    else { t.ref = null; t.refq = V.q; G.fx.apply(S, { trust: -1 }); Q.log(S, 'x', 'Валидните подписи са ' + num(ok) + ', под нужните 200 000. Подписката приключва.', 'down'); } return; }
  push({ k: 'refres', id: f.id, yes: r1(clamp(X.refYes(S, l, f).all + G.gauss(S) * 3.5, 5, 95)), turn: r1(clamp(X.refTurn(S, f) + G.gauss(S) * 2.5, 4, 90)), last: r1(X.lastTurn(S)), pos: f.pos }); t.ref = null; t.refq = V.q;
}
function refView(S, it) {
  var l = Q.law(it.id), win = it.yes > 50, bind = win && it.turn >= it.last, look = win && !bind && it.turn >= 20, o = [], mine = it.pos ? (it.pos > 0) === win : null;
  var t = 'Въпросът беше: приемате ли „' + l.name + '“? „Да“ отговориха ' + G.pct(it.yes) + ' от гласувалите. Гласували са ' + G.pct(it.turn) + ' от всички избиратели. На последните парламентарни избори активността беше ' + G.pct(it.last) + '. ' + (bind ? 'Резултатът е задължителен.' : look ? 'Активността не стига, за да е задължителен резултатът, но парламентът трябва да го разгледа.' : win ? 'Гласували са твърде малко хора и резултатът няма последици.' : 'Повечето хора са против и предложението отпада.');
  function op(lb, id, fx, n) { o.push({ l: lb, id: id, fx: fx, n: n || '', chips: G.fx.list(S, fx) }); }
  if (bind) { op('Изпълняваш волята на хората без отлагане', 'law', { trust: 2, unity: mine === false ? -2 : 1 }); op('Приемаш закона, но с преходен период', 'soft', { trust: mine === false ? 1 : 0, unity: 1 }, 'Ефектът е по-слаб, а недоволните са по-малко.'); }
  else if (look) { op('Настояваш парламентът да последва „да“', 'push', { trust: mine === false ? 1 : 0, infl: -3 }, 'Депутатите ще са по-склонни да гласуват за такъв закон.'); op('Казваш, че активността не стига за решение', 'low', { trust: -1, unity: 1 }); }
  else { op('Приемаш резултата', 'ok', { trust: 1 }); op('Казваш, че разговорът тепърва започва', 'more', { unity: 1, xp: 3 }); }
  return { icon: 'vote', title: bind ? 'Референдумът реши: „да“' : win ? 'Повечето казаха „да“, но активността не стигна' : 'Референдумът каза „не“', text: t, note: 'Как е наистина: на референдума от 2016 г. за задължителен резултат не достигнаха 12 027 гласа.', opts: o, law: l };
}
function refDone(S, it, a, out) { var l = Q.law(it.id), V = Q.V(S); if (a.id === 'law' || a.id === 'soft') { Q.enact(S, l, 'ref', a.id === 'soft'); out.text = 'Решението влиза в сила. Парламентът приема нужните закони.'; out.tone = 'up'; } else if (a.id === 'push') { T(S).refb[l.id] = 1; out.text = 'Парламентът ще обсъди резултата. Ако внесеш закона, депутатите ще са по-склонни да го подкрепят.'; } else out.text = a.id === 'low' ? 'Казваш, че правилото важи за всички. Хората, които гласуваха с „да“, са разочаровани.' : 'Референдумът приключи, но споровете по темата продължават.'; if (it.yes <= 50) V.laws[l.id] = { st: 'failed', q: V.q }; return out; }
X.scoreBonus = function (S, l) { return X.on(S) && T(S).refb[l.id] ? .6 : 0; };

/* ---- куки от government.js ---- */
X.view = function (S, it) { return it.k === 'second' ? second(S, it) : it.k === 'refres' ? refView(S, it) : null; };
X.choose = function (S, it, a, out) { return it.k === 'second' ? done2(S, it, a, out) : it.k === 'refres' ? refDone(S, it, a, out) : null; };
/* Второ четене: понякога партия без уговорка с теб размисля. Ако законът пак е почти сигурен, минава без въпрос */
function reread(S, x, push) {
  var V = Q.V(S), l = Q.law(x.id), as = { am: x.am, deals: x.deals || {} }, N = V.noise[l.id] = V.noise[l.id] || {}, sw = null, v; if (S.m.state.laws[l.id]) return;
  if (x.w) K.inHouse(S).forEach(function (p) { if (p !== 'me') N[p] = (N[p] || 0) + .22; });
  else if (G.chance(S, .5)) { v = Q.lawVote(S, l, 'me', as, { dry: 1 }); sw = v.res.rows.filter(function (r) { return r.p !== 'me' && r.st === 'for' && !as.deals[r.p]; }).sort(function (a, b) { return v.sc[a.p].s - v.sc[b.p].s; })[0]; sw = sw ? sw.p : null; if (sw) N[sw] = (N[sw] || 0) - Math.max(.5, v.sc[sw].s - .1); }
  v = Q.lawVote(S, l, 'me', as, { dry: 1 });
  if (v.odds.p < .9) return push({ k: 'second', id: x.id, am: x.am, y: x.y, w: x.w, deals: x.deals, sw: sw });
  v = Q.lawVote(S, l, 'me', as); if (v.pass) { Q.log(S, 'gavel', '„' + l.name + '“ мина и на второ четене с ' + G.pl(v.res.y, 'глас', 'гласа') + '.', 'up'); Q.passed(S, l, x.am, v); } else Q.failed(S, l, v);
}
/* В началото на тримесечието; push слага въпрос. Връща броя на въпросите */
X.quarter = function (S, push) {
  if (!X.on(S)) return; var t = T(S), V = Q.V(S); popStep(S);
  t.read.filter(function (x) { return x.q <= V.q; }).forEach(function (x) { reread(S, x, push); }); t.read = t.read.filter(function (x) { return x.q > V.q; });
  t.kc.filter(function (x) { return x.q <= V.q; }).forEach(function (x) { rule(S, x); }); t.kc = t.kc.filter(function (x) { return x.q > V.q; });
  refStep(S, push); if (V.q === 2 && S.m.cal && S.m.cal.c === S.cycle && !S.m.cal.aft && (S.m.cal.aft = 1)) audit(S, S.m.cal, 1);
};
})();
