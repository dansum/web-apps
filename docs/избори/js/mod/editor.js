/* Собствени сценарии: описание, проверка и включване в играта. Без DOM.
   Описанието може да идва от чужда връзка, затова всичко минава през clean(): само познати полета, граници и чист текст. */
(function () {
'use strict';
var X = G.Editor = { rev: 0 }, M = G.Meta;
X.MAX = { sit: 12, lib: 20 };
X.PICS = [['landmark', 'Парламент'], ['megaphone', 'Площад'], ['tv', 'Телевизия'], ['coins', 'Пари'], ['graduation-cap', 'Училище'], ['heart-pulse', 'Болница'], ['gavel', 'Съд'], ['tractor', 'Село'], ['zap', 'Енергия'], ['globe', 'Свят'], ['monitor-smartphone', 'Технологии'], ['shield', 'Полиция'], ['home', 'Семейство'], ['factory', 'Завод'], ['users', 'Събрание'], ['vote', 'Гласуване'], ['waves', 'Бедствие'], ['bus', 'Път'], ['leaf', 'Природа']];
X.LOOKS = [['red', 'мъж с вратовръзка'], ['hora', 'жена с кок и очила'], ['nova', 'мъж с вдигнат пръст'], ['prog', 'жена с папка'], ['narod', 'мъж с мустаци'], ['reg', 'мъж с телефон'], ['eco', 'жена с дълга коса']];
X.GOALS = [['share', 'Дял от гласовете'], ['seats', 'Брой места'], ['first', 'Първо място'], ['gov', 'Участие в правителство']];
var ORIG = G.RIVALS.map(function (r) { return G.clone(r); });
function txt(s, n) { return String(s === undefined || s === null ? '' : s).replace(/<\/?[a-z][^<>]{0,80}>/gi, ' ').replace(/ & /g, ' и ').replace(/[<>"&{}\\\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/'/g, '’').replace(/\s+/g, ' ').trim().slice(0, n); }
function num(v, a, b, d, k) { v = +v; if (!isFinite(v)) v = d; var p = Math.pow(10, k || 0); return Math.round(G.clamp(v, a, b) * p) / p; }
function one(v, L, d) { return L.indexOf(v) >= 0 ? v : d; }
X.text = txt;
X.option = function () { return { l: '', r: '', g: {}, t: 0, m: 0, i: '', d: 0, x: false }; };
X.situation = function () { return { w: 2, h: '', b: '', p: 'megaphone', o: [X.option(), X.option()] }; };
X.blank = function () { return { v: 1, name: '', line: '', weeks: 10, start: 5, money: 90000, goal: { k: 'share', n: 15 }, heat: 'mild', seed: 1000 + Math.floor(Math.random() * 9000), only: false, easy: true, hide: true, ask: ['', '', ''], sal: {}, riv: ORIG.map(function (r) { return { id: r.id, name: r.name, short: r.short, leader: r.leader, line: r.line, color: r.color, start: r.start, look: r.id, iss: r.issues.slice() }; }), sit: [] }; };
/* Чужд или свой обект → безопасно описание. Връща null, ако не прилича на сценарий */
X.clean = function (d) {
  if (!d || typeof d !== 'object' || Array.isArray(d) || +d.v !== 1) return null; var b = X.blank(), g = d.goal && typeof d.goal === 'object' ? d.goal : {}, o;
  o = { v: 1, name: txt(d.name, 40), line: txt(d.line, 220), weeks: num(d.weeks, 4, 14, 10), start: num(d.start, 1, 40, 5, 1), money: num(d.money, 5000, 600000, 90000), goal: { k: one(g.k, ['share', 'seats', 'first', 'gov'], 'share'), n: 0 }, heat: one(d.heat, ['mild', 'spicy'], 'mild'), seed: num(d.seed, 1, 999999999, 1000), only: d.only === true, easy: d.easy === true, hide: d.hide === true, ask: [0, 1, 2].map(function (i) { return txt((Array.isArray(d.ask) ? d.ask : [])[i], 160); }), sal: {}, riv: [], sit: [] };
  if (G.Realism && G.Realism.HEATS && !G.byId(G.Realism.HEATS, o.heat)) o.heat = G.Realism.HEATS[0].id; if (G.Realism && G.byId(G.Realism.HEATS, d.heat)) o.heat = d.heat;
  o.goal.n = o.goal.k === 'share' ? num(g.n, 4, 60, 15) : o.goal.k === 'seats' ? num(g.n, 1, 200, 40) : 0;
  G.ISSUE_IDS.forEach(function (k) { var v = num((d.sal || {})[k], .5, 2.5, 1, 1); if (v !== 1) o.sal[k] = v; });
  b.riv.forEach(function (r) { var q = (Array.isArray(d.riv) ? d.riv : []).filter(function (z) { return z && z.id === r.id; })[0] || r, iss = Array.isArray(q.iss) ? q.iss : r.iss;
    o.riv.push({ id: r.id, name: txt(q.name, 30) || r.name, short: txt(q.short, 4) || r.short, leader: txt(q.leader, 32) || r.leader, line: txt(q.line, 110) || r.line, color: /^#[0-9a-f]{6}$/i.test(q.color) ? q.color : r.color, start: num(q.start, 1, 60, r.start, 1), look: one(q.look, X.LOOKS.map(function (l) { return l[0]; }), r.id), iss: r.iss.map(function (v, i) { return num(iss[i], -2, 2, v); }) }); });
  (Array.isArray(d.sit) ? d.sit : []).slice(0, X.MAX.sit).forEach(function (s) { if (!s || typeof s !== 'object') return; var pics = X.PICS.map(function (p) { return p[0]; });
    o.sit.push({ w: num(s.w, 2, 14, 2), h: txt(s.h, 90), b: txt(s.b, 420), p: one(s.p, pics, 'megaphone'), o: (Array.isArray(s.o) ? s.o : []).slice(0, 4).map(function (a) { a = a && typeof a === 'object' ? a : {}; var gr = {}; G.GROUPS.forEach(function (z) { var v = num((a.g || {})[z.id], -3, 3, 0); if (v) gr[z.id] = v; });
      return { l: txt(a.l, 110), r: txt(a.r, 300), g: gr, t: num(a.t, -5, 5, 0), m: num(a.m, -60000, 60000, 0), i: one(a.i, G.ISSUE_IDS, ''), d: num(a.d, -1, 1, 0), x: a.x === true }; }) }); });
  return o;
};
/* Какво липсва, за да може да се играе: [[раздел, текст]] */
X.check = function (d) {
  var e = []; if (!d.name) e.push(['base', 'Сценарият няма име.']); if (!d.line) e.push(['base', 'Полето „За какво става дума“ е празно.']);
  d.sit.forEach(function (s, i) { var n = 'Ситуация ' + (i + 1); if (!s.h) e.push(['sit', n + ' няма заглавие.']); if (!s.b) e.push(['sit', n + ': полето „Какво се случва“ е празно.']); if (s.o.length < 2) e.push(['sit', n + ' трябва да има поне два отговора.']); if (s.o.some(function (o) { return !o.l; })) e.push(['sit', n + ' има празен отговор.']); });
  d.sit.forEach(function (s, i) { if (s.w > d.weeks) e.push(['sit', 'Ситуация ' + (i + 1) + ' е в седмица ' + s.w + ', а кампанията свършва в седмица ' + d.weeks + '.']); });
  d.riv.forEach(function (r, i) { if (!String(r.name).trim()) e.push(['riv', 'Партия ' + (i + 1) + ' няма име.']); else if (!String(r.leader).trim()) e.push(['riv', '„' + r.name + '“ няма лидер.']); });
  if (d.only && !d.sit.length) e.push(['sit', 'Включено е „Само моите ситуации“, но още няма нито една.']);
  var names = d.riv.map(function (r) { return r.name.toLowerCase(); }); if (names.some(function (n, i) { return names.indexOf(n) !== i; })) e.push(['riv', 'Две партии имат еднакво име.']); return e;
};
/* Ефектът е половината от написаното за решението: до трима печеливши и нито един губещ значи, че решението няма цена */
X.warn = function (s) { return s.o.length > 1 && s.o.some(function (o) { var up = 0, dn = 0; for (var k in o.g) o.g[k] > 0 ? up++ : dn++; return up && !dn && o.t >= 0 && o.m >= 0; }); };
function rival(r, q) {
  var o = G.byId(ORIG, r.id), same = !q || q.iss.join() === o.issues.join(); for (var k in o) r[k] = G.clone(o[k]); delete r.look; if (!q) return;
  r.name = q.name; r.short = q.short; r.leader = q.leader; r.line = q.line; r.color = q.color; r.start = q.start; r.look = q.look; r.issues = q.iss.slice(); if (same) return;
  /* нови позиции: симпатиите на групите и мястото на компаса идват от тях, а не от старата партия */
  var is = {}; G.ISSUE_IDS.forEach(function (i, n) { is[i] = q.iss[n]; }); var f = M.fit(is), avg = G.sum(Object.keys(f).map(function (g) { return f[g]; })) / 8; r.aff = {}; for (var g in f) r.aff[g] = Math.round(G.clamp((f[g] - avg) * .09, -7, 7) * 10) / 10;
  r.pos = M.compass(is); r.style.focus = Object.keys(f).sort(function (a, b) { return f[b] - f[a]; }).slice(0, 3);
}
function goal(g) {
  function el(m) { return (m.el || [])[0]; } if (g.k === 'seats') return { text: 'Поне ' + G.pl(g.n, 'място', 'места') + ' в парламента', test: function (S, m) { return el(m) && el(m).seats >= g.n; } };
  if (g.k === 'first') return { text: 'Първа политическа сила', test: function (S, m) { return el(m) && el(m).rank === 1; } }; if (g.k === 'gov') return { text: 'Влез в правителство', test: function (S, m) { return (m.gov || []).some(function (x) { return x.type !== 'opposition'; }); } };
  return { text: 'Поне ' + g.n + '% от гласовете', test: function (S, m) { return el(m) && el(m).share >= g.n; } };
}
var SC = { id: 'custom', custom: true, icon: 'pen-line', level: 'Собствен', has: [], limit: '' }; M.SCENARIOS.push(SC);
function fill(d) {
  var n = d ? d.sit.length : 0; SC.name = d ? d.name || 'Собствен сценарий' : 'Собствен сценарий'; SC.line = d ? d.line : ''; SC.start = d ? d.start : 3; SC.money = d ? d.money : 90000; SC.weeks = SC.lock = d ? d.weeks : 10; var ls = G.byId(M.SCENARIOS, 'lesson'); SC.acts = d && d.easy ? ls.acts : undefined; SC.screens = d && d.easy ? ls.screens : undefined; SC.goal = goal(d ? d.goal : { k: 'share', n: 15 });
  SC.has = d ? ['Начален дял ' + G.pct(d.start), n ? G.pl(n, 'собствена ситуация', 'собствени ситуации') : 'Обичайните ситуации на играта'] : []; SC.limit = d && d.only ? 'Излизат само ситуациите от този сценарий. Дебатите, новините и нападенията от съперници остават.' : 'Ситуациите от този сценарий се редуват с обичайните.';
}
fill(null);
SC.setup = function (S) { var d = X.of(S); if (!d) return; if (d.easy) { var tr = S.parties.me.trust; M.classSetup(S); S.parties.me.trust = tr; } for (var k in d.sal) S.salience[k] = d.sal[k]; d.sit.forEach(function (s, i) { S.m.events.sched.push({ id: 'cus_' + i, due: Math.min(s.w, d.weeks), c: {} }); }); S.m.events.sched.sort(function (a, b) { return a.due - b.due; }); };
/* Нечестният ход влиза в „Почтеност“ на равносметката */
var choose1 = G.Events.choose; G.Events.choose = function (S, it, i) { var r = choose1(S, it, i), q = /^cus_/.test(it.id) && G.Events.get(it.id); if (q && r && !r.error && q.options[i] && q.options[i].unfair) { var c = S.m.meta.cats; c.dark = (c.dark || 0) + 1; } return r; };
X.of = function (S) { return S && S.scenario === 'custom' && S.m && S.m.meta && S.m.meta.draft && S.m.meta.draft.custom ? S.m.meta.draft.custom : null; };
var cur = '';
/* Включва сценарий (или връща обикновената игра при null). Сменя партиите на място, защото другите модули пазят връзки към тях */
X.use = function (d) {
  d = d ? X.clean(d) : null; var key = d ? JSON.stringify(d) : ''; if (key === cur) return; cur = key; X.rev++;
  G.RIVALS.forEach(function (r) { rival(r, d && G.byId(d.riv, r.id)); }); fill(d);
  Object.keys(G.Events.all).forEach(function (k) { if (/^cus_/.test(k)) { delete G.Events.all[k]; delete G.Crises.list[k]; } });
  if (d) d.sit.forEach(function (s, i) { G.Events.all['cus_' + i] = { id: 'cus_' + i, kind: 'custom', tag: 'Сценарият', icon: s.p, issue: (s.o.filter(function (o) { return o.i; })[0] || {}).i || null, head: s.h, body: s.b, options: s.o.map(function (o) {
    var x = { label: o.l, result: o.r || 'Решението е взето. Хората го обсъждат.', fx: { groups: {} } }; for (var g in o.g) x.fx.groups[g] = o.g[g] * .9; if (o.t) x.fx.trust = o.t; if (o.m) x.fx.money = o.m; if (o.x) { x.fx.risk = 10; x.unfair = 1; } if (o.i) { x.fx.sal = {}; x.fx.sal[o.i] = .25; if (o.d) { x.dir = {}; x.dir[o.i] = o.d; } } return x; }) }; });
};
var create0 = M.create; M.create = function (d) { X.use(d && d.scenario === 'custom' ? d.custom : null); if (d && d.scenario === 'custom') { d = G.clone(d); d.custom = X.clean(d.custom) || X.blank(); } return create0(d); };
/* Чакаща ситуация от собствен сценарий е позната, ако описанието ѝ е в самия запис */
X.knows = function (S, id) { var d = X.of(S), m = /^cus_(\d{1,2})$/.exec(id); return !!(d && m && Array.isArray(d.sit) && d.sit[+m[1]]); };
/* Готов пример, от който учителят може да тръгне */
X.example = function () {
  var d = X.blank(); d.name = 'Спорът за язовира'; d.line = 'В малък град искат нов язовир. Едни виждат вода и работа, други се боят за реката и къщите си. Цялата страна вече говори за това.'; d.weeks = 6; d.start = 8; d.goal = { k: 'share', n: 14 }; d.sal = { green: 2, local: 1.6 }; d.seed = 2468;
  d.sit = [
    { w: 2, h: 'Язовир или река?', b: 'Кметът иска язовир, за да няма режим на водата. Хора от три села идват в щаба ти. Ако язовирът се построи, водата ще залее къщите им.', p: 'waves', o: [
      { l: 'Подкрепяме язовира. Водата е за всички.', r: 'В града се зарадваха. В трите села свалиха плакатите ти.', g: { families: 2, regions: 1, youth: -2 }, t: 0, m: 0, i: '', d: 0 },
      { l: 'Против сме. Първо да се поправят тръбите.', r: 'В селата те посрещат с баница. В града питат кога ще има вода.', g: { youth: 2, lost: 1, families: -2 }, t: 0, m: 0, i: '', d: 0 },
      { l: 'Първо искаме независими експерти да проверят проекта.', r: 'И двете страни са малко недоволни, но се съгласяват да изчакат.', g: { 'public': 1, regions: -1 }, t: 1, m: -4000, i: '', d: 0 }] },
    { w: 3, h: 'Кой ще плати за преместването?', b: 'Около 140 семейства трябва да напуснат домовете си. Парите, които държавата предлага, стигат само за половин апартамент.', p: 'home', o: [
      { l: 'Пълно обезщетение, дори язовирът да закъснее', r: 'Семействата подписват първите документи. Икономистите питат откъде ще дойдат парите.', g: { regions: 2, seniors: 1, business: -2 }, t: 0, m: 0, i: 'local', d: 1 },
      { l: 'Да се плати, колкото позволява бюджетът', r: 'Парите в бюджета стигат. Хората от селата си тръгват мълчаливо.', g: { business: 2, regions: -2 }, t: 0, m: 0, i: 'local', d: -1 }] },
    { w: 4, h: 'Протест на моста', b: 'Млади хора протестират срещу язовира и спират движението за един час. Шофьорите свирят, а телевизията излъчва на живо. Всички чакат да чуят какво ще кажеш.', p: 'megaphone', o: [
      { l: 'Отиваме при протестиращите', r: 'Снимката ти на моста обикаля социалните мрежи. Шофьорите от задръстването са ядосани.', g: { youth: 2, lost: 1, families: -1, seniors: -1 }, t: 0, m: 0, i: 'order', d: -1 },
      { l: 'Искаме движението по моста да тръгне веднага', r: 'Колите тръгват. Протестът се мести пред твоя щаб.', g: { seniors: 2, business: 1, youth: -2 }, t: 0, m: 0, i: 'order', d: 1 },
      { l: 'Каним двете страни на разговор', r: 'Разговорът е дълъг и не стига до решение, но всички се изслушват.', g: { 'public': 1 }, t: 1, m: -2000, i: '', d: 0 }] }];
  return X.clean(d);
};
/* Библиотека в браузъра */
X.lib = function () { var L = M.store.get('scen'); return (Array.isArray(L) ? L : []).map(function (x) { var d = x && X.clean(x.d); return d ? { id: String(x.id).replace(/[^a-z0-9]/g, '').slice(0, 12), t: +x.t || 0, d: d } : null; }).filter(Boolean).slice(0, X.MAX.lib); };
X.save = function (id, d) { var L = X.lib(), o = id && G.byId(L, id); if (o) { o.d = X.clean(d); o.t = Date.now(); } else { if (L.length >= X.MAX.lib) return null; id = Math.random().toString(36).slice(2, 9); L.unshift({ id: id, t: Date.now(), d: X.clean(d) }); } M.store.set('scen', L); return id; };
X.drop = function (id) { M.store.set('scen', X.lib().filter(function (x) { return x.id !== id; })); };
})();
