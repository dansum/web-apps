/* Предизборен дебат: тактическа игра с карти. Цялата логика е тук (без DOM). Интерфейсът е в js/ui/debate-ui.js.
   Ход: опонентът говори пръв, играчът избира една от четири готови реплики.
   G.Debate: create, legal, preview, face, advice, play, finish, best. Сцени: 'debateInvite' (покана) и 'debate'. */
(function () {
'use strict';
var D = G.Debate = {}, L = G.DebateLines, c = G.clamp, E = G.Engine;
D.OPP = 1; D.ROUNDS = 3; D.PER = 2; D.HAND = 4; D.PUSH = 1.6; D.VER = 2; /* кръгове, отговори в кръг, възможности за отговор, тежест на един отговор, вид на записа */

/* Видове отговори. fam: content (твоята позиция), press (слабата позиция на другия), style (само тон). cost: спокойствие.
   Кое кое оборва зависи само от семейството: доводът оборва стила, натискът оборва довода, стилът оборва натиска. */
D.EDGE = 1.27; D.WEAK = .81; /* предимство и слабост по основното правило */
D.BEATS = { content: 'style', press: 'content', style: 'press' };
D.TYPES = {
  fact:    { name: 'Факт', icon: 'bar-chart-3', fam: 'content', cost: 7, pow: 1, extra: 'Може да се повтори, без да омръзне бързо.' },
  story:   { name: 'Личен разказ', icon: 'heart', fam: 'content', cost: 7, pow: 1, extra: 'Най-силен пред групи, които още не са с теб.' },
  promise: { name: 'Конкретно обещание', icon: 'file-text', fam: 'content', cost: 8, pow: 1.02, extra: 'Второто обещание за вечерта вече сваля доверието.' },
  attack:  { name: 'Атака', icon: 'swords', fam: 'press', cost: 10, pow: 1.12, extra: 'Изнервя опонента, но разваля отношенията с партията му.' },
  trap:    { name: 'Капан', icon: 'crosshair', fam: 'press', cost: 12, pow: 1.2, extra: 'Неудобен въпрос. Ако успее, силно изнервя опонента.' },
  past:    { name: 'Препратка към миналото', icon: 'history', fam: 'press', cost: 8, pow: 1.08, extra: 'По-силна е, ако имаш досие за опонента.' },
  counter: { name: 'Контра', icon: 'shield', fam: 'style', cost: 8, pow: 1.2, extra: 'Връщаш нападката. Появява се само когато те нападат.' },
  humor:   { name: 'Хумор', icon: 'laugh', fam: 'style', cost: 5, pow: 1.12, extra: 'Не уморява, но има малък риск никой да не се засмее.' },
  calm:    { name: 'Спокойствие', icon: 'waves', fam: 'style', cost: -20, pow: .95, extra: 'Връща ти спокойствието.' },
  talk:    { name: 'Общи приказки', icon: 'wind', fam: 'style', cost: -6, pow: .35, extra: 'Празни думи с малък ефект. С подготовка се появяват по-рядко.' }
};
D.FAMS = { content: { name: 'Довод', does: 'убеждава', icon: 'book-open' }, press: { name: 'Натиск', does: 'напада', icon: 'swords' }, style: { name: 'Стил', does: 'печели с поведение', icon: 'mic' } };
var T = D.TYPES, TK = Object.keys(T);
/* Какво иска въпросът: тези видове карти са с 25% по-силни в рунда */
D.ASKS = { num: { name: 'пита за числа', icon: 'coins', fav: ['fact', 'promise'] }, human: { name: 'пита за хората', icon: 'user', fav: ['story', 'calm'] }, spicy: { name: 'провокира', icon: 'flame', fav: ['humor', 'counter'] }, account: { name: 'иска равносметка', icon: 'hourglass', fav: ['past', 'attack'] } };
/* Вкус на групите */
D.TASTE = {
  youth:    { fact: 1.1, story: .7, promise: .5, attack: .7, trap: 1, past: 0, counter: 1.2, humor: 1.7, calm: .3, talk: -1 },
  seniors:  { fact: .7, story: 1.4, promise: 1.2, attack: -.1, trap: .1, past: 1.1, counter: .5, humor: .3, calm: 1.4, talk: .2 },
  families: { fact: .9, story: 1.1, promise: 1.5, attack: .1, trap: .5, past: .4, counter: .7, humor: .7, calm: .9, talk: -.4 },
  business: { fact: 1.5, story: .2, promise: .9, attack: .5, trap: 1, past: .7, counter: .9, humor: .5, calm: 1.1, talk: -.9 },
  public:   { fact: 1.4, story: 1, promise: .8, attack: 0, trap: .4, past: .5, counter: .7, humor: .5, calm: 1.2, talk: -.4 },
  regions:  { fact: .4, story: 1.4, promise: 1, attack: .9, trap: .6, past: 1.2, counter: .7, humor: 1, calm: .6, talk: .1 },
  lost:     { fact: .5, story: .7, promise: -.2, attack: 1.6, trap: 1.3, past: 1.1, counter: 1.2, humor: 1.2, calm: 0, talk: -1.5 },
  diaspora: { fact: 1.3, story: .8, promise: .8, attack: .4, trap: 1, past: .6, counter: 1, humor: 1, calm: .7, talk: -1 }
};
/* Характер на лидерите: тежест за всеки вид карта и кратко описание */
D.LEAD = {
  red:   { w: { fact: 2.4, attack: 2, calm: 1.8, promise: 1.8, past: 1.2, trap: .8, story: .6, counter: .8, humor: .3, talk: .8 }, about: 'Сух и точен. Редува сметки с удари.', calm: 72 },
  hora:  { w: { story: 3, promise: 2.6, calm: 1.4, past: 1.2, fact: .9, attack: .7, counter: .5, humor: .6, trap: .3, talk: 1 }, about: 'Разказва и обещава. Трудно се ядосва.', calm: 76 },
  nova:  { w: { attack: 3.4, humor: 1.5, past: 1.4, promise: 1.8, trap: 1, counter: .7, talk: 1.6, story: .6, fact: .3, calm: .3 }, about: 'Вика и напада. Пали се бързо и греши.', calm: 52 },
  prog:  { w: { fact: 3.6, counter: 1.2, trap: 1.2, promise: 1.4, humor: .8, calm: 1.2, attack: .8, story: .4, past: .6, talk: .5 }, about: 'Разчита на доводи и капани. Трудно разказва истории.', calm: 66 },
  narod: { w: { attack: 3, past: 2.6, story: 1.3, promise: 1, counter: .6, trap: .6, calm: .5, humor: .4, fact: .4, talk: 1.4 }, about: 'Натиск от първата минута, с поглед назад.', calm: 60 },
  reg:   { w: { story: 2.2, talk: 2, calm: 2.2, humor: 1.6, promise: 1.8, counter: 1, fact: .5, attack: .4, past: .6, trap: .4 }, about: 'Не спори, а омайва. Трудно се притиска.', calm: 78 },
  eco:   { w: { fact: 2.4, story: 2, promise: 1.3, calm: 1.2, humor: 1, attack: .9, counter: .7, trap: .9, past: .7, talk: .6 }, about: 'Доводи и лични истории в равни части.', calm: 62 }
};
var ANY = { w: { fact: 1, story: 1, promise: 1, attack: 1, past: 1, trap: .6, counter: .7, humor: .8, calm: 1, talk: 1 }, about: 'Непознат стил.', calm: 62 };
function lead(pid) { return D.LEAD[pid] || ANY; }

/* ---- Календар ---- */
function store(S) { return G.m(S, 'debate', { plan: [], hist: [], prep: 0, spar: 0, seen: false, promises: [] }); }
D.store = store;
/* Кратка кампания: един дебат по средата и финален. По средата е двубой, а във всяка втора кампания е дебат на четиримата. */
function sched(S) {
  var m = store(S), n = S.weeks, a = [], mid = Math.round(n / 2), short = n < 14;
  m.cycle = S.cycle; m.weeks = n; m.prep = 0; m.spar = 0;
  if (mid >= 2 && mid < n - 2) a.push({ w: mid, kind: short && S.cycle % 2 === 0 ? 'four' : 'duel' });
  if (!short && n - 2 >= 3) a.push({ w: n - 2, kind: 'four' });
  if (n >= 2) a.push({ w: n, kind: 'final' });
  m.plan = a.map(function (p) { p.st = 'wait'; return p; });
}
D.KINDS = {
  duel: { name: 'Двубой', icon: 'swords', about: 'Един на един. Ти избираш срещу кого.', k: 1 },
  four: { name: 'Дебат на четиримата', icon: 'users', about: 'Трима съперници. Те се редуват, а ти отговаряш на всеки.', k: 1 },
  final: { name: 'Финален дебат', icon: 'trophy', about: 'Срещу водещия съперник, дни преди вота. Гледа го цялата страна.', k: 1.3 }
};
/* Видимата сила на партиите: последно проучване, иначе началният ред */
function polled(S, pid) { var p = S.polls && S.polls[0]; return p && p.s && typeof p.s[pid] === 'number' ? p.s[pid] : (G.byId(G.RIVALS, pid) || { start: 3 }).start; }
function rivals(S) { return S.order.filter(function (p) { return p !== 'me' && p !== 'oth'; }).sort(function (a, b) { return polled(S, b) - polled(S, a); }); }
D.next = function (S) { var m = store(S), l = m.plan.filter(function (p) { return p.st === 'yes' && p.w >= S.week; }); return l[0] || null; };
function audience(S, opps, kind) {
  var a = []; function add(g) { if (g && D.TASTE[g] && a.indexOf(g) < 0 && a.length < 4) a.push(g); }
  var r = G.byId(G.RIVALS, opps[0]); if (kind === 'duel' && r) r.style.focus.slice(0, 2).forEach(add);
  while (a.length < 4) add(G.weighted(S, G.GROUPS, function (g) { return g.id === 'diaspora' ? .5 : g.turn + .25; }).id);
  return a;
}
function topics(S) {
  var left = G.ISSUE_IDS.slice(), o = [];
  while (o.length < D.ROUNDS) { var i = G.weighted(S, left, function (x) { return Math.pow(S.salience[x] || 1, 2.2); }); o.push(i); left.splice(left.indexOf(i), 1); }
  return o;
}
function invite(S, p) {
  var rv = rivals(S);
  if (p.kind === 'duel') {
    var my = polled(S, 'me'), near = rv.slice(1).sort(function (a, b) { return Math.abs(polled(S, a) - my) - Math.abs(polled(S, b) - my); });
    p.opts = [rv[0], near[0], G.pick(S, near.slice(1))].map(function (o) { return { opps: [o], aud: audience(S, [o], 'duel') }; });
  } else { var os = p.kind === 'final' ? [rv[0]] : rv.slice(0, 3); p.opts = [{ opps: os, aud: audience(S, os, p.kind) }]; }
  p.issues = topics(S); p.asks = G.shuffle(S, ['num', 'human', 'spicy', 'account', G.pick(S, ['num', 'human', 'spicy', 'account'])]);
}
G.on('newGame', function (S) { store(S); sched(S); });
G.on('weekStart', function (S) {
  var m = store(S); if (S.phase !== 'campaign') return; if (m.cycle !== S.cycle || m.weeks !== S.weeks || !m.plan.length) sched(S);
  m.plan.forEach(function (p, i) {
    if (p.st === 'yes' && p.w === S.week) { var o = p.opts[p.pick || 0]; E.push(S, { type: 'debate', slot: i, kind: p.kind, opps: o.opps, aud: o.aud, issues: p.issues, asks: p.asks }); }
    if (p.st === 'wait' && p.w === S.week + 1) { m.prep = 0; m.spar = 0; invite(S, p); p.st = 'asked'; E.log(S, 'mic', 'Покана: ' + D.KINDS[p.kind].name.toLowerCase() + ' следващата седмица. Има време за подготовка.'); E.push(S, { type: 'debateInvite', slot: i }); }
  });
});
D.declineFx = function (S, kind) { var k = kind === 'final' ? 1.6 : 1, g = {}; ['lost', 'youth', 'families', 'public'].forEach(function (x) { g[x] = -.7 * k; }); return { trust: -Math.round(3 * k), ent: -Math.round(4 * k), groups: g }; };
D.accept = function (S, slot, pick) { var p = store(S).plan[slot]; p.st = 'yes'; p.pick = pick || 0; E.log(S, 'mic', 'Приехме покана за дебат. Насреща: ' + p.opts[p.pick].opps.map(function (o) { return S.parties[o].leader; }).join(', ') + '.'); };
D.decline = function (S, slot) { var p = store(S).plan[slot]; p.st = 'no'; G.fx.apply(S, D.declineFx(S, p.kind), { src: 'debate' }); E.log(S, 'mic', 'Отказахме дебата. Столът остана празен, а камерата го показа.', 'down'); };

/* ---- Подготовка ---- */
G.Actions.define({ id: 'debatePrep', name: 'Подготовка за дебат', cat: 'media', icon: 'book-open', target: 'none', desc: 'Екипът пише по-силни реплики и слуша дебата с теб. До две нива за всеки дебат.',
  show: function (S) { return !!D.next(S); }, cost: { ap: 1, energy: 5, money: 1200 },
  can: function (S) { return !D.next(S) ? 'Няма приет дебат за следващата седмица.' : store(S).prep >= 2 ? 'Подготовката е на най-високо ниво.' : true; },
  preview: function (S) { return store(S).prep ? 'Ниво 2 от 2: щабът показва и най-добрия отговор веднъж на всяка тема' : 'Ниво 1 от 2: по-силни реплики, а щабът показва кой отговор да избегнеш'; },
  run: function (S) { var m = store(S); m.prep++; return { text: 'Подготовка за дебата, ниво ' + m.prep + ' от 2.', fx: { xp: 2 }, tone: 'up' }; } });
G.Actions.define({ id: 'debateSpar', name: 'Тренировъчен дебат', cat: 'media', icon: 'timer', target: 'none', desc: 'Колега влиза в ролята на опонента и напада по-остро и от него. Влизаш в дебата с повече спокойствие.',
  show: function (S) { return !!D.next(S); }, cost: { ap: 1, energy: 12, money: 2000 },
  can: function (S) { return !D.next(S) ? 'Няма приет дебат за следващата седмица.' : store(S).spar ? 'Тренировката вече е минала.' : true; },
  preview: function () { return '+14 точки спокойствие в началото'; },
  run: function (S) { store(S).spar = 1; return { text: 'Тренировъчен дебат. Колегата така се вживя в ролята, че ти зададе и най-неудобните въпроси.', fx: { xp: 3 }, tone: 'up' }; } });

/* ---- Създаване ---- */
function stat(S, k) { return c(G.mod(S, 'me', 'debate.' + k), .5, 1.8); }
D.intel = function (S, pid) { var r = S.m.rivals, v = r && r.intel && r.intel[pid]; if (!v) return 0; if (typeof v === 'number') return c(v > 5 ? v / 34 : v, 0, 3); if (typeof v === 'object') { var n = v.level || v.lvl; return c(typeof n === 'number' ? n : 1, 0, 3); } return 1; };
function sideOf(v) { return v <= -.75 ? 'lo' : v >= .75 ? 'hi' : 'mid'; }
D.create = function (S, o) {
  var m = store(S), prep = o.prep !== undefined ? o.prep : m.prep, spar = o.spar !== undefined ? o.spar : m.spar, me = S.parties.me, deck = [], st = {};
  ['argument', 'charm', 'attack', 'calm', 'stamina'].forEach(function (k) { st[k] = stat(S, k); });
  var d = { ver: D.VER, kind: o.kind || 'duel', opps: o.opps, aud: o.aud || audience(S, o.opps, o.kind), issues: (o.issues || topics(S)).slice(0, D.ROUNDS), asks: (o.asks || G.shuffle(S, ['num', 'human', 'spicy', 'account'])).slice(0, D.ROUNDS),
    r: 0, x: 0, n: 0, prep: prep, spar: spar, st: st, calm: Math.round(c(58 + (st.calm - 1) * 40 + spar * 14 - (S.energy < 35 ? 10 : 0), 30, 100)), oc: {}, mood: {}, path: [], deck: [], hand: [], disc: [],
    my: [], opp: {}, log: [], intent: {}, said: {}, old: G.clone(m.old || {}), promises: [], hits: 0, target: o.opps[0], over: false, seq: 0, why: { rel: 0, pos: 0, ask: 0, repeat: 0, gaffe: 0, opp: 0 } };
  /* залата не е празен лист: който вече харесва опонента, започва от негова страна */
  d.aud.forEach(function (g) { var a = 0; d.opps.forEach(function (p) { a += (S.parties[p].aff[g] || 0) / d.opps.length; }); d.mood[g] = Math.round(c(((me.aff[g] || 0) - a) * .55 + (st.charm - 1) * 10 + G.gauss(S) * 6, -14, 14)); });
  d.path.push(G.clone(d.mood)); d.form = {}; d.opps.forEach(function (p) { d.form[p] = Math.round(100 * c(1 + G.gauss(S) * .24, .55, 1.6)) / 100; });
  d.opps.forEach(function (p) { d.oc[p] = lead(p).calm; d.opp[p] = []; });
  function add(t, lvl, issue) { deck.push({ id: ++d.seq, t: t, lvl: lvl || 1, issue: issue || null }); }
  ['fact', 'story', 'promise', 'attack', 'counter', 'humor', 'calm'].forEach(function (t) { add(t); add(t); }); add('trap'); add('past');
  for (var i = 0; i < 4 - 2 * prep; i++) add('talk');
  if (prep) { add('fact', 2); add('calm', 2); } if (prep > 1) { add('counter', 2); add('trap', 2); }
  if (st.argument > 1.08) add('fact', 2); if (st.charm > 1.08) { add('story', 2); add('humor', 2); } if (st.attack > 1.08) add('attack', 2); if (st.calm > 1.08) add('calm', 2);
  /* ясна позиция по обявена тема дава своя карта; кръгла позиция не дава нищо */
  d.issues.forEach(function (is, k) { if (Math.abs(me.issues[is]) >= .75) add(['promise', 'fact', 'story'][k % 3], 1, is); });
  d.opps.forEach(function (p) { if (D.intel(S, p)) { add('past', 2); d['file_' + p] = D.intel(S, p); } });
  d.deck = deck; turn(S, d); return d;
};
/* Нов ход: думата има следващият опонент, а щабът подава четири различни реплики: поне един довод, поне един натиск и поне един отговор със стил */
function turn(S, d) {
  d.target = d.opps[d.n % d.opps.length]; intents(S, d); d.hand = []; var opp = d.target, their = d.intent[opp].t, press = T[their].fam === 'press', last = d.my[d.my.length - 1];
  function deal(fam) {
    var a = d.deck.filter(function (k) { var x = T[k.t]; return (!fam || x.fam === fam) && (press || k.t !== 'counter') && (!k.issue || k.issue === d.issues[d.r]) && !(fam && k.t === 'talk') && !d.hand.some(function (h) { return h.t === k.t; }); });
    if (a.length) d.hand.push(G.weighted(S, a, function (k) { return (k.t === last ? .35 : 1) * (fam === 'content' && d.my.length % D.PER && k.t === last ? .01 : 1) * (k.issue ? 3 : 1) * (d.calm < 32 && k.t === 'calm' ? 4 : 1); }));
  }
  deal('content'); deal('press'); deal('style'); while (d.hand.length < D.HAND) { var n = d.hand.length; deal(); if (d.hand.length === n) break; }
  d.hand = G.shuffle(S, d.hand).map(function (k) { return { id: k.id, t: k.t, lvl: k.lvl, issue: k.issue }; });
  /* репликите се пишат предварително; чак избраната се брои за казана. Опонентът е говорил вече, затова думите му не се повтарят */
  d.their = line(S, d, opp, their, d.issues[d.r], 'me', last); d.said[key(d.their)] = 1; var said = G.clone(d.said); d.hand.forEach(function (h) { h.txt = line(S, d, 'me', h.t, d.issues[d.r], opp, their); d.said = G.clone(said); });
}

/* ---- Сила на реплика пред група ---- */
function fit(S, pid, g, issue) { var i = G.ISSUE_IDS.indexOf(issue), x = G.IDEALS[g][i]; return (1 - Math.abs(x[0] - S.parties[pid].issues[issue]) / 2) * c(.55 + .45 * x[1], .6, 1.35); }
D.fit = fit;
/* who говори срещу vs. Връща {taste,pos} в точки */
function base(S, who, vs, t, g, issue) { var f = T[t].fam, p = 0; if (f === 'content') p = 2.8 * (fit(S, who, g, issue) - .1); if (f === 'press') p = 2.6 * (.68 - fit(S, vs, g, issue)); return { taste: (t === 'talk' ? 1 : 3.6) * D.TASTE[g][t], pos: p }; }
function scale(v, m) { return v > 0 ? v * m : v * c(1.7 - .7 * m, .5, 1.5); }
D.rel = function (a, b) { if (a === b) return 0; if (a === 'talk') return -1; if (b === 'talk') return 1; var x = T[a].fam, y = T[b].fam; return D.BEATS[x] === y ? 1 : D.BEATS[y] === x ? -1 : 0; };
function relMul(t, r, other) { if (t === 'counter' && T[other].fam !== 'press') return r < 0 ? .35 : .5; return r > 0 ? D.EDGE : r < 0 ? D.WEAK : 1; }
/* множители без отношението (камък-ножица-хартия). За играча. */
function myMul(S, d, card) {
  var t = card.t, ask = D.ASKS[d.asks[d.r]], o = { k: T[t].pow * (card.lvl > 1 ? 1.25 : 1), ask: 1, repeat: 1 };
  o.k *= ({ fact: d.st.argument, promise: d.st.argument, story: d.st.charm, humor: d.st.charm, attack: d.st.attack, trap: d.st.attack, past: d.st.attack, counter: (d.st.attack + d.st.calm) / 2, calm: d.st.calm })[t] || 1;
  if (card.issue) { o.on = card.issue === d.issues[d.r]; o.k *= o.on ? 1.35 : .8; }
  if (ask.fav.indexOf(t) >= 0) o.ask = 1.25;
  var last = d.my[d.my.length - 1];
  var n = d.my.slice(-5).filter(function (x) { return x === t; }).length, st = t === 'fact' ? .1 : .14; o.repeat = Math.max(.45, 1 - st * n - (last === t ? .15 : 0));
  if (d.calm < 25) o.k *= .75; if (t === 'past' && d['file_' + d.target]) o.k *= 1.33;
  return o;
}
D.mults = myMul;
D.cost = function (S, d, card) { var x = T[card.t].cost; return x < 0 ? x : Math.max(2, Math.round(x / Math.sqrt(d.st.calm))); };
D.risk = function (S, d, card) { var r = 0; if (card.t === 'humor') r += .09 / d.st.charm; var left = d.calm - Math.max(0, D.cost(S, d, card)); if (card.t !== 'calm' && left < 26) r += (26 - left) * .013; return c(r, 0, .5); };

/* ---- Намерения на опонентите ---- */
function oppWeights(S, d, pid) {
  var ld = lead(pid).w, is = d.issues[d.r], ask = D.ASKS[d.asks[d.r]], ai = E.diff(S).ai, mine = d.my.slice(-4), prev = d.opp[pid], o = {};
  TK.forEach(function (t) {
    var w = ld[t] || .5, ev = 0; d.aud.forEach(function (g) { var b = base(S, pid, 'me', t, g, is); ev += b.taste + b.pos; }); ev /= d.aud.length;
    w *= Math.exp(c(ev, -4, 6) * .13 * ai); if (ask.fav.indexOf(t) >= 0) w *= 1.35;
    if (prev[prev.length - 1] === t) w *= .3;
    mine.forEach(function (m) { var q = D.rel(t, m); if (q > 0) w *= 1 + (ai > 1 ? .22 : .1) * ai; if (q < 0) w *= 1 - .05 * ai; });
    if (d.oc[pid] < 28) { if (T[t].fam === 'press') w *= 1.7; if (t === 'calm') w *= 1.6; if (t === 'fact') w *= .6; }
    if (t === 'counter' && !(mine.length && T[mine[mine.length - 1]].fam === 'press')) w = 0; /* контрата отговаря на предишния ти удар */
    o[t] = w;
  }); return o;
}
function intents(S, d) {
  d.opps.forEach(function (pid) {
    var w = oppWeights(S, d, pid), t = G.weighted(S, TK, function (k) { return w[k]; });
    d.intent[pid] = { t: t };
  });
}
/* ---- Ходове ---- */
D.legal = function (S, d) { return d.over ? [] : d.hand.map(function (h) { return { card: h.id, opp: d.target }; }); };
var PASS = { id: 0, t: 'talk', lvl: 1, issue: null };
function cardOf(d, id) { return G.byId(d.hand, id) || PASS; }
/* Стойност на моята карта по групи срещу даден вид отсреща (без случайност) */
function mineAt(S, d, card, opp, theirs) {
  var m = myMul(S, d, card), rel = theirs ? D.rel(card.t, theirs) : 0, rm = theirs ? relMul(card.t, rel, theirs) : card.t === 'counter' ? .5 : 1, o = { g: {}, m: m, rel: rel, parts: { rel: 0, pos: 0, ask: 0, repeat: 0 } }, all = m.k * m.ask * m.repeat * rm;
  d.aud.forEach(function (g) {
    var b = base(S, 'me', opp, card.t, g, d.issues[d.r]), raw = b.taste + b.pos, warm = card.t === 'story' && d.mood[g] < -2 ? 1.4 : 1, v = scale(raw, all * warm); o.g[g] = v;
    o.parts.rel += v - scale(raw, all * warm / rm); o.parts.pos += b.pos; o.parts.ask += v - scale(raw, all * warm / m.ask); o.parts.repeat += v - scale(raw, all * warm / m.repeat);
  }); return o;
}
/* Сила на опонента според трудността: по-плавно от „Лидер“ към „Стратег“ */
D.force = function (ai) { return ai <= .9 ? .72 + .41 * ai : 1.089 + .75 * (ai - .9); };
function oppAt(S, d, pid, t, mine) {
  var ai = E.diff(S).ai, prev = d.opp[pid].slice(-4).filter(function (x) { return x === t; }).length, k = T[t].pow * D.OPP * D.force(ai) * d.form[pid] * (1 - .1 * prev) * (d.oc[pid] < 25 ? .72 : 1) * (D.ASKS[d.asks[d.r]].fav.indexOf(t) >= 0 ? 1.2 : 1), o = {};
  if (mine) k *= D.rel(t, mine) > 0 ? D.EDGE : D.rel(t, mine) < 0 ? D.WEAK : 1;
  d.aud.forEach(function (g) { var b = base(S, pid, 'me', t, g, d.issues[d.r]); o[g] = scale(b.taste + b.pos, k); }); return o;
}
/* Очаквана промяна в настроението по групи, без късмета */
D.preview = function (S, d, id) {
  var opp = d.target, card = cardOf(d, id), ot = d.intent[opp].t, risk = D.risk(S, d, card), a = mineAt(S, d, card, opp, ot), b = oppAt(S, d, opp, ot, card.t), o = { g: {}, own: {}, cost: D.cost(S, d, card), risk: risk, rel: a.rel, m: a.m, pos: a.parts.pos / d.aud.length };
  d.aud.forEach(function (g) { o.own[g] = a.g[g] * (1 - risk * 1.4); o.g[g] = step(d, g, o.own[g] - b[g]); }); return o;
};
/* Какво показва отговорът преди избора: кои групи го харесват повече от другите три (без числа) и защо е силен или слаб */
D.face = function (S, d, card) {
  var p = D.preview(S, d, card.id), all = d.hand.map(function (h) { return D.preview(S, d, h.id).own; }), o = { like: [], dis: [], tags: [], rel: p.rel }, f = T[card.t].fam;
  d.aud.forEach(function (g) { var v = p.own[g], mid = G.sum(all.map(function (x) { return x[g]; })) / all.length; if (v > 2.5 && v > mid + .6) o.like.push([g, v]); else if (v < .6 || v < mid - 2) o.dis.push([g, -v]); });
  ['like', 'dis'].forEach(function (k) { o[k] = o[k].sort(function (a, b) { return b[1] - a[1]; }).slice(0, 2).map(function (x) { return x[0]; }); }); /* най-много по две групи, за да се чете бързо */
  var blind = !d.prep && ['normal', 'hard', 'iron'].indexOf(S.difficulty) >= 0; /* от „Лидер“ нагоре без подготовка трябва сам да прецениш какво оборва */
  if (p.rel > 0 && !blind) o.tags.push({ t: 'Оборва казаното', k: 'up' }); if (p.rel < 0 && !blind) o.tags.push({ t: 'Слаб отговор на казаното', k: 'down' });
  if (p.m.ask > 1 && card.t !== 'humor') o.tags.push({ t: 'Отговаря на въпроса', k: 'up' }); if (p.m.repeat < .85) o.tags.push({ t: 'Вече го използва', k: 'down' });
  if (f === 'content' && p.pos < -.7) o.tags.push({ t: 'Залата не е съгласна с теб', k: 'down' }); if (f === 'press' && p.pos < -.7) o.tags.push({ t: 'Залата е съгласна с опонента', k: 'down' });
  if (p.risk > .03) o.tags.push({ t: 'Риск да сгрешиш', k: 'down' }); if (card.t === 'calm' && d.calm < 60) o.tags.push({ t: 'Успокоява те', k: 'up' }); return o;
};
/* Съвет от щаба: с подготовка показва кой отговор да избегнеш, а на второ ниво и най-добрия в началото на всеки кръг */
D.advice = function (S, d) { if (!d.prep || d.over) return {}; var a = d.hand.map(function (h) { return { id: h.id, v: D.value(S, d, { card: h.id, opp: d.target }) }; }).sort(function (x, y) { return x.v - y.v; }); return { bad: a[0].id, good: d.prep > 1 && d.x === 0 ? a[a.length - 1].id : 0 }; };
/* Доколко позицията на партия допада на залата по тема или средно: 0–100 */
D.match = function (S, pid, aud, issues) { var s = 0; aud.forEach(function (g) { issues.forEach(function (i) { s += fit(S, pid, g, i); }); }); return Math.round(c(50 + 50 * s / aud.length / issues.length, 0, 100)); };
/* колкото по-спечелена е една група, толкова по-трудно се мести още */
function step(d, g, x) { var m = d.mood[g]; return x * (x * m > 0 ? c(1 - Math.abs(m) / 75, .25, 1) : 1); }
function hurt(d, pid, n) { d.oc[pid] = c(Math.round(d.oc[pid] - n), 0, 100); }

/* Изиграва карта. mv: {card, opp}. Връща записа на размяната (и го добавя в d.log) */
D.play = function (S, d, mv) {
  if (d.over) return null; var opp = d.target, card = cardOf(d, mv.card);
  if (!D.legal(S, d).some(function (l) { return l.card === card.id && l.opp === opp; })) return null;
  var ot = d.intent[opp].t, cost = D.cost(S, d, card), gaffe = G.chance(S, D.risk(S, d, card)), a = mineAt(S, d, card, opp, ot), b = oppAt(S, d, opp, ot, card.t), is = d.issues[d.r];
  var e = { r: d.r, x: d.x, issue: is, ask: d.asks[d.r], opp: opp, my: card.t, lvl: card.lvl, on: !!a.m.on, their: ot, rel: a.rel, gaffe: gaffe, g: {}, sum: 0, notes: [], side: [] };
  var luck = G.range(S, .72, 1.28), ol = G.range(S, .72, 1.28), oppSlip = d.oc[opp] < 25 && G.chance(S, .22); if (oppSlip) ol *= .3;
  var bg = {}; d.opps.forEach(function (p) { if (p === opp) return; var q = oppAt(S, d, p, d.intent[p].t, null); d.aud.forEach(function (g) { bg[g] = (bg[g] || 0) + q[g] * .19; }); e.side.push({ opp: p, t: d.intent[p].t, text: line(S, d, p, d.intent[p].t, is, 'me') }); d.opp[p].push(d.intent[p].t); });
  var many = d.opps.length > 1 ? .9 : 1;
  d.aud.forEach(function (g) { var mine = gaffe ? -Math.abs(a.g[g]) * .4 : a.g[g] * luck, x = c(step(d, g, mine - b[g] * ol * many - (bg[g] || 0)) * D.PUSH, -18, 18); x = Math.round(x * 10) / 10; e.g[g] = x; e.sum += x; d.mood[g] = Math.round(c(d.mood[g] + x, -60, 60) * 10) / 10; });
  e.sum = Math.round(e.sum / d.aud.length * 10) / 10; e.parts = { rel: 0, pos: 0, ask: 0, repeat: 0 };
  for (var k in a.parts) { var pv = gaffe ? 0 : a.parts[k] / d.aud.length; if (k === 'rel') { var bn = oppAt(S, d, opp, ot, null), q = 0; d.aud.forEach(function (g) { q += bn[g] - b[g]; }); if (ot !== 'counter') { pv += q / d.aud.length; d.why.opp = (d.why.opp || 0) - q / d.aud.length; } } e.parts[k] = Math.round(pv * 10) / 10; d.why[k] += pv; } var hit = 0; d.aud.forEach(function (g) { hit += (b[g] * ol * many + (bg[g] || 0)) / d.aud.length; }); d.why.opp = (d.why.opp || 0) - hit; if (gaffe) d.why.gaffe += e.sum + hit;
  /* самообладание */
  var dc = -cost, tired = d.n >= 3 ? Math.round(2 / d.st.stamina) : 0; dc -= tired;
  if (T[ot].fam === 'press' && a.rel < 0) dc -= Math.round((ot === 'trap' ? 13 : 9) / d.st.calm); if (a.rel > 0) dc += 4; if (gaffe) dc -= 5; e.dc = c(d.calm + dc, 0, 100) - d.calm; d.calm += e.dc;
  var h = 3; if (card.t === 'attack') h += a.rel > 0 ? 13 : 6; if (card.t === 'trap') h += a.rel > 0 ? 18 : 3; if (card.t === 'counter' && a.rel > 0) h += 13; if (card.t === 'past' && a.rel > 0) h += 8; if (a.rel < 0) h -= 7; if (ot === 'calm') h -= 12; if (gaffe) h -= 6; var ob = d.oc[opp]; hurt(d, opp, h); e.oc = d.oc[opp] - ob;
  if (T[card.t].fam === 'press') d.hits++;
  if (card.t === 'promise') d.promises.push({ issue: is, w: S.week });
  /* текст */
  e.line = gaffe && card.t !== 'humor' ? fresh(S, d, L.gaffe) : card.txt || line(S, d, 'me', card.t, is, opp, ot); d.said[key(e.line)] = 1;
  if (card.t === 'promise') d.promises[d.promises.length - 1].text = gaffe ? '' : e.line;
  e.reply = d.their; e.room = gaffe && card.t === 'humor' ? L.flop : fresh(S, d, e.sum > 1.2 ? L.room.win : e.sum < -1.2 ? L.room.lose : L.room.even);
  if (gaffe) e.notes.push({ t: 'Обърка се и залата го забеляза', k: 'down' });
  else {
    if (a.rel > 0) e.notes.push({ t: 'Отговорът ти оборва казаното', k: 'up' }); if (a.rel < 0) e.notes.push({ t: 'Отговорът ти е слаб срещу „' + T[ot].name.toLowerCase() + '“', k: 'down' });
    if (a.m.ask > 1) e.notes.push({ t: 'Отговори точно на въпроса', k: 'up' }); if (a.m.repeat < .85) e.notes.push({ t: 'Залата вече чу подобен отговор', k: 'down' });
    if (T[card.t].fam !== 'style') { if (e.parts.pos > .7) e.notes.push({ t: T[card.t].fam === 'content' ? 'Залата е съгласна с позицията ти' : 'Удари слаба позиция', k: 'up' }); if (e.parts.pos < -.7) e.notes.push({ t: T[card.t].fam === 'content' ? 'Залата не е съгласна с позицията ти' : 'Залата е съгласна с опонента', k: 'down' }); }
    /* загубата винаги има причина */
    var no = d.aud.filter(function (g) { return a.g[g] < .6; }).length, dn = e.notes.some(function (n) { return n.k === 'down'; }), upn = e.notes.some(function (n) { return n.k === 'up'; });
    if (e.sum < -1.2 && !dn) e.notes.unshift({ t: no >= 2 ? 'Поне половината зала не хареса отговора ти' : 'Репликата на опонента беше по-силна', k: 'down' });
    if (e.sum > 1.2 && !upn) e.notes.unshift({ t: 'Репликата ти беше по-силна', k: 'up' });
    var good = e.sum >= 0 ? 'up' : 'down'; e.notes = e.notes.sort(function (x, y) { return (y.k === good) - (x.k === good); }).slice(0, 3);
  }
  if (oppSlip) e.notes.push({ t: S.parties[opp].leader + ' губи нишката', k: 'up' });
  /* следващ ход */
  d.my.push(card.t); d.opp[opp].push(ot); d.log.push(e); d.path.push(G.clone(d.mood)); d.n++;
  d.hand = [];
  d.x++; if (d.x >= D.PER) { d.x = 0; d.r++; if (d.r >= D.ROUNDS) { d.r = D.ROUNDS - 1; d.x = D.PER; d.over = true; } }
  if (!d.over) turn(S, d); return e;
};
/* ---- Реплики ---- */
function fresh(S, d, arr) { var a = arr.filter(function (x) { return !d.said[key(x)]; }), t = G.pick(S, a.length ? a : arr); d.said[key(t)] = 1; return t; }
function key(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h.toString(36); }
function line(S, d, who, t, is, vs, other) {
  var bank = [], my = sideOf(S.parties[who].issues[is]), his = sideOf(S.parties[vs].issues[is]), own = who !== 'me' && L.lead[who] && L.lead[who][t];
  if (T[t].fam === 'content') bank = [L.say[is][my][t]]; else if (t === 'attack') bank = [L.hit[is][my === his ? 'mid' : his]]; /* не нападаш своята позиция */
  else if (t === 'trap') bank = L.trap[is][his] ? [L.trap[is][his]] : L.trapMid; else if (t === 'past') bank = who === 'me' ? [L.past[is]].concat(L.pastAny) : L.pastAny; else if (t === 'humor') bank = L.humor[is].concat(L.humorAny.slice(0, 1));
  else if (t === 'counter') bank = L.counter[other && T[other].fam === 'press' ? other : 'miss']; else bank = L[t];
  if (who === 'me' && t === 'past' && !d.said[key(L.past[is])]) bank = [L.past[is]];
  if (own) { var free = own.filter(function (x) { return !d.said[key(x)]; }); if (free.length && G.chance(S, .7)) bank = free; }
  var un = bank.filter(function (x) { return !d.said[key(x)]; }), nw = un.filter(function (x) { return !(d.old || {})[key(x)]; }); if (nw.length) un = nw; /* първо репликите, които не са звучали в предишния дебат */
  if (!un.length && T[t].fam === 'content') { /* доводът вече е казан: друг ъгъл към същата позиция */ var alt = ['fact', 'story', 'promise'].map(function (q) { return L.say[is].mid[q]; }).concat(L.talk); bank = [t === 'fact' ? 'Доводът е ясен. Чакам ясен отговор на него.' : t === 'story' ? 'Хората ми разказват различни истории, но всички питат едно и също: ще се промени ли нещо?' : 'Подписвам се под това обещание, с дата и срок. После ми търсете сметка.'].concat(alt.slice(0, 0)); }
  if (!un.length && t === 'attack') bank = ['Минават две минути, а вие още не отговаряте.', 'Чух много думи. Търся сред тях отговор.'];
  return fresh(S, d, bank);
}
/* ---- Край ---- */
function reach(S, g) { var o = G.byId(G.GROUPS, g); return o ? o.turn : .4; }
/* Прилага ефектите веднъж и връща d.res */
D.finish = function (S, d) {
  if (d.res) return d.res; var K = D.KINDS[d.kind].k, act = G.mod(S, 'me', 'act.debate'), groups = {}, sum = 0, w = 0, won = 0, lost = 0, res = { groups: {} };
  d.aud.forEach(function (g) { var m = d.mood[g], v = m > 6 ? 1 : m < -6 ? -1 : 0; res.groups[g] = { mood: m, v: v }; if (v > 0) won++; if (v < 0) lost++; sum += m * reach(S, g); w += reach(S, g); });
  var score = sum / w; res.score = Math.round(score * 10) / 10; res.win = score > 1.5 ? 'win' : score < -1.5 ? 'loss' : 'draw'; res.won = won; res.lost = lost;
  G.GROUPS.forEach(function (g) { var v = d.mood[g.id] !== undefined ? c(d.mood[g.id] / 20, -1.6, 1.6) : c(score / 20, -1, 1) * .45; v *= K * (v > 0 ? act : 1); if (Math.abs(v) >= .05) groups[g.id] = Math.round(v * 100) / 100; });
  var fx = { groups: groups, xp: 6 + (res.win === 'win' ? 6 : 0), energy: -8, trust: 0, rel: {}, sal: {} }, notes = [];
  var log = d.log.slice().sort(function (a, b) { return b.sum - a.sum; }), best = log[0], worst = log[log.length - 1], gaf = d.log.filter(function (e) { return e.gaffe; })[0];
  if (res.win === 'win') { fx.ent = 4; fx.momentum = .25 * K; } if (res.win === 'loss') { fx.ent = -4; fx.momentum = -.25 * K; }
  if (gaf) { res.clip = { bad: true, e: gaf }; fx.trust -= 2; if (!fx.ent) fx.ent = -1; notes.push('Гафът обикаля мрежата по-бързо от програмата ти.'); }
  else if (best && best.sum > 4) { res.clip = { e: best }; fx.mob = { youth: 1, lost: .8 }; notes.push('Една реплика стана клип и стигна до хора, които не гледат дебати.'); }
  if (d.promises.length > 1) { fx.trust -= d.promises.length - 1; notes.push('Обещанията са ' + d.promises.length + '. Анализаторите питат кое ще отпадне първо.'); }
  if (d.hits > 3) { fx.trust -= 2; fx.ent = (fx.ent || 0) + 2; notes.push('През повечето време притискаше опонента. Твоите привърженици са доволни, останалите са уморени.'); }
  if (won >= 3 && !gaf) fx.trust += 2;
  d.opps.forEach(function (p) { var n = d.log.filter(function (e) { return e.opp === p && T[e.my].fam === 'press'; }).length; if (n) fx.rel[p] = -3 * n; });
  var share = {}; d.log.forEach(function (e) { share[e.opp] = (share[e.opp] || 0) + 1; }); fx.rivals = {};
  d.opps.forEach(function (p) { var g = {}, f = (share[p] || 0) / d.log.length * K; d.aud.forEach(function (x) { var v = c(-d.mood[x] / 30, -1, 1) * f; if (Math.abs(v) >= .05) g[x] = Math.round(v * 100) / 100; }); fx.rivals[p] = { groups: g, momentum: Math.round((res.win === 'win' ? -.3 : res.win === 'loss' ? .3 : 0) * f * 10) / 10 }; if (d.oc[p] < 20) { fx.rivals[p].trust = -2; notes.push(S.parties[p].leader + ' изгуби спокойствие пред камерите.'); } });
  var is = d.log.slice().sort(function (a, b) { return Math.abs(b.sum) - Math.abs(a.sum); })[0]; if (is) fx.sal[is.issue] = .2;
  if (!fx.trust) delete fx.trust;
  res.fx = fx; res.notes = notes; res.best = best; res.worst = worst; res.turning = G.clone(d.log).sort(function (a, b) { return Math.abs(b.sum) - Math.abs(a.sum); }).slice(0, 3).sort(function (a, b) { return a.r - b.r || a.x - b.x; });
  var NAME = { rel: ['Отговорите ти оборваха опонента', 'Отговорите ти не стигаха срещу опонента'], pos: ['Позициите ти допадаха на залата', 'Позициите ти не допадаха на залата'], ask: ['Отговаряше точно на въпроса', ''], repeat: ['', 'Повторенията'], gaffe: ['', 'Гафовете'], opp: ['Репликите на опонента се обърнаха срещу него', 'Репликите на опонента'], start: ['Залата беше с теб още в началото', 'Залата беше срещу теб още в началото'], rest: ['Силата на отговорите ти', 'Слаби отговори и трудна публика'] };
  /* редовете се събират до резултата: малките влизат в последния */
  var w0 = 0; d.aud.forEach(function (g) { w0 += (d.path[0][g] || 0) * reach(S, g) / w; }); d.why.start = w0;
  res.why = Object.keys(d.why).map(function (k) { var v = Math.round(d.why[k] * 10) / 10; return { k: k, v: v, t: NAME[k][v > 0 ? 0 : 1] }; }).filter(function (x) { return x.t && Math.abs(x.v) >= .5; });
  var rest = Math.round((res.score - G.sum(res.why.map(function (x) { return x.v; }))) * 10) / 10; if (rest) res.why.push({ k: 'rest', v: rest, t: NAME.rest[rest > 0 ? 0 : 1] });
  res.why = res.why.sort(function (a, b) { return Math.abs(b.v) - Math.abs(a.v); });
  res.tip = tip(S, d, res); d.res = res;
  G.fx.apply(S, fx, { src: 'debate' });
  var m = store(S); m.seen = true; d.promises.forEach(function (p) { if (p.text) m.promises.push({ issue: p.issue, text: p.text, w: p.w, c: S.cycle }); }); if (m.promises.length > 30) m.promises = m.promises.slice(-30);
  m.old = G.clone(d.said); m.hist.push({ c: S.cycle, w: S.week, kind: d.kind, opps: d.opps, win: res.win, score: res.score, won: won, lost: lost, clip: res.clip ? { bad: !!res.clip.bad, text: res.clip.e.line } : null });
  E.log(S, 'mic', D.KINDS[d.kind].name + ': ' + ({ win: 'партията печели дебата', loss: 'партията губи дебата', draw: 'без ясен победител' })[res.win] + '. Спечелени групи: ' + won + ' от 4.', res.win === 'win' ? 'up' : res.win === 'loss' ? 'down' : '');
  G.emit('debateEnd', S, { d: d, res: res }); return res;
};
function tip(S, d, res) {
  var w = d.why;
  if (w.gaffe) return 'Грешките идват, когато спокойствието ти свършва. Веднъж на дебат избери отговора „Спокойствие“.';
  if (w.repeat < -4) return 'Не повтаряй един и същ вид отговор. Залата го чува все по-слабо.';
  if (w.rel < -3) return 'Виж какво прави опонентът. На натиск отговаряй със стил, на довод с натиск, а на стил с довод.';
  if (w.pos < -2) return 'По теми, по които залата не е съгласна с теб, избирай стил или нападай позицията на опонента.';
  if (!d.prep) return 'Подготви се преди следващия дебат. Тогава щабът ще ти показва кой отговор да избегнеш.';
  return 'Добра вечер. Следващия път гледай и кой седи в залата: всяка група харесва различни отговори.';
}
/* ---- Бот ---- */
D.value = function (S, d, mv) { var p = D.preview(S, d, mv.card), s = 0; d.aud.forEach(function (g) { s += p.g[g]; }); s /= d.aud.length; var after = c(d.calm - p.cost, 0, 100), left = D.ROUNDS * D.PER - d.n - 1; return s + (left ? (Math.min(after, 60) - Math.min(d.calm, 60)) * .055 * Math.min(1, left / 4) - (after < 26 ? 1 : 0) : 0) - p.risk * 2 ; };
D.best = function (S, d) { var b = null, v = -1e9; D.legal(S, d).forEach(function (m) { var x = D.value(S, d, m); if (x > v) { v = x; b = m; } }); return { mv: b, v: v }; };
/* „Разумен“ играч: вижда същото като човек, но преценката му е с грешка. D.best е границата на възможното. */
function sane(S, d) { var b = null, v = -1e9; D.legal(S, d).forEach(function (m) { var x = D.value(S, d, m) + G.gauss(S) * D.SLIP; if (x > v) { v = x; b = m; } }); return { mv: b, v: v }; }
D.SLIP = 5;
D.autoStep = function (S, d, skill) {
  if (skill > 0 && G.chance(S, skill)) { var f = skill > 1 ? D.best : sane, b = f(S, d); return D.play(S, d, b.mv); }
  return D.play(S, d, G.pick(S, D.legal(S, d)));
};
/* Започнат дебат от по-стара версия (пет рунда, шест карти) тръгва отначало по новите правила */
D.open = function (S, it) { if (!it.d || !it.d.res && it.d.ver !== D.VER) { it.d = D.create(S, it); it.ui = null; } return it.d; };
G.scenes.debate = { cls: 'debate', icon: 'mic', title: function (S, it) { return D.KINDS[it.kind].name; }, render: function (r, S, it, done) { done(); },
  auto: function (S, it, skill) { var d = D.open(S, it); while (!d.over) D.autoStep(S, d, skill); D.finish(S, d); } };
G.scenes.debateInvite = { cls: 'debate-invite', icon: 'mail', title: function () { return 'Покана за дебат'; }, render: function (r, S, it, done) { done(); },
  auto: function (S, it, skill) {
    var p = store(S).plan[it.slot]; if (!skill && G.chance(S, .15)) return D.decline(S, it.slot);
    var pick = 0; if (skill && p.opts.length > 1) { var v = -1e9; p.opts.forEach(function (o, i) { var s = 0; o.aud.forEach(function (g) { p.issues.forEach(function (is) { s += fit(S, 'me', g, is) - fit(S, o.opps[0], g, is); }); }); if (s > v) { v = s; pick = i; } }); } else pick = G.int(S, 0, p.opts.length - 1);
    D.accept(S, it.slot, pick);
    if (skill && S.queue[0] === it) { E.done(S); if (!S.queue.length) ['debatePrep', 'debateSpar', 'debatePrep'].forEach(function (a) { if (S.money > 12000 && S.energy > 45 && G.chance(S, skill * .7) && G.Actions.can(S, G.Actions.get(a)) === true) G.Actions.run(S, a); }); }
  } };
})();
