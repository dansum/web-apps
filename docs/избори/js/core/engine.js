/* Двигател: нова игра, ефекти, действия, седмичен цикъл, фази. */
(function () {
'use strict';
var R = G.RULES, E = G.Engine = {};

/* opt: { name, short, icon, color, slogan, leaderName, pos:[x,y], issues:{}, bonus:{група:точки}, difficulty, weeks, start(%), money, seed, mode, scenario, mods:fn(S) } */
E.newGame = function (opt) {
  opt = opt || {};
  var d = G.byId(G.DIFFICULTIES, opt.difficulty) || G.DIFFICULTIES[1];
  var S = {
    v: 1, soft: 2, seed: opt.seed || 1, rng: (opt.seed || 1) | 0, difficulty: d.id, scenario: opt.scenario || 'classic', mode: opt.mode || 'mix', sim: opt.sim || 'game', heat: opt.heat || 'mild',
    phase: 'campaign', cycle: 1, week: 1, weeks: opt.weeks || E.WEEKS, pace: opt.pace || E.paceOf(opt.weeks || E.WEEKS), ap: R.AP, apMax: R.AP, money: opt.money || 90000 * d.money, spent: 0,
    energy: 100, infl: 20, xp: 0, risk: 0, order: ['me'], parties: {}, att: {}, gotv: {}, mob: {}, salience: {}, turnoutMood: 1,
    queue: [], log: [], flags: {}, m: {}, polls: [], hist: [], used: {}, result: null, stats: { actions: 0, decisions: 0 }
  };
  var issues = {}; G.ISSUE_IDS.forEach(function (i) { issues[i] = (opt.issues && opt.issues[i]) || 0; S.salience[i] = 1; });
  S.parties.me = { id: 'me', name: opt.name || 'Движение „Утре“', short: opt.short || 'МУ', icon: opt.icon || 'sprout', color: opt.color || '#FA961E', slogan: opt.slogan || '',
    leader: opt.leaderName || 'Лидерът', pos: (opt.pos || [0, 0]).slice(), issues: issues, aff: opt.bonus || {}, reg: {}, base: 0, issueWeight: 1,
    trust: 55, unity: 75, ent: 45, momentum: 0, org: {}, money: 0, rel: {} };
  G.RIVALS.forEach(function (r) {
    var is = {}; G.ISSUE_IDS.forEach(function (i, k) { is[i] = r.issues[k]; });
    S.order.push(r.id);
    S.parties[r.id] = { id: r.id, name: r.name, short: r.short, icon: r.icon, color: r.color, slogan: r.line, leader: r.leader, pos: r.pos.slice(), issues: is,
      aff: G.clone(r.aff), reg: G.clone(r.reg), base: 0, issueWeight: 1, trust: r.trust, unity: 65, ent: 55, momentum: 0, org: {}, money: 250000, rel: { me: 0 } };
    G.REGIONS.forEach(function (x) { S.parties[r.id].org[x.id] = G.clamp(r.org - 1 + (r.reg[x.id] ? 1 : 0), 0, 5); });
    S.parties.me.rel[r.id] = 0;
  });
  S.order.push('oth');
  S.parties.oth = { id: 'oth', name: 'Други партии', short: 'Др.', icon: 'ellipsis', color: '#8b93a5', slogan: '', leader: '', pos: [0, 0], issues: G.clone(issues), aff: { lost: 5 }, reg: {}, base: 0, issueWeight: 0, trust: 50, unity: 60, ent: 50, momentum: 0, org: {}, money: 0, rel: {} };
  G.REGIONS.forEach(function (r) {
    S.att[r.id] = {}; S.gotv[r.id] = {}; S.parties.me.org[r.id] = 0;
    G.GROUPS.forEach(function (g) { S.att[r.id][g.id] = {}; });
  });
  var t = { me: opt.start || 3 }, rest = 0; G.RIVALS.forEach(function (r) { rest += r.start; }); rest += G.OTHERS;
  G.RIVALS.forEach(function (r) { t[r.id] = r.start * (100 - t.me) / rest; }); t.oth = G.OTHERS * (100 - t.me) / rest;
  S.turnoutMood = .8 + .24 * (((S.seed || 1) * 7919 % 1009) / 1009); /* колко са уморени хората от избори: активност между 39 и 52% */
  G.Model.calibrate(S, t);
  G.emit('newGame', S, opt);
  E.log(S, 'flag', 'Партията е учредена. До изборите има ' + G.pl(S.weeks, 'седмица', 'седмици') + '.');
  E.snapshot(S);
  G.emit('weekStart', S);
  return S;
};
/* Кратката кампания има по-малко седмици, затова всяка от тях тежи повече: S.pace умножава спечеленото от играча. 20 седмици = 1. Записи от версии преди 1.17 нямат pace и вървят по старому. */
E.WEEKS = 10; E.EARLY = 6;
E.paceOf = function (w) { return w >= 20 ? 1 : Math.round(100 * G.clamp(Math.pow(20 / w, .52), 1, 1.5)) / 100; };
E.diff = function (S) { var d = G.byId(G.DIFFICULTIES, S.difficulty); return S.pace > 1 && S.phase === 'campaign' ? Object.assign({}, d, { gain: d.gain * S.pace }) : d; };
/* Срок, мислен за 20 седмици, пренесен към дължината на тази кампания */
E.till = function (S, n) { return S.pace > 1 ? Math.max(2, Math.round(n * S.weeks / 20)) : n; };
E.early = function (S) { return S.week <= E.till(S, 3); };
E.log = function (S, icon, text, tone) { S.log.unshift({ c: S.cycle, w: S.week, i: icon, t: String(text).replace(/([^.])\.\.$/, '$1.'), k: tone || '' }); if (S.log.length > 160) S.log.length = 160; };
E.isOfficial = function (S) { return S.phase === 'campaign' && S.week > S.weeks - R.OFFICIAL_WEEKS; };
/* Сметка „защо се промени делът ти“: S.m.swing = {c, v, by:{ключ: п.п.}}. Разликата от последното отбелязване отива при ключа.
   Ключове: 'a:<действие>', ads, prog, field, lists, event, debate, rivals, dark, topics, melt, cash, other */
E.mark = function (S, key) {
  var w = S.m.swing, n; if (!w || w.c !== S.cycle || S.phase !== 'campaign') return; n = G.Model.national(S);
  if (Math.abs(n - w.v) > 1e-6) w.by[key] = Math.round(((w.by[key] || 0) + n - w.v) * 1e4) / 1e4; w.v = n;
};
var WHY = { a: 'Твоите действия', ads: 'Рекламите', prog: 'Програмата и посланието', field: 'Екипите на терен', lists: 'Листите и хората ти', event: 'Решения и събития', debate: 'Дебатът', rivals: 'Ходовете на съперниците', dark: 'Рисковите ходове', topics: 'Промяна в темите на деня', melt: 'Хората забравят старото', cash: 'Празната каса', other: 'Друго' };
function whyName(k) { if (k.slice(0, 2) === 'e:') return '„' + k.slice(2) + '“'; if (k.slice(0, 2) !== 'a:') return WHY[k] || WHY.other; var a = G.Actions.get(k.slice(2)); return a ? a.name : WHY.a; }
/* До n реда, които се събират точно до total (закръглено до 0,1): най-големите първо, остатъкът накрая */
E.whyRows = function (by, total, n) {
  var g = {}, top = {}, ev = {}, k, o = [], sum = 0; function r(v) { return Math.round(v * 10) / 10; } n = n || 5; total = r(total);
  for (k in by || {}) { var q = k.slice(0, 2) === 'a:' ? 'a' : k.slice(0, 2) === 'e:' ? 'event' : k; g[q] = (g[q] || 0) + by[k]; if (q === 'event' && k !== q && (!ev.k || Math.abs(by[k]) > Math.abs(ev.v))) ev = { k: k, v: by[k] }; if (q === 'a' && (!top.k || by[k] > top.v)) top = { k: k, v: by[k] }; }
  Object.keys(g).sort(function (a, b) { return Math.abs(g[b]) - Math.abs(g[a]); }).forEach(function (x) { if (x !== 'other' && r(g[x]) && o.length < n - 1) { o.push({ id: x, n: WHY[x] || WHY.other, v: r(g[x]), more: x === 'a' && top.v > .05 ? 'най-много: ' + whyName(top.k) : x === 'event' && Math.abs(ev.v) > .05 ? 'най-силно: ' + whyName(ev.k) : '' }); sum += r(g[x]); } });
  var rest = r(total - sum); if (rest) o.push({ id: 'rest', n: 'Всичко останало', v: rest, more: '' }); return o;
};
/* Причини за седмица от S.hist: само тези със знака на промяната */
E.reasons = function (h, d) { return (h.y || []).filter(function (x) { return x[1] * d > 0; }).map(function (x) { return whyName(x[0]) + ' (' + G.sign(x[1], 1) + ' п.п.)'; }); };
E.snapshot = function (S) { var c = G.Model.compute(S), h = { c: S.cycle, w: S.week, s: {} }, w = S.m.swing;
  if (w && w.c === S.cycle) { S.m.swung = { c: w.c, by: w.by }; var y = Object.keys(w.by).filter(function (k) { return k !== 'other' && Math.abs(w.by[k]) >= .05; }).sort(function (a, b) { return Math.abs(w.by[b]) - Math.abs(w.by[a]); }).map(function (k) { return [k, Math.round(w.by[k] * 100) / 100]; });
    h.y = y.filter(function (x) { return x[1] > 0; }).slice(0, 3).concat(y.filter(function (x) { return x[1] < 0; }).slice(0, 3)); }
  S.m.swing = { c: S.cycle, v: c.share.me, by: {} }; S.order.forEach(function (p) { h.s[p] = Math.round(c.share[p] * 100) / 100; }); S.hist.push(h); };

/* ---- Език на ефектите (fx). Всичко в играта минава оттук. ----
   { money, trust, unity, energy, infl, xp, ent, momentum, risk, groups:{g:точки}, regions:[id], sal:{тема:±}, mob:{g:±пр.п.}, ax:[x,y],
     org:{regionId:+1}, gotv:{regionId:+}, rel:{pid:±}, rivals:{pid:{trust,ent,momentum,groups}}, stance:{тема:стойност}, flag:'x'|{x:v} } */
G.fx = {
  apply: function (S, fx, opt) {
    opt = opt || {}; if (!fx) return;
    var me = S.parties.me, c = G.clamp, k;
    if (fx.money) { if (fx.money < 0) { E.spend(S, -fx.money, opt.src); } else S.money += Math.round(fx.money); }
    if (fx.trust) me.trust = c(me.trust + fx.trust * (fx.trust < 0 ? G.mod(S, 'me', 'trust.loss') : G.mod(S, 'me', 'trust.gain')), 0, 100);
    if (fx.unity) me.unity = c(me.unity + fx.unity, 0, 100);
    if (fx.ent) me.ent = c(me.ent + fx.ent, 0, 100);
    if (fx.momentum) me.momentum = c(me.momentum + fx.momentum, -6, 6);
    if (fx.energy) S.energy = c(S.energy + fx.energy, 0, 100);
    if (fx.infl) S.infl = c(S.infl + fx.infl, 0, 200);
    if (fx.xp) S.xp += Math.round(fx.xp * G.mod(S, 'me', 'xp.gain'));
    if (fx.risk) S.risk = c(S.risk + fx.risk, 0, 100);
    if (fx.groups) {
      var gain = E.diff(S).gain, eff = {};
      for (k in fx.groups) eff[k] = fx.groups[k] * (fx.groups[k] > 0 ? gain * G.mod(S, 'me', 'group.' + k) : 1) * (opt.scale || 1);
      G.Model.shift(S, 'me', eff, { regions: fx.regions });
    }
    for (k in fx.sal || {}) S.salience[k] = c(S.salience[k] + fx.sal[k], .4, 3);
    for (k in fx.mob || {}) S.mob[k] = c((S.mob[k] || 0) + fx.mob[k], -15, 25);
    if (fx.ax) { me.pos[0] = c(me.pos[0] + fx.ax[0], -20, 20); me.pos[1] = c(me.pos[1] + fx.ax[1], -20, 20); }
    for (k in fx.org || {}) me.org[k] = c((me.org[k] || 0) + fx.org[k], 0, 5);
    for (k in fx.gotv || {}) S.gotv[k].me = c((S.gotv[k].me || 0) + fx.gotv[k], 0, 30);
    for (k in fx.rel || {}) me.rel[k] = c((me.rel[k] || 0) + fx.rel[k], -100, 100);
    for (k in fx.stance || {}) me.issues[k] = c(fx.stance[k], -2, 2);
    for (k in fx.rivals || {}) { var p = S.parties[k], f = fx.rivals[k]; if (!p) continue;
      if (f.trust) p.trust = c(p.trust + f.trust, 0, 100); if (f.ent) p.ent = c(p.ent + f.ent, 0, 100);
      if (f.momentum) p.momentum = c(p.momentum + f.momentum, -6, 6); if (f.groups) G.Model.shift(S, k, f.groups, { regions: fx.regions }); }
    if (typeof fx.flag === 'string') S.flags[fx.flag] = S.week; else for (k in fx.flag || {}) S.flags[k] = fx.flag[k];
  },
  /* → [{icon,label,val,tone:'up'|'down'|''}] за чиповете */
  list: function (S, fx) {
    var o = [], k; if (!fx) return o;
    function add(icon, label, n, d, inv) { if (n) o.push({ icon: icon, label: label, val: typeof n === 'string' ? n : G.sign(n, d), tone: (parseFloat(n) > 0) !== !!inv ? 'up' : 'down' }); }
    if (fx.money) o.push({ icon: 'wallet', label: 'Пари', val: (fx.money > 0 ? '+' : '') + G.eur(fx.money), tone: fx.money > 0 ? 'up' : 'down' });
    for (k in fx.groups || {}) { var g = G.byId(G.GROUPS, k); if (g) add(g.icon, g.name, Math.round(fx.groups[k] * 10) / 10, 1); }
    add('shield-check', 'Доверие', fx.trust); add('users', 'Единство', fx.unity); add('flame', 'Ентусиазъм', fx.ent, fx.ent % 1 ? 1 : 0); add('trending-up', 'Инерция', fx.momentum, 1);
    add('battery-medium', 'Енергия', fx.energy); add('key-round', 'Влияние', fx.infl); add('star', 'Опит', fx.xp); add('siren', 'Риск от скандал', fx.risk, 0, true);
    for (k in fx.mob || {}) if (G.byId(G.GROUPS, k)) add('vote', 'Активност: ' + G.byId(G.GROUPS, k).name, fx.mob[k], 1);
    for (k in fx.rel || {}) if (S.parties[k]) add('handshake', 'Отношения с „' + S.parties[k].name + '“', fx.rel[k]);
    for (k in fx.rivals || {}) if (S.parties[k] && fx.rivals[k].trust) o.push({ icon: S.parties[k].icon, label: 'Доверие в „' + S.parties[k].name + '“', val: G.sign(fx.rivals[k].trust), tone: fx.rivals[k].trust < 0 ? 'up' : 'down' });
    for (k in fx.sal || {}) add(G.byId(G.ISSUES, k).icon, 'Интерес към „' + G.byId(G.ISSUES, k).name + '“', fx.sal[k], 1);
    return o;
  }
};
E.spend = function (S, n) { S.money = Math.round(S.money - n); S.spent = Math.round(S.spent + n); };

/* ---- Действия ----
   G.Actions.define({ id, name, cat:'field'|'media'|'party'|'money'|'dark'|'diplo', icon, desc, target:'none'|'region'|'group'|'issue'|'rival',
     cost: {ap, money, energy, infl} или fn(S,t), can: fn(S,t) → true | 'причина', perWeek: n, show: fn(S), preview: fn(S,t) → fx или текст, run: fn(S,t) → {text, fx, tone} }) */
G.Actions = {
  list: [], define: function (a) { G.Actions.list.push(a); }, get: function (id) { return G.byId(G.Actions.list, id); },
  cost: function (S, a, t) {
    var c = G.clone(typeof a.cost === 'function' ? a.cost(S, t) : (a.cost || {}));
    ['ap', 'money', 'energy', 'infl'].forEach(function (k) { c[k] = c[k] || 0; });
    c.money = Math.round(c.money * G.mod(S, 'me', 'cost.' + a.cat) * G.mod(S, 'me', 'cost.' + a.id)); return c;
  },
  can: function (S, a, t) {
    if (S.phase !== 'campaign') return 'Само по време на кампанията.';
    if (S.queue.length) return 'Първо реши чакащата ситуация.';
    var c = G.Actions.cost(S, a, t);
    if (c.ap > S.ap) return 'Иска ' + G.pl(c.ap, 'единица време', 'единици време') + ', а тази седмица ' + (S.ap > 0 ? 'ти ' + (S.ap === 1 ? 'остава ' : 'остават ') + S.ap : 'времето ти свърши') + '.';
    if (c.money > 0 && c.money > S.money) return 'Струва ' + G.eur(c.money) + ', а в касата има ' + G.eur(Math.max(0, Math.floor(S.money))) + '.';
    if (c.infl > S.infl) return 'Иска ' + c.infl + ' влияние, а имаш ' + Math.floor(S.infl) + '.';
    if (c.energy > S.energy) return 'Лидерът е изтощен: иска ' + c.energy + ' енергия, а има ' + Math.floor(S.energy) + '.';
    if (a.perWeek && (S.used[a.id] || 0) >= a.perWeek) return a.perWeek > 1 ? 'Вече е направено ' + a.perWeek + ' пъти тази седмица. Следващият път е другата седмица.' : 'Вече е направено тази седмица. Може отново другата седмица.';
    var r = a.can ? a.can(S, t) : true; return r === true || r === undefined ? true : (r || 'Не е възможно сега.');
  },
  /* коефициент от умората: при енергия под 35 ефектът пада */
  form: function (S) { return S.energy >= 35 ? 1 : .55 + .45 * S.energy / 35; },
  run: function (S, id, t) {
    var a = G.Actions.get(id), ok = G.Actions.can(S, a, t); if (ok !== true) return { error: ok };
    var c = G.Actions.cost(S, a, t); E.mark(S, 'lists'); /* наетите хора, листите и купеното между действията не са заслуга на следващото действие */
    S.ap -= c.ap; if (c.money) E.spend(S, c.money); S.energy = G.clamp(S.energy - c.energy, 0, 100); S.infl -= c.infl;
    S.used[id] = (S.used[id] || 0) + 1; S.stats.actions++;
    var res = a.run(S, t) || {}; G.fx.apply(S, res.fx, { src: id });
    if (res.text) E.log(S, a.icon, res.text, res.tone);
    G.emit('afterAction', S, { id: id, target: t, res: res }); E.mark(S, a.cat === 'dark' ? 'dark' : 'a:' + id); return res;
  }
};
/* ---- Чакащи сцени ---- */
E.push = function (S, item) { S.queue.push(item); };
var SC = { debate: 'debate', debateInvite: 'debate', attack: 'rivals', exposed: 'dark', offer: 'rivals', merge: 'rivals' };
E.done = function (S) { var it = S.queue.shift(); if (it) E.mark(S, SC[it.type] || evKey(S, it)); };
function evKey(S, it) { try { var t = G.scenes[it.type].title(S, it); return t ? 'e:' + String(t).replace(/<[^>]+>/g, '').replace(/[„“.]/g, '') : 'event'; } catch (e) { return 'event'; } }
/* ---- Приходи ---- */
E.income = function (S) {
  var c = S.polls[0] ? S.polls[0].s.me : 3, me = S.parties.me, org = 0, k; for (k in me.org) org += me.org[k];
  var rows = [{ id: 'members', name: 'Членски внос', v: 900 + org * 260 }, { id: 'donors', name: 'Дарения от граждани', v: (1500 + c * 620) * (.4 + me.trust / 90) }];
  rows.forEach(function (r) { r.v = Math.round(r.v * E.diff(S).money * G.mod(S, 'me', 'income') * G.mod(S, 'me', 'income.' + r.id)); });
  rows.push({ id: 'org', name: 'Издръжка на структурите', v: -Math.round(org * 170) });
  G.emit('income', S, rows); return rows; /* модулите добавят редове: екип, реклами, субсидия */
};
/* ---- Край на седмицата ---- */
E.endWeek = function (S) {
  if (S.phase !== 'campaign') return 'Не е кампания.'; if (S.queue.length) return 'Има нерешена ситуация.';
  E.mark(S, 'other'); G.emit('weekEnd', S); E.mark(S, 'other');
  E.income(S).forEach(function (r) { if (r.v < 0) { S.money += r.v; S.spent -= r.v; } else S.money += r.v; }); S.money = Math.round(S.money);
  if (S.money < 0) { var deep = G.clamp(-S.money / 30000, 0, 1); G.fx.apply(S, { trust: -1 - 2 * deep, unity: -2 - 2 * deep }); E.log(S, 'wallet', 'Касата е на минус. Доставчиците си искат парите, а екипът се тревожи.', 'down'); E.mark(S, 'cash'); }
  /* топене и инерция */
  var dec = R.DECAY; G.REGIONS.forEach(function (r) { G.GROUPS.forEach(function (g) { var c = S.att[r.id][g.id]; for (var p in c) c[p] = Math.round(c[p] * (p === 'me' ? 1 - (1 - dec) * (1 - R.ORG_KEEP * (S.parties.me.org[r.id] || 0)) : dec) * 100) / 100; }); });
  S.order.forEach(function (p) { var q = S.parties[p]; q.momentum *= .7; if (p === 'me' && q.trust < 40) q.trust += (40 - q.trust) * .08; /* хората забравят бавно, но забравят */ q.ent += (50 - q.ent) * .06; q.unity += (62 - q.unity) * .03; });
  E.mark(S, 'melt');
  for (var i in S.salience) S.salience[i] += (1 - S.salience[i]) * .12;
  E.mark(S, 'topics');
  S.risk = Math.max(0, S.risk - 1.5); S.energy = G.clamp(S.energy + 22 * G.mod(S, 'me', 'energy.rest'), 0, 100);
  S.infl = G.clamp(S.infl + 3 * G.mod(S, 'me', 'infl.gain'), 0, 200); S.xp += Math.round(10 * G.mod(S, 'me', 'xp.gain'));
  S.week++; S.used = {}; S.apMax = Math.round(R.AP + (G.mod(S, 'me', 'ap') - 1) * R.AP); S.ap = S.apMax;
  E.snapshot(S);
  if (S.week > S.weeks) { E.setPhase(S, 'election'); return true; }
  G.emit('weekStart', S); return true;
};
/* ---- Равносметка на седмицата: S.m.week = {w, a, b, notes}. est е оценка на щаба, не истинският дял ---- */
function weekSnap(S) { var me = S.parties.me, o = 0, k, est = M0(S); for (k in me.org) o += me.org[k]; return { money: S.money, trust: Math.round(me.trust), unity: Math.round(me.unity), ent: Math.round(me.ent), org: o, est: est }; }
/* истинският дял от последната снимка плюс постоянна грешка на щаба за цялата кампания: така разликата по седмици е вярна */
function M0(S) { var h = S.hist[S.hist.length - 1]; return Math.round(Math.max(.1, h.s.me + (S.m.estBias || 0)) * 10) / 10; }
G.on('weekEnd', function (S) { if (!S.m.week || S.m.week.c !== S.cycle) { S.m.estBias = Math.round(G.gauss(S) * 6) / 10; } S.m.weekA = S.m.week && S.m.week.c === S.cycle ? S.m.week.b : null; S.m.weekN = S.week; }, -200);
G.on('weekStart', function (S) { if (S.week < 2 || S.m.weekN !== S.week - 1) return; var b = weekSnap(S), n = S.log.filter(function (l) { return l.c === S.cycle && l.w === S.m.weekN && l.k; }).slice(0, 5).map(function (l) { return { i: l.i, t: l.t, k: l.k }; }); var hh = S.hist, d1 = hh.length > 1 && hh[hh.length - 2].c === S.cycle ? hh[hh.length - 1].s.me - hh[hh.length - 2].s.me : 0; S.m.week = { c: S.cycle, w: S.m.weekN, a: S.m.weekA || (hh.length > 1 ? Object.assign({}, b, { est: Math.round((b.est - d1) * 10) / 10, first: 1 }) : null), b: b, notes: n, d: Math.round((S.m.weekA ? b.est - S.m.weekA.est : d1) * 10) / 10, by: (S.m.swung || {}).by || {} }; delete S.m.weekA; }, 95);
G.on('weekStart', function (S) { E.mark(S, 'event'); }, 900);
E.setPhase = function (S, ph) { S.phase = ph; S.queue = []; G.emit('phase', S, ph); };

/* ---- Основни действия ---- */
function pop(S, rid, k) { var r = G.region(rid), o = {}; G.GROUPS.forEach(function (g) { if (r.mix[g.id] > .02) o[g.id] = k * (G.IDEALS[g.id] ? 1 : 1); }); return o; }
var A = G.Actions.define, eff = function (S, key, ctx) { return G.Actions.form(S) * G.mod(S, 'me', key, ctx); };
/* митинг: сила 1,7 + 0,35 на ниво + случай от −0,4 до +0,9; над 2 вдига ентусиазма */
var RL = [-.4, .9], TER = R.TERRAIN;
var RN = .09; function everywhere(k) { var o = {}; G.GROUPS.forEach(function (g) { o[g.id] = k; }); return o; }
function tired(n) { return Math.pow(.6, n); } /* новината за третия митинг тази седмица вече не е новина */
function rallyK(S, t) { return 1.7 + .35 * (S.parties.me.org[t] || 0); }
A({ id: 'rally', name: 'Митинг', cat: 'field', icon: 'megaphone', target: 'region', desc: 'Вдига подкрепата в района, ентусиазма и по малко подкрепата в цялата страна: пълният площад влиза в новините. Повече структури означават по-пълен площад.',
  cost: function (S, t) { return { ap: 2, energy: 16, money: +t === 32 ? 9000 : t ? 2500 + 500 * G.region(t).seats : 5000 }; },
  preview: function (S, t) { var k = rallyK(S, t), f = eff(S, 'act.rally', { region: t }); return { groups: pop(S, t, (k + (RL[0] + RL[1]) / 2) * f * TER), echo: RN * (k + (RL[0] + RL[1]) / 2) * f * tired(S.used.rally || 0), momentum: G.People && G.People.has(S, 'tribune') && !S.used.rally ? .5 : 0, note: S.used.rally ? 'Вторият и третият митинг в една седмица влизат по-слабо в новините.' : '', ent: Math.round(20 * tired(S.used.rally || 0) * G.clamp((RL[1] - 2 + k) / (RL[1] - RL[0]), 0, 1)) / 10, range: [Math.round((k + RL[0]) * f * TER * 10) / 10, Math.round((k + RL[1]) * f * TER * 10) / 10] }; },
  run: function (S, t) { var k = rallyK(S, t) + G.range(S, RL[0], RL[1]), f = k * eff(S, 'act.rally', { region: t });
    var tr = tired((S.used.rally || 1) - 1); G.fx.apply(S, { groups: everywhere(RN * f * tr) }); /* отзвукът в новините */
    return { text: 'Митинг: ' + G.region(t).name + '. ' + (k > 2.8 ? 'Площадът е пълен.' : k > 2 ? 'Добра посещаемост.' : 'Дойдоха малко хора, но им остана време за въпроси.'), fx: { groups: pop(S, t, f * TER), regions: [t], ent: Math.round((k > 2 ? 3 : 1) * tr * 10) / 10, xp: 3 }, tone: k > 2 ? 'up' : '' }; } });
A({ id: 'doors', name: 'От врата на врата', cat: 'field', icon: 'door-open', target: 'region', desc: 'Бавно, евтино и трайно. Работи най-добре там, където имаш структура.',
  cost: { ap: 1, energy: 9, money: 600 },
  preview: function (S, t) { return { groups: pop(S, t, TER * (1 + .22 * (S.parties.me.org[t] || 0)) * eff(S, 'act.doors', { region: t })) }; },
  run: function (S, t) { return { text: 'Доброволците обикалят: ' + G.region(t).name + '.', fx: { groups: pop(S, t, TER * (1 + .22 * (S.parties.me.org[t] || 0)) * eff(S, 'act.doors', { region: t })), regions: [t], xp: 2, trust: G.chance(S, .3) ? 1 : 0 } }; } });
A({ id: 'org', name: 'Изграждане на структура', cat: 'field', icon: 'network', target: 'region', desc: 'Клуб, координатор и доброволци. Постоянен плюс в района, по-силни митинги и по-дълготраен ефект от всичко направено там.',
  cost: function (S, t) { return { ap: 1, energy: 4, money: 3000 + 2200 * (t ? (S.parties.me.org[t] || 0) : 0) + (+t === 32 ? 2500 : t ? 220 * G.region(t).seats : 0) }; },
  can: function (S, t) { return t && (S.parties.me.org[t] || 0) >= 5 ? 'Структурата е на най-високо ниво.' : true; },
  preview: function (S, t) { return (S.parties.me.org[t] || 0) >= 5 ? 'Най-високо ниво' : 'Ниво ' + ((S.parties.me.org[t] || 0) + 1) + ' от 5'; },
  run: function (S, t) { var o = {}; o[t] = 1; return { text: 'Нова структура: ' + G.region(t).name + ', ниво ' + ((S.parties.me.org[t] || 0) + 1) + '.', fx: { org: o, xp: 2 }, tone: 'up' }; } });
A({ id: 'gotv', name: 'Извеждане на вота', cat: 'field', icon: 'vote', target: 'region', desc: 'Списъци, телефони и транспорт до секциите. Умножава гласовете, които вече имаш. Само в последните четири седмици.',
  cost: { ap: 1, energy: 7, money: 4000 }, can: function (S, t) { return !E.isOfficial(S) ? 'Започва в последните четири седмици.' : t && !(S.parties.me.org[t] > 0) ? 'Трябва структура в района.' : true; },
  preview: function (S, t) { return 'Гласове в района: +' + Math.round((R.GOTV + R.GOTV_ORG * (S.parties.me.org[t] || 0)) * eff(S, 'act.gotv', { region: t })) + '%'; },
  run: function (S, t) { var o = {}; o[t] = (R.GOTV + R.GOTV_ORG * (S.parties.me.org[t] || 0)) * eff(S, 'act.gotv', { region: t }); return { text: 'Извеждане на вота: ' + G.region(t).name + '.', fx: { gotv: o, xp: 2 }, tone: 'up' }; } });
/* Умора от срещи: S.m.meets = {група: брой}. Втора среща поред дава две трети, после все по-малко; забравя се с 30% на седмица */
E.meetK = function (S, g) { var m = S.m.meets || {}, all = 0; for (var k in m) all += m[k]; return 1 / (1 + .5 * (m[g] || 0) + .1 * (all - (m[g] || 0))); };
G.on('weekEnd', function (S) { var m = S.m.meets; for (var k in m || {}) { m[k] = Math.round(m[k] * 70) / 100; if (m[k] < .1) delete m[k]; } }, 900);
function meetNote(S, t) { var k = Math.round(100 * E.meetK(S, t)); return k > 95 ? '' : (S.m.meets || {})[t] > .4 ? 'Наскоро сте се виждали, затова ефектът е само ' + k + '% от обичайния. Възстановява се за няколко седмици.' : 'Много срещи напоследък: ефектът е ' + k + '% от пълния.'; }
A({ id: 'meet', name: 'Среща с група', cat: 'field', icon: 'users-round', target: 'group', desc: 'Затворена среща с представители на една група в цялата страна. Честите срещи губят сила.',
  cost: { ap: 1, energy: 8, money: 1500 }, perWeek: 2,
  preview: function (S, t) { var o = {}; o[t] = 1.5 * E.meetK(S, t) * eff(S, 'act.meet', { group: t }); return { groups: o, note: meetNote(S, t) }; },
  run: function (S, t) { var o = {}; o[t] = 1.5 * E.meetK(S, t) * eff(S, 'act.meet', { group: t }) * G.range(S, .7, 1.3); var m = S.m.meets = S.m.meets || {}; m[t] = (m[t] || 0) + 1; return { text: 'Среща: ' + G.byId(G.GROUPS, t).name + '.', fx: { groups: o, xp: 3 } }; } });
/* всяка скорошна вечер сваля следващата с 12%, а седмица почивка връща едно ниво */
function fundTired(S) { var z = G.m(S, 'fund', { w: 0, n: 0 }); return S.week < z.w ? 0 : Math.max(0, z.n - (S.week - z.w)); }
function fundBase(S, done) { return (7000 + 260 * S.parties.me.trust) * E.diff(S).money * Math.pow(.88, fundTired(S)) * G.clamp(1 - (S.money + G.Res.kept(S) - 60000) / 350000, .3, 1) * ((S.used.fund || 0) > (done ? 1 : 0) ? .6 : 1) * eff(S, 'act.fund'); }
A({ id: 'fund', name: 'Вечер за дарители', cat: 'money', icon: 'hand-coins', target: 'none', desc: 'Законни дарения от граждани, вписани в регистъра. Колкото повече ти вярват, толкова повече дават. Честите вечери носят по-малко, а при пълна каса хората дават по-малко.',
  cost: { ap: 1, energy: 8 }, perWeek: 2, info: function (S) { var b = fundBase(S); return 'Очаквани дарения: ' + G.eur(Math.round(b * .75 / 500) * 500) + ' – ' + G.eur(Math.round(b * 1.3 / 500) * 500) + '.'; },
  run: function (S) { var n = Math.round(fundBase(S, 1) * G.range(S, .75, 1.3)), z = G.m(S, 'fund', { w: 0, n: 0 }); z.n = fundTired(S) + 1; z.w = S.week; return { text: 'Дарителска вечер: ' + G.eur(n) + '.', fx: { money: n, groups: { business: .3 }, xp: 2 }, tone: 'up' }; } });
A({ id: 'rest', name: 'Почивен ден', cat: 'party', icon: 'battery-charging', target: 'none', desc: 'Лидерът спи, чете и си спомня защо е започнал.', cost: { ap: 1 }, perWeek: 2,
  run: function () { return { text: 'Почивен ден за лидера.', fx: { energy: 26 } }; } });
A({ id: 'team', name: 'Събрание на партията', cat: 'party', icon: 'messages-square', target: 'none', desc: 'Изслушваш хората си. Вдига единството и ентусиазма.', cost: { ap: 1, energy: 6 }, perWeek: 1,
  run: function (S) { return { text: 'Събрание на партията: изслуша хората си.', fx: { unity: 7, ent: 4, xp: 2 } }; } });
})();
