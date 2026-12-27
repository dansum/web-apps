/* Двигател на събитията: 94-те ситуации (адаптирани), верижни истории, условия, скандали, обещания и седмични новини. Без DOM. */
(function () {
'use strict';
var X = G.Events = {}, C = G.Crises, KE = .25, KT = .35, KTN = .6, KX = .5; /* мащаб: групи, спечелено и изгубено доверие, компас */

/* ---- Адаптер. id: [тема, посока по темата за опции 1–3, разочаровани (4 опции), чужбина (4 опции)] в мащаба на старата игра ---- */
var META = {
  presser: ['welfare', [0, 1, 0], [1, 1, 0, -1]], logo: [null], youthwing: [null, 0, [1, 0, -2, -1]], nightbus: ['local'], donation: ['justice', [1, 0, -1], [5, 1, -5, 0], [3, 0, -3, 0]],
  teachers: ['edu', [1, 0, -1]], farmers: ['local', [1, 0, -1], [2, 1, -2, -1]], river: ['green', [1, 0, -1]], quorum: ['justice', 0, [4, 1, -4, -2]], tiktok: [null, 0, [1, 0, 2, -2]],
  maternity: ['health', [1, 0, 0], [3, 0, -3, -2]], phones: ['edu'], budget: ['edu', [1, 0, 0]], fakenews: ['justice', 0, [3, 0, 2, -3], [2, 0, 0, -2]], kufte: ['local'], referendum: ['edu', 0, [2, 3, -3, -2]],
  debate: [null, 0, [2, 3, 2, -2]], campaign: [null, 0, [-2, 4, 0, 1], [0, -2, 3, 0]], coalitiontalk: [null, 0, [-3, 3, 1, 0]], viral: ['digital', 0, [2, 0, 0, -3], [2, 0, 1, -2]],
  sandwich: ['justice', [1, 0, 0], [4, -2, 1, -1]], flood: ['local', 0, [4, 1, -5, -3]], buskers: [null], participatory: ['local', 0, [3, 0, -3, -1]], curfew: ['order', [1, -1, 0]], rents: ['welfare', [1, 0, -1], [2, 1, -2, -1]],
  cameras: ['order', [1, -1, 0]], energydrinks: ['health'], leak: ['justice', 0, [3, -3, 0, -3]], premier: [null, 0, [2, -1, 2, -2], [2, 0, 1, -1]], greenpass: ['health'],
  sevenelections: [null, 0, [3, 0, -5, -2], [2, 1, -3, -1]], machines: ['digital', [1, 0, -1], [1, 0, 1, -1], [4, 2, -6, -1]], local2023: ['local', 0, [1, -1, 1, -1]], cvm: ['justice', [1, -1, 1], [2, -2, 1, -1], [3, -2, 3, -1]],
  gas2022: ['europe', [1, -1, 0], [0, 1, -2, -1]], refugees: ['europe', [0, 1, -1], [-2, -1, 1, 0], [0, 3, -2, -1]], recoveryplan: ['europe', [1, 0, -1], [0, 0, 0, 0], [2, 0, -2, -1]], grain: ['local', [1, 0, -1], [1, 0, -1, -1]],
  flood2023: ['local', 0, [1, 4, -1, -2]], miners: ['green', [-1, 0, 1]], oilderogation: ['green', [1, 0, -1]], euro: ['europe', [1, 1, -1], [-2, -1, 3, -1], [5, 4, -5, -1]], sofiawaste: ['local', 0, [1, -2, 3, -3]],
  water2025: ['local', [1, 0, 0], [2, -2, 2, -3]], novote2022: [null, 0, [2, -1, -2, -2]], caretaker: [null], rotation: [null, 0, [-3, 3, 0, -1]], schengen: ['europe', [1, 0, -1], [0, 0, 0, 0], [6, -1, -5, -2]],
  budget2026: ['tax', [1, 0, -1], [3, 0, -4, -1], [2, 0, -2, 0]], dogs: ['local'], parking: ['local'], fireworks: ['order', [1, 0, -1]], aischool: ['edu'], transportstrike: ['local'], battery: ['green', [-1, 0, 1]], schoolsport: ['edu'],
  nightlife: ['order', [1, 0, -1]], betting: ['health'], schoolbus: ['local', [1, 0, -1], [1, 0, -3, -2]], couriers: ['welfare', [1, 0, -1], [1, 1, -2, -1]], tablets: ['digital', [1, 0, -1]], hospital: ['health', [-1, 1, 0]],
  firstjob: ['edu', 0, [2, 0, 1, -2], [2, 1, 0, -1]], blogger: ['justice', 0, [4, -2, -5, -3], [2, -1, -3, -1]], onlineschool: ['edu'], vatbread: ['tax', [1, 0, -1], [2, 1, -2, -1]], pensions2022: ['welfare', [1, 0, -1]],
  minwage: ['welfare', [1, 0, -1], [2, -1, -2, -1]], fires2024: ['local', [1, 0, 0], [1, 0, -1, -2]], macedonia: ['europe', [1, -1, 0], [-1, 1, 0, 0], [3, -2, 0, -1]], ukraineaid: ['europe', [1, -1, 0], [-1, 1, 1, -1], [2, -2, 0, -1]],
  prosecutor: ['justice', [1, -1, 1], [3, -2, 3, -2], [4, -3, 3, -1]], nobudget: ['tax', 0, [0, 1, -1, -1]], eurorefendum: ['europe', [1, -1, 0], [-3, 3, 1, -1], [3, -3, 1, 0]], presidentresigns: [null], socialmedia16: ['order', [1, -1, 0]],
  gamblingads: ['health'], budgetjuly: ['welfare', [-1, 1, 0], [0, 0, 3, -1]], bezmer: ['europe', [1, -1, 0], [-1, 1, 0, -1], [2, -2, 1, 0]], judicialcouncil: ['justice', [1, 0, -1], [-3, 2, 2, -2], [1, 2, -2, -1]], dronekardam: ['order', [1, 0, 0]],
  virtuesreligion: ['edu'], turnout2026: ['digital', [0, 1, 0], [-5, 1, 4, -2], [-3, 7, 0, -2]], admincuts: ['digital', [1, 0, -1], [2, 1, -2, -1]], bgwallet: ['digital', [1, 0, -1], 0, [5, 0, -3, -1]], onegate: ['digital', [1, 0, -1], [1, 0, -1, -1], [3, 1, -2, -1]],
  broadband: ['digital', [1, 0, -1], 0, [3, 1, -2, -1]], commercialcourt: ['justice', [1, 0, -1], [1, 0, -2, -1], [2, 1, -2, 0]], dual: ['edu', [-1, 1, 0]], industrialpark: ['local', [1, 0, 0], 0, [2, 1, 0, -1]], registers: ['digital', [1, 0, -1], [1, 0, -1, -1], [4, 1, -4, -1]],
  greyeconomy: ['tax', [0, 1, 0], [0, 1, -1, -1]], energyeff: ['green', [1, 0, 0]]
};
var TAG_ICON = { 'Първи дни': 'mic', 'Кампания': 'megaphone', 'Партията': 'users', 'Общината': 'building-2', 'Пари': 'hand-coins', 'Образование': 'graduation-cap', 'Земеделие': 'wheat', 'Околна среда': 'leaf', 'Парламент': 'landmark', 'Скандал': 'siren', 'Здраве': 'heart-pulse', 'Училище': 'book-open', 'Бюджет': 'pie-chart', 'Медии': 'newspaper', 'Демокрация': 'vote', 'Коалиции': 'handshake', 'Изборен ден': 'vote', 'Криза': 'triangle-alert', 'Ред и свобода': 'shield', 'Икономика': 'briefcase', 'Пандемия': 'heart-pulse', 'Избори': 'vote', 'Местни избори': 'building-2', 'Правосъдие': 'scale', 'Енергетика': 'zap', 'Война и хора': 'heart', 'Европейски пари': 'coins', 'Бедствие': 'waves', 'Инфраструктура': 'wrench', 'Конституция': 'scale', 'Европа': 'globe', 'Регионите': 'map-pinned', 'Институции': 'landmark', 'Млади хора': 'headphones', 'Сигурност': 'shield-alert', 'Съд': 'gavel', 'Технологии': 'smartphone', 'Държавата': 'landmark' };
var POOL = { early: [0, .38], mid: [.2, .85], late: [.62, 1] };
var GAIN = .6; /* общ регулатор на плюсовете от ситуации: пипай тук при балансиране */
var r1 = function (n) { return Math.round(n * 10) / 10; };

function adapt(e) {
  var m = META[e.id] || [null], s = { id: e.id, kind: 'news', w: POOL[e.pool], tag: e.tag, icon: TAG_ICON[e.tag] || 'newspaper', issue: m[0], head: e.headline, body: e.body, real: !!e.real, when: e.when, src: e.src || null };
  s.fact = (e.fact || '').replace(/^Какво стана наистина:\s*/, '').replace(/^Знаеш ли\?\s*/, ''); s.fact = s.fact.charAt(0).toUpperCase() + s.fact.slice(1);
  s.options = e.options.map(function (o, i) {
    var g = {}, k, fx = { groups: g };
    for (k in o.eff) if (o.eff[k]) g[k] = r1(o.eff[k] * KE);
    if (m[2] && m[2][i]) g.lost = r1(m[2][i] * KE);
    if (m[3] && m[3][i]) g.diaspora = r1(m[3][i] * KE);
    var tr = o.trust - (i < 3 && o.ax && X.lean ? X.lean[0] * o.ax[0] + X.lean[1] * o.ax[1] : 0), t = Math.round(tr * (tr > 0 ? KT : KTN)); if (t) fx.trust = t;
    if (o.ax && (o.ax[0] || o.ax[1])) fx.ax = [o.ax[0] * KX, o.ax[1] * KX];
    if (m[0]) { fx.sal = {}; fx.sal[m[0]] = i === 3 ? .1 : .3; }
    if (!Object.keys(g).some(function (x) { return g[x] < 0; }) && !(t < 0)) g.youth = -.6; /* и тишината има цена */
    var out = { label: o.label, fx: fx, result: o.result };
    if (m[1] && m[1][i]) { out.dir = {}; out.dir[m[0]] = m[1][i]; }
    return out;
  });
  return s;
}
X.all = {};
/* Доверието не бива да награждава възгледи: махаме частта, която идва само от посоката на отговора по компаса (най-малки квадрати) */
(function () { var o = [], a = 0, b = 0, d = 0, p = 0, q = 0, m = 0; (typeof EVENTS !== 'undefined' ? EVENTS : []).forEach(function (e) { e.options.forEach(function (x, i) { if (i < 3 && x.ax) o.push([x.ax[0], x.ax[1], x.trust]); }); }); o.forEach(function (x) { m += x[2] / o.length; });
  o.forEach(function (x) { var t = x[2] - m; a += x[0] * x[0]; b += x[0] * x[1]; d += x[1] * x[1]; p += x[0] * t; q += x[1] * t; }); var D = a * d - b * b; if (D) X.lean = [(p * d - q * b) / D, (q * a - p * b) / D]; })();
(typeof EVENTS !== 'undefined' ? EVENTS : []).forEach(function (e) { X.all[e.id] = adapt(e); });
Object.keys(C.list).forEach(function (id) { X.all[id] = C.list[id]; });
/* Доверието идва от това как решаваш, не от посоката: средното за двете страни на всяка тема се изравнява */
(function () {
  var D = {}, all = Object.keys(X.all).map(function (k) { return X.all[k]; });
  all.forEach(function (s) { if (s.topic) return; (s.options || []).forEach(function (o) { for (var k in o.dir || {}) { if (!o.dir[k]) continue; var d = D[k] = D[k] || { '1': [0, 0], '-1': [0, 0] }, z = d[o.dir[k] > 0 ? 1 : -1]; z[0] += (o.fx && o.fx.trust) || 0; z[1]++; } }); });
  all.forEach(function (s) { if (s.topic) return; (s.options || []).forEach(function (o) { var x = 0, n = 0; for (var k in o.dir || {}) { var d = D[k]; if (!o.dir[k] || !d || !d[1][1] || !d[-1][1]) continue; var a = d[1][0] / d[1][1], b = d[-1][0] / d[-1][1]; x += ((o.dir[k] > 0 ? a : b) - (a + b) / 2); n++; } if (!n || !o.fx) return; var t = Math.round(((o.fx.trust || 0) - x / n) * 2) / 2; if (t) o.fx.trust = t; else delete o.fx.trust; }); });
})();
X.get = function (id) { return X.all[id]; };
/* Други модули могат да добавят своя ситуация в същия формат като crises.js */
X.define = function (id, s) { if (!s.kind) s.kind = 'extern'; X.all[id] = C.add(id, s); return X.all[id]; };

/* ---- състояние ---- */
function M(S) { return G.m(S, 'events', { seen: {}, turn: 0, sched: [], promises: [], hist: [], chains: {}, news: [], newsSeen: {}, last: 0, lastCond: -9, lastScandal: -9, acts: [] }); }
G.on('newGame', function (S) { M(S); });

/* ---- текст и ефекти в контекста на историята ---- */
X.text = function (S, str, c) {
  c = c || {};
  return String(str).replace(/\{deficit\}/g, function () { return G.pct(Math.max(0, G.Economy.planDeficit(S))); }).replace(/\{region\}/g, c.r ? G.region(c.r).name : 'страната').replace(/„\{rival\}“/g, c.v && S.parties[c.v] ? '„' + S.parties[c.v].name + '“' : 'съперник').replace(/\{rival\}/g, c.v && S.parties[c.v] ? S.parties[c.v].name : 'съперник').replace(/\{party\}/g, S.parties.me.name).replace(/\{promise\}/g, c.p || '').replace(/„„/g, '„').replace(/““/g, '“');
};
function subst(v, c) { return v === '$r' ? c.r : v === '$v' ? c.v : v; }
/* Ефектът с истинските райони, съперници и модификатори. Това се показва и това се прилага. */
X.resolve = function (S, fx, c) {
  c = c || {}; var o = {}, k, j;
  for (k in fx) o[k] = fx[k] && typeof fx[k] === 'object' ? G.clone(fx[k]) : fx[k];
  if (o.local) { if (c.r) { o.local = Math.round(o.local * (o.local < 0 ? G.mod(S, 'me', 'event.loss') : 1) * 10) / 10; o.localIn = c.r; } else delete o.local; } /* само в района на историята */
  if (o.regions) { o.regions = o.regions.map(function (x) { return subst(x, c); }).filter(Boolean); if (!o.regions.length) delete o.regions; }
  ['org', 'rel', 'rivals'].forEach(function (key) { if (!o[key]) return; var n = {}; for (j in o[key]) { var t = subst(j, c); if (t) n[t] = o[key][j]; } o[key] = n; });
  var loss = G.mod(S, 'me', 'event.loss');
  for (k in o.groups || {}) if (o.groups[k] > 0) o.groups[k] = Math.round(o.groups[k] * GAIN * 100) / 100; else o.groups[k] = Math.round(o.groups[k] * loss * 100) / 100;
  if (o.trust > 0 && S.parties.me.trust > 60) o.trust = Math.round(o.trust * G.clamp(1 - (S.parties.me.trust - 60) / 45, .2, 1) * 10) / 10; /* високото доверие расте трудно */
  if (o.risk > 0) o.risk = Math.round(o.risk * G.mod(S, 'me', 'risk.gain'));
  return o;
};
/* Съгласие с програмата: +1 в духа ѝ, −1 противоречи, 0 няма позиция */
X.fit = function (S, o) { for (var k in o.dir || {}) { var v = S.parties.me.issues[k] || 0; if (Math.abs(v) >= .75) return v * o.dir[k] > 0 ? 1 : -1; } return 0; };
var FIT = { '1': { trust: .5, ent: 1 }, '-1': { trust: -2, groups: { lost: -1 } } };
function merge(a, b) { var o = G.clone(a), k, j; for (k in b) { if (typeof b[k] === 'number') o[k] = (o[k] || 0) + b[k]; else { o[k] = o[k] || {}; for (j in b[k]) o[k][j] = (o[k][j] || 0) + b[k][j]; } } return o; }
function full(S, o, fx, c) { var f = X.fit(S, o); return X.resolve(S, f ? merge(fx, FIT[f]) : fx, c); }

function skillName(id) { var P = G.People, l = P && (P.SKILLS || P.skills || P.Skills), s = Array.isArray(l) ? G.byId(l, id) : null; return s ? s.name : id; }
/* true или причина, поради която опцията е заключена */
X.can = function (S, o, c) {
  var n = o.need || {}, me = S.parties.me, m = Math.max(n.money || 0, o.fx.money < 0 ? -o.fx.money : 0), inf = Math.max(n.infl || 0, o.fx.infl < 0 ? -o.fx.infl : 0);
  if (m && S.money < m) return 'Трябват ' + G.eur(m) + ', в касата има ' + G.eur(S.money) + '.';
  if (inf && S.infl < inf) return 'Трябва влияние ' + inf + ', имаш ' + Math.floor(S.infl) + '.';
  if (n.trust && me.trust < n.trust) return 'Трябва доверие ' + n.trust + ', имаш ' + Math.round(me.trust) + '.';
  if (n.unity && me.unity < n.unity) return 'Трябва единство ' + n.unity + ', имаш ' + Math.round(me.unity) + '.';
  if (n.energy && S.energy < n.energy) return 'Трябва енергия ' + n.energy + ', имаш ' + Math.round(S.energy) + '.';
  if (n.org && c && c.r && (me.org[c.r] || 0) < n.org) return 'Трябва структура от ниво ' + n.org + ' в район ' + G.region(c.r).name + '.';
  if (n.intel && !(c && c.v && (((S.m.rivals || {}).intel || {})[c.v] || {}).lvl >= n.intel)) return 'Нямаш досие за ' + (c && c.v ? '„' + S.parties[c.v].name + '“' : 'този съперник') + '.';
  if (n.skill) { var sk = (S.m.people && S.m.people.skills) || {}, any = [].concat(n.skill); if (!any.some(function (x) { return sk[x]; })) return 'Трябва умение „' + skillName(any[0]) + '“.'; }
  return true;
};
/* Причините за всички опции. Ако всичко е заключено, последната се отваря: сцената винаги има изход. */
X.locks = function (S, item) { var a = X.get(item.id).options.map(function (o) { return X.can(S, o, item.c); }); if (a.every(function (x) { return x !== true; })) a[a.length - 1] = true; return a; };
X.chance = function (S, o, c) { return o.p === undefined ? 1 : G.clamp(typeof o.p === 'function' ? o.p(S, c) : o.p, .05, .95); };
/* Посока на ефектите преди избора, без точни числа. Цената в пари и влияние е точна. */
X.fxOf = function (S, o, c) { return full(S, o, o.fx, c); };
X.preview = function (S, o, c) {
  var fx = full(S, o, o.fx, c), out = { up: [], down: [], cost: [], gain: [], fit: X.fit(S, o), p: o.p === undefined ? null : X.chance(S, o, c), region: fx.regions ? fx.regions[0] : null, next: !!(o.next || (o.lose && o.lose.next)), prom: !!o.prom };
  Object.keys(fx.groups || {}).sort(function (a, b) { return Math.abs(fx.groups[b]) - Math.abs(fx.groups[a]); }).forEach(function (g) { var v = fx.groups[g]; if (Math.abs(v) >= .2) (v > 0 ? out.up : out.down).push({ g: g, big: Math.abs(v) >= 1.6 }); });
  if (fx.money < 0) out.cost.push({ icon: 'wallet', t: G.eur(-fx.money) }); if (fx.infl < 0) out.cost.push({ icon: 'key-round', t: G.pl(-fx.infl, 'точка влияние', 'точки влияние') });
  if (fx.energy < 0) out.cost.push({ icon: 'battery-medium', t: Math.round(-fx.energy) + ' енергия' });
  [['money', 'Пари', 'wallet'], ['infl', 'Влияние', 'key-round'], ['trust', 'Доверие', 'shield-check'], ['unity', 'Единство', 'users'], ['ent', 'Ентусиазъм', 'flame'], ['momentum', 'Инерция', 'trending-up'], ['energy', 'Енергия', 'battery-medium']].forEach(function (x) {
    var v = fx[x[0]]; if (v > 0) out.gain.push({ icon: x[2], t: x[1], up: true }); else if (v < 0 && ['money', 'infl', 'energy'].indexOf(x[0]) < 0) out.gain.push({ icon: x[2], t: x[1], up: false }); });
  if (fx.local) out.gain.unshift({ icon: 'map-pinned', t: 'Район ' + G.region(fx.localIn).name, up: fx.local > 0 });
  if (fx.risk) out.gain.push({ icon: 'siren', t: 'Риск от скандал', up: fx.risk > 0, bad: fx.risk > 0 });
  for (var k in fx.rel || {}) out.gain.push({ icon: 'handshake', t: 'Отношения с „' + S.parties[k].name + '“', up: fx.rel[k] > 0 });
  return out;
};

/* ---- истории ---- */
function chainOf(S, s, c) {
  if (!s.chain) return null; var m = M(S), h = m.chains[s.chain];
  if (s.kind === 'start' || !h) h = m.chains[s.chain] = { id: s.chain, c: S.cycle, w: S.week, state: 'open', ctx: c, steps: [], next: null };
  return h;
}
function follow(S, next, c, chain) {
  var m = M(S), a = next[1] || 1, b = next[2] || a, w = G.int(S, a, b), left = S.phase === 'campaign' ? S.weeks - S.week : 99;
  if (left < a) return false; w = Math.min(w, left);
  m.sched.push({ id: next[0], due: m.turn + w, c: c || {} });
  if (chain) { chain.next = { id: next[0], from: S.week + a, to: Math.min(S.week + b, S.weeks) }; }
  return true;
}
/* Прилага избора и връща { text, chips, won, p } */
X.choose = function (S, item, i) {
  var s = X.get(item.id), o = s.options[i], c = item.c || {}, m = M(S), ok = X.locks(S, item)[i]; if (ok !== true) return { error: ok };
  var p = X.chance(S, o, c), won = o.p === undefined ? null : G.chance(S, p), br = won === false ? o.lose : o, fx = full(S, o, br.fx, c), me = S.parties.me;
  var before = { t: me.trust, u: me.unity, k: S.risk }, shown = G.clone(fx), gain = G.Engine.diff(S).gain;
  G.fx.apply(S, fx, { src: 'event:' + s.id });
  if (fx.local) { var lg = {}; G.GROUPS.forEach(function (x) { lg[x.id] = fx.local; }); G.fx.apply(S, { groups: lg, regions: [fx.localIn] }); }
  if (shown.trust) shown.trust = Math.round(me.trust - before.t); if (shown.unity) shown.unity = Math.round(me.unity - before.u); if (shown.risk) shown.risk = Math.round(S.risk - before.k);
  for (var g in shown.groups || {}) if (shown.groups[g] > 0) shown.groups[g] = r1(shown.groups[g] * gain * G.mod(S, 'me', 'group.' + g));
  var chips = G.fx.list(S, shown); if (shown.org) for (var r in shown.org) chips.push({ icon: 'network', label: 'Структура: ' + G.region(r).name, val: G.sign(shown.org[r]), tone: 'up' });
  if (fx.local) chips.unshift({ icon: 'map-pinned', label: 'Район ' + G.region(fx.localIn).name, val: G.sign(fx.local * (fx.local > 0 ? gain : 1), 1), tone: fx.local > 0 ? 'up' : 'down' });
  var text = X.text(S, br.result, c), ch = chainOf(S, s, c), nx = br.next !== undefined ? br.next : (won === false ? null : o.next), promised = null;
  if (ch) { ch.next = null; ch.steps.push({ w: S.week, head: X.text(S, s.head, c), choice: X.text(S, o.label, c) }); }
  if (nx) { if (!follow(S, nx, c, ch) && ch) { ch.state = 'cut'; } } else if (ch) ch.state = 'closed';
  if (o.prom && won !== false) { var q = o.prom, ck = G.clone(q.check); if (ck.region) ck.region = subst(ck.region, c); promised = X.promise(S, { id: s.id + ':' + S.cycle, text: X.text(S, q.text, c), due: S.week + q.weeks, check: ck }); }
  S.stats.decisions++; if (s.kind !== 'system') m.seen[s.id] = S.cycle;
  m.hist.unshift({ c: S.cycle, w: S.week, id: s.id, head: X.text(S, s.head, c), tag: s.tag, icon: s.icon, choice: X.text(S, o.label, c), text: text, won: won, chain: s.chain || null, up: chips.filter(function (x) { return x.tone === 'up'; }).length, down: chips.filter(function (x) { return x.tone === 'down'; }).length });
  if (m.hist.length > 90) m.hist.length = 90;
  G.Engine.log(S, s.icon || 'newspaper', X.text(S, s.head, c) + ' → ' + X.text(S, o.label, c) + '.');
  G.emit('eventChoice', S, { id: s.id, option: i, won: won });
  item.done = { i: i, won: won, p: p, text: text, chips: chips, fit: X.fit(S, o), next: !!nx && (!ch || ch.state === 'open'), prom: promised ? { text: promised.text, due: promised.due } : null, region: fx.regions ? fx.regions[0] : null };
  return item.done;
};

/* ---- публичен API ---- */
/* Поставя ситуация сега. c: {r: район, v: съперник, p: текст} */
X.push = function (S, id, c) { var s = X.get(id); if (!s) throw Error('няма ситуация ' + id); if (S.queue.some(function (q) { return q.type === 'situation' && q.id === id; })) return false; G.Engine.push(S, { type: 'situation', id: id, c: c || ctx(S, s) }); return true; };
X.schedule = function (S, id, afterWeeks, c) { if (!X.get(id)) throw Error('няма ситуация ' + id); M(S).sched.push({ id: id, due: M(S).turn + Math.max(1, afterWeeks || 1), c: c || null }); };
/* check: {k:'act',id,target?,n} | {k:'field',region,n} | {k:'org',region,level} | {k:'stance',issue,min?,max?} | {k:'issues',n} | {k:'money',min} | {k:'trust',min} | {k:'flag',flag} | {k:'noact',id} | {k:'riskmax',max} */
X.promise = function (S, p) { var m = M(S), q = { id: p.id, text: p.text, c: S.cycle, w: S.week, due: Math.min(p.due, S.weeks), check: p.check || null, n: 0, state: 'open', keep: p.keep || null };
  m.promises = m.promises.filter(function (x) { return !(x.id === p.id && x.state === 'open'); }); m.promises.push(q); return q; };
X.history = function (S) { return M(S).hist; };
X.promises = function (S) { return M(S).promises; };
X.news = function (S) { return M(S).news; };
X.chains = function (S) { var h = M(S).chains; return Object.keys(h).map(function (k) { return h[k]; }); };
/* Шанс скандал да излезе тази седмица, 0–1 */
X.scandalChance = function (S) { return G.clamp((S.risk - 18) / 170, 0, .5); };

X.progress = function (S, q) {
  var k = q.check || {}, me = S.parties.me, v, n;
  switch (k.k) {
    case 'act': case 'field': return { v: Math.min(q.n, k.n || 1), n: k.n || 1, ok: q.n >= (k.n || 1), early: true };
    case 'org': v = me.org[k.region] || 0; return { v: v, n: k.level, ok: v >= k.level, early: true };
    case 'stance': v = me.issues[k.issue] || 0; return { ok: (k.min === undefined || v >= k.min) && (k.max === undefined || v <= k.max) };
    case 'issues': n = G.ISSUE_IDS.filter(function (i) { return Math.abs(me.issues[i] || 0) >= 1; }).length; return { v: Math.min(n, k.n), n: k.n, ok: n >= k.n, early: true };
    case 'money': return { ok: S.money >= k.min }; case 'trust': return { ok: me.trust >= k.min };
    case 'flag': return { ok: !!S.flags[k.flag], early: true }; case 'noact': return { ok: !q.n }; case 'riskmax': return { ok: S.risk <= k.max };
  }
  return { ok: true };
};
function keep(S, q) { q.state = 'kept'; G.fx.apply(S, X.resolve(S, q.keep || { trust: 5, groups: { lost: 1.2 }, ent: 2, xp: 6 })); G.Engine.log(S, 'check', 'Изпълнено обещание: ' + q.text + '. Хората го забелязаха.', 'up'); }
G.on('afterAction', function (S, d) {
  var a = G.Actions.get(d.id), m = M(S);
  m.promises.forEach(function (q) { if (q.state !== 'open') return; var k = q.check || {};
    if (k.k === 'act' && k.id === d.id && (k.target === undefined || String(k.target) === String(d.target))) q.n++;
    if (k.k === 'field' && a && a.cat === 'field' && String(k.region) === String(d.target)) q.n++;
    if (k.k === 'noact' && (k.id === d.id || (a && k.id === a.cat))) q.n++;
    var p = X.progress(S, q); if (p.early && p.ok) keep(S, q); });
});
G.on('weekEnd', function (S) { M(S).promises.forEach(function (q) { if (q.state !== 'open' || S.week < q.due) return; var p = X.progress(S, q); if (p.ok) return keep(S, q);
  q.state = 'broken'; G.Engine.log(S, 'clock', 'Неизпълнено обещание: ' + q.text + '.', 'down');
  if (S.week < S.weeks) X.push(S, 'p_broken', { p: q.text }); else G.fx.apply(S, { trust: -4, groups: { lost: -1.5 } }); }); });

/* ---- избор на ситуации ---- */
function ctx(S, s) { var c = {}; if (s.region) c.r = s.region(S); if (s.rival) c.v = s.rival(S); return c; }
function inWindow(S, s) { var f = S.week / S.weeks; return !s.w || (f >= s.w[0] && f <= s.w[1]); }
function fresh(S, s) { return !M(S).seen[s.id]; }
function pool(S, fn) { return Object.keys(X.all).map(function (k) { return X.all[k]; }).filter(function (s) { return G.Realism.ok(S, s) && fn(s); }); }
/* Твърдения за страната в ситуациите: след управление важат само ако още са верни */
function now(S, id) { return G.Economy.state(S, id); }
function inHouse(S) { return S.cycle > 1 && !!((S.m.meta || {}).el || []).length && S.m.meta.el[S.m.meta.el.length - 1].seats > 0; }
var NEED = { quorum: inHouse, tiktok: inHouse, budgetjuly: function (S) { return S.cycle === 1 || now(S, 'bal') < -3; }, nobudget: function (S) { return S.cycle === 1; }, ec_freeze: function (S) { return now(S, 'infl') > 2.2; }, ec_euro: function (S) { return now(S, 'infl') > 2; }, onegate: function (S) { return now(S, 'admin') < 65; }, registers: function (S) { return now(S, 'admin') < 65; }, commercialcourt: function (S) { return now(S, 'inst') < 62; } };
function modeOk(S, s) { return s.kind !== 'news' ? S.mode !== 'real' : S.mode === 'real' ? s.real : S.mode === 'fiction' ? !s.real : true; }
function draw(S) {
  var ok = function (s) { return inWindow(S, s) && modeOk(S, s) && (!s.cond || s.cond(S)) && (!NEED[s.id] || NEED[s.id](S)); };
  var a = pool(S, function (s) { return (s.kind === 'news' || s.kind === 'solo') && ok(s) && fresh(S, s); });
  /* всичко ново е минало: връщат се най-старите, но не и видените в тази кампания */
  if (!a.length) a = pool(S, function (s) { return (s.kind === 'news' || s.kind === 'solo') && ok(s) && M(S).seen[s.id] < S.cycle; });
  return a.length ? G.weighted(S, a, function (s) { return (s.press ? 1.8 : s.kind === 'solo' ? 2.6 : 1) * (s.issue ? S.salience[s.issue] : 1); }) : null;
}
function put(S, s, c) { M(S).seen[s.id] = S.cycle; return X.push(S, s.id, c); }
function news(S) {
  var m = M(S), n = G.chance(S, .9) ? (G.chance(S, .3) ? 2 : 1) : 0;
  while (n--) { var i = C.news.map(function (_, k) { return k; }).filter(function (k) { return !m.newsSeen[k] && G.Realism.ok(S, C.news[k]) && (!C.news[k].c || C.news[k].c(S)); }); if (!i.length) { m.newsSeen = {}; continue; }
    var k = G.pick(S, i), x = C.news[k]; m.newsSeen[k] = 1; G.fx.apply(S, { sal: x.sal }); if (x.fx) G.fx.apply(S, x.fx);
    m.news.unshift({ c: S.cycle, w: S.week, text: x.text, icon: x.icon, sal: x.sal }); G.Engine.log(S, x.icon, x.text); }
  if (m.news.length > 40) m.news.length = 40;
}
/* „За час“: ситуациите за седмицата зависят само от числото на класа, за да могат групите да ги сравняват */
function sameWeek(S) {
  var sc = G.Meta && G.Meta.scenario ? G.Meta.scenario(S) : null; if (!sc || sc.id !== 'lesson' || S.cycle > 1) return false; var m = M(S), keep = S.rng, w;
  S.rng = (Math.imul(S.seed | 0, 7919) + 104729) | 0; var L = G.shuffle(S, pool(S, function (s) { return (s.kind === 'news' || s.kind === 'solo') && !s.cond && (!NEED[s.id] || NEED[s.id](S)) && modeOk(S, s); }).sort(function (a, b) { return a.id < b.id ? -1 : 1; })), n = [0, 1, 2, 2, 1, 1], at = 0;
  for (w = 1; w < S.week; w++) at += n[Math.min(w, 5)] - (w === 1 ? 1 : 0); if (S.week > 1) for (w = 0; w < n[Math.min(S.week, 5)]; w++) { var s = L[(at + w) % L.length]; S.rng = (Math.imul(S.seed | 0, 31) + at + w) | 0; put(S, s, ctx(S, s)); }
  S.rng = keep; m.last = S.queue.length; return true;
}
function week(S) {
  if (S.phase !== 'campaign') return; var m = M(S), n0 = S.queue.length, urgent = 0; m.turn++;
  if (sameWeek(S)) return;
  news(S);
  if (S.week === 1) { m.last = 0; return; } /* първата седмица е за щаба */
  /* 1. продължения с настъпил срок: най-много две */
  var due = m.sched.filter(function (x) { return x.due <= m.turn; }).slice(0, 2);
  due.forEach(function (x) { m.sched.splice(m.sched.indexOf(x), 1); var s = X.get(x.id); if (s) { X.push(S, x.id, x.c || ctx(S, s)); urgent++; } });
  var own = S.cycle === 1 && G.Editor && G.Editor.of(S); own = own && own.only; /* само ситуациите на автора */
  /* 2. скандал */
  if (m.turn - m.lastScandal > 2 && G.chance(S, X.scandalChance(S))) {
    var sev = S.risk > 65 ? 3 : S.risk > 38 ? 2 : 1, q = pool(S, function (s) { return s.kind === 'scandal' && s.sev === sev && m.seen[s.id] !== S.cycle; });
    if (!q.length) q = pool(S, function (s) { return s.kind === 'scandal' && s.sev <= sev && m.seen[s.id] !== S.cycle; });
    if (q.length) { put(S, G.pick(S, q)); m.lastScandal = m.turn; urgent++; }
  }
  /* 3. ритъм: средно около 1,2 сцени, най-много 3 заедно с чуждите */
  var want = G.weighted(S, [0, 1, 2, 3], function (k) { return [.12, .47, .34, .07][k]; }); if (m.last >= 3) want = Math.min(want, 1); if (m.last === 0) want = Math.max(want, 1);
  var room = Math.min(want - urgent, 3 - n0 - urgent);
  if (S.cycle === 1 && S.week <= 3 && S.m.meta && S.m.meta.ease) room = Math.min(room, S.week - 1 - n0 - urgent); /* постепенно начало: една ситуация във втората седмица, най-много две в третата */
  if (own) room = 0;
  if (S.week === 2 && S.cycle === 1 && S.mode !== 'real' && room > 0 && fresh(S, X.get('presser'))) { put(S, X.get('presser')); room--; }
  if (room > 0 && m.turn - m.lastCond > 1 && G.chance(S, .5)) {
    var cs = pool(S, function (s) { return s.kind === 'cond' && m.seen[s.id] !== S.cycle && s.cond(S); });
    if (cs.length) { put(S, G.weighted(S, cs, function (s) { return (s.weight || 1) * (m.seen[s.id] ? .3 : 1); })); m.lastCond = m.turn; room--; }
  }
  var open = X.chains(S).filter(function (h) { return h.state === 'open'; }).length;
  if (room > 0 && S.mode !== 'real' && open < 3 && G.chance(S, .42)) {
    var st = pool(S, function (s) { return s.kind === 'start' && fresh(S, s) && inWindow(S, s) && S.weeks - S.week >= s.len && (!s.cond || s.cond(S)); });
    if (st.length) { put(S, G.pick(S, st)); room--; }
  }
  if (own) room = 0;
  while (room-- > 0) { var d = draw(S); if (d) put(S, d); }
  m.last = S.queue.length;
}
G.on('weekStart', week, 50);
G.on('phase', function (S, ph) {
  var m = M(S); if (ph === 'campaign') { m.last = 0; m.lastCond = -9; return; }
  if (ph === 'election') { m.sched = []; X.chains(S).forEach(function (h) { if (h.state === 'open') { h.state = 'cut'; h.next = null; } }); m.promises.forEach(function (q) { if (q.state === 'open') q.state = 'lapsed'; }); m.promises = m.promises.slice(-20); }
});

/* ---- сцена и бот ---- */
/* Ботът държи на думата си, доколкото може */
G.bot = (G.bot || []).concat(function (S, skill) {
  if (S.phase !== 'campaign' || S.queue.length) return;
  M(S).promises.forEach(function (q) { var k = q.check || {}; if (q.state !== 'open' || S.queue.length || !G.chance(S, skill || 0)) return;
    var id = k.k === 'field' ? 'doors' : k.k === 'org' ? 'org' : k.k === 'act' ? k.id : null, a = id && G.Actions.get(id), t = k.region || k.target;
    if (a && !X.progress(S, q).ok && G.Actions.can(S, a, t) === true) G.Actions.run(S, id, t); });
});
var W = null;
function weights() { if (W) return W; W = { g: {}, r: {} }; var t = 0; G.REGIONS.forEach(function (r) { W.r[r.id] = 0; G.GROUPS.forEach(function (g) { var v = r.voters * r.mix[g.id] * r.tk * g.turn; W.g[g.id] = (W.g[g.id] || 0) + v; t += v; }); });
  G.REGIONS.forEach(function (r) { G.GROUPS.forEach(function (g) { W.r[r.id] += r.voters * r.mix[g.id] * r.tk * g.turn / t; }); }); for (var k in W.g) W.g[k] /= t; return W; }
/* Приблизителна стойност на ефект в национални точки */
X.value = function (S, fx) {
  var w = weights(), v = 0, k; for (k in fx.groups || {}) v += w.g[k] * fx.groups[k];
  if (fx.regions) v *= G.sum(fx.regions.map(function (r) { return w.r[r] || 0; }));
  v += (fx.trust || 0) * .1 + (fx.unity || 0) * .035 + (fx.ent || 0) * .03 + (fx.momentum || 0) * .25 + (fx.energy || 0) * (S.energy < 45 ? .035 : .012) + (fx.infl || 0) * .02 + (fx.money || 0) / (S.money < 20000 ? 25000 : 60000) - (fx.risk || 0) * (S.risk > 25 ? .04 : .02);
  if (fx.local) v += fx.local * (w.r[fx.localIn] || 0);
  for (k in fx.org || {}) v += .1 * fx.org[k]; return v;
};
G.scenes.situation = {
  title: function (S, it) { return X.text(S, X.get(it.id).head, it.c); }, icon: 'newspaper', cls: 'ev-scene',
  auto: function (S, it, skill) {
    if (it.done) return G.Engine.done(S);
    var s = X.get(it.id), lk = X.locks(S, it), a = s.options.map(function (o, i) { return i; }).filter(function (i) { return lk[i] === true; }), ch;
    if (G.chance(S, skill || 0)) { var best = -1e9; a.forEach(function (i) { var o = s.options[i], p = X.chance(S, o, it.c), v = X.value(S, full(S, o, o.fx, it.c)); if (o.lose) v = p * v + (1 - p) * X.value(S, full(S, o, o.lose.fx, it.c)); if (o.prom) v -= .25; if (v > best) { best = v; ch = i; } }); }
    else ch = G.pick(S, a);
    var r = X.choose(S, it, ch); if (r.error) throw Error(r.error); G.Engine.done(S);
  }
};
})();
