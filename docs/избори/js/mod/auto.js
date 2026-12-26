/* Повтарящи се действия: играчът ги включва и изключва, а щабът ги изпълнява в началото на всяка седмица или тримесечие.
   S.m.auto = { week: {id: {on, t}}, gov: {id: {on, t}}, keep: €, free: {week, gov} време за играча, max: {week, gov} най-висока цена, ord: {week, gov} ред, key, ran: {id:1}, last: {key, rows:[{id, s:'ok'|'no'|'wait', x}]} }.
   Ползват се същите правила и цени като при ръчно действие (G.Actions.run, Q.act). Няма достъп до DOM. */
(function () {
'use strict';
var A = G.Auto = {}, E = G.Engine, Q = G.Government;
var KNOWN = 'Вече знаеш достатъчно по всички теми.';
A.KEEP = [0, 10000, 25000, 50000, 100000]; A.MAX = [0, 10000, 20000, 30000, 50000]; A.LOW = 20; /* под толкова енергия щабът не праща лидера никъде */
var seats = function (S, r) { return G.region(r).seats; };
function best(S, id, f) { var a = G.Actions.get(id), b = null; G.REGIONS.forEach(function (r) { if (!r.seats || G.Actions.can(S, a, r.id) !== true) return; var v = f(r.id); if (!b || v > b.v) b = { v: v, t: r.id }; }); return b ? b.t : null; }
function org(S, r) { return S.parties.me.org[r] || 0; }
function less(S, id, r) { var n = ((A.data(S).n || {})[id] || {})[r] || 0; return Math.pow(.5, n); } /* да не е все в един район */
/* pick: сам избира цел; when: true или защо изчаква */
A.WEEK = [
  { id: 'crewup' },
  { id: 'rest', note: 'Само ако енергията е под 45.', when: function (S) { return S.energy < 45 || 'Енергията стига.'; } },
  { id: 'driver', note: 'Само ако енергията е под 80.', when: function (S) { return S.energy < 80 || 'Енергията стига.'; } },
  { id: 'fund' },
  { id: 'study', auto: 'Най-слабата тема', pick: function (S) { return G.Learn.weakest(S); }, when: function (S) { return G.Learn.AREAS.some(function (x) { return G.Learn.level(S, x.id) < 3; }) || KNOWN; } },
  { id: 'org', auto: 'Щабът избира района', note: 'Първо големите райони, в които структурата е слаба.', pick: function (S) { return best(S, 'org', function (r) { return seats(S, r) / (1 + 1.5 * org(S, r)); }); } },
  { id: 'gotv', auto: 'Щабът избира района', pick: function (S) { return best(S, 'gotv', function (r) { return seats(S, r) * org(S, r) / (1 + ((S.gotv[r] || {}).me || 0)); }); } },
  { id: 'doors', auto: 'Щабът избира района', pick: function (S) { return best(S, 'doors', function (r) { return seats(S, r) * (1 + .3 * org(S, r)) * less(S, 'doors', r); }); } },
  { id: 'meet', auto: 'Групата, с която не сте се виждали скоро', pick: function (S) { var m = S.m.meets || {}; return G.GROUPS.slice().sort(function (a, b) { return (m[a.id] || 0) - (m[b.id] || 0); })[0].id; } },
  { id: 'posters', auto: 'Щабът избира района', pick: function (S) { return best(S, 'posters', function (r) { return seats(S, r) * less(S, 'posters', r); }); } },
  { id: 'pp_recruit' },
  { id: 'team', note: 'Само ако единството е под 75.', when: function (S) { return S.parties.me.unity < 75 || 'Партията е достатъчно единна.'; } },
  { id: 'pp_train', auto: 'Най-слабата характеристика', kind: 'stat' }
];
A.GOV = [
  { id: 'promise', name: 'Предимство за обещание', icon: 'zap', ap: 1, auto: 'Обещанието с най-близък срок', kind: 'prom', note: 'Работи, когато законът по обещанието е приет.' },
  { id: 'party' }, { id: 'fund' }, { id: 'tour' },
  { id: 'study', auto: 'Най-слабата тема', pick: function (S) { return Q.targets(S, G.byId(Q.ACTS, 'study')).sort(function (a, b) { return G.Learn.points(S, a) - G.Learn.points(S, b); })[0]; }, when: function (S) { return Q.targets(S, G.byId(Q.ACTS, 'study')).length > 0 || KNOWN; } },
  { id: 'council', note: 'С най-недоволния партньор, ако доволството му е под 70.', pick: function (S) { return worst(S); }, when: function (S) { var p = worst(S); return !p ? 'Нямаш партньори в кабинета.' : (S.m.government.sat[p] || 0) < 70 || 'Партньорите са доволни.'; } },
  { id: 'address', note: 'Само ако доверието е поне 50. Под 45 обръщението вреди.', when: function (S) { return S.parties.me.trust >= 50 || 'Доверието е ниско.'; } },
  { id: 'experts' }, { id: 'report' }
];
function worst(S) { var V = S.m.government; return Q.targets(S, G.byId(Q.ACTS, 'council')).sort(function (a, b) { return (V.sat[a] || 0) - (V.sat[b] || 0); })[0]; }
A.data = function (S) { var d = G.m(S, 'auto', {}); d.week = d.week || {}; d.gov = d.gov || {}; if (d.keep === undefined) d.keep = 10000; d.free = d.free && typeof d.free === 'object' ? d.free : { week: 0, gov: 2 }; d.max = d.max || { week: 20000, gov: 0 }; d.ord = d.ord || { week: [], gov: [] }; d.ran = d.ran || {}; return d; };
A.mode = function (S) { return S.phase === 'campaign' ? 'week' : S.phase === 'government' && S.m.government && S.m.government.stage === 'play' ? 'gov' : null; };
A.act = function (m, it) { return it.name ? it : m === 'week' ? G.Actions.get(it.id) : G.byId(Q.ACTS, it.id); };
/* Действията, които сега имат смисъл; включеното се вижда винаги, за да може да се изключи */
A.list = function (S) { var m = A.mode(S); if (!m) return []; return (m === 'week' ? A.WEEK : A.GOV).filter(function (it) { var a = A.act(m, it); if (!a) return false; if (A.on(S, it.id)) return true; return m === 'week' ? !a.show || a.show(S) || it.id === 'gotv' : !a.r || a.r.indexOf(S.gov.role) >= 0; }).map(function (it, i) { var k = A.data(S).ord[m].indexOf(it.id); return { it: it, k: (A.on(S, it.id) ? 0 : 1000) + (k < 0 ? 100 + i : k) }; }).sort(function (a, b) { return a.k - b.k; }).map(function (x) { return x.it; }); };
/* Мести включено действие с едно място напред */
A.up = function (S, id) { var m = A.mode(S); if (!m) return; var L = A.list(S).filter(function (it) { return A.on(S, it.id); }).map(function (it) { return it.id; }), i = L.indexOf(id); if (i < 1) return; L[i] = L[i - 1]; L[i - 1] = id; A.data(S).ord[m] = L; };
/* В началото на нова кампания или нов кабинет старите настройки чакат: започват от втората седмица или ако играчът потвърди */
A.waits = function (S) { var m = A.mode(S), d; if (!m || (m === 'week' ? S.week : S.m.government.q) !== 1) return false; d = A.data(S); return d.key !== key(S) && d.go !== key(S) && d.set !== key(S) && Object.keys(d[m]).some(function (k) { return d[m][k].on; }); };
A.start = function (S) { A.data(S).go = key(S); };
A.has = function (S, id) { return A.list(S).some(function (it) { return it.id === id; }); };
A.on = function (S, id) { var m = A.mode(S), x = m && A.data(S)[m][id]; return !!(x && x.on); };
A.set = function (S, id, on, t) { var m = A.mode(S), d = A.data(S), x; if (!m) return; if (!A.waits(S)) d.set = key(S); x = d[m][id] = d[m][id] || {}; if (on !== undefined && on !== null) x.on = !!on;  if (t !== undefined) x.t = t === '' ? null : t; };
A.target = function (S, id) { var x = A.data(S)[A.mode(S)][id]; return x && x.t !== undefined ? x.t : null; };
A.options = function (S, it) { var a = A.act(A.mode(S), it); return !it.auto ? [] : it.kind === 'prom' ? S.m.government.prom.filter(function (p) { return p.to === 'public' && p.due < 90 && !p.done; }).map(function (p) { return { id: p.id, n: p.text }; }) : it.kind === 'stat' ? G.People.STATS.map(function (x) { return { id: x.id, n: x.name }; }) : a.target === 'group' ? G.GROUPS.map(function (x) { return { id: x.id, n: x.name }; }) : a.target === 'region' ? G.REGIONS.filter(function (r) { return r.seats; }).sort(function (a, b) { return b.seats - a.seats; }).map(function (r) { return { id: r.id, n: r.name + ', ' + G.pl(r.seats, 'място', 'места') }; }) : (A.mode(S) === 'gov' ? G.Learn.AREAS.filter(function (x) { return x.id !== 'field' && x.id !== 'media'; }) : G.Learn.AREAS).map(function (x) { return { id: x.id, n: x.name }; }); };
A.time = function (S) { var m = A.mode(S); return G.sum(A.list(S).filter(function (it) { return A.on(S, it.id); }).map(function (it) { var a = A.act(m, it); return m === 'week' ? G.Actions.cost(S, a, undefined).ap : a.ap; })); };
function key(S) { return S.phase === 'campaign' ? S.cycle + 'w' + S.week : S.cycle + 'g' + S.m.government.q; }
function money(S, d, cost, m) { if (!(cost > 0)) return true; if (d.max[m] && cost > d.max[m]) return 'Струва ' + G.eur(cost) + ', а ти позволяваш до ' + G.eur(d.max[m]) + '.'; if (cost > S.money) return 'Струва ' + G.eur(cost) + ', а в касата има ' + G.eur(Math.max(0, Math.floor(S.money))) + '.'; return S.money - cost >= d.keep || 'Струва ' + G.eur(cost) + ' и в касата ще останат под ' + G.eur(d.keep) + '.'; }
function FREE(n) { return n === 1 ? 'Последната единица време е запазена за теб.' : 'Последните ' + n + ' единици време са запазени за теб.'; }
function one(S, d, m, it) {
  var a = A.act(m, it), w = it.when ? it.when(S) : true, x = d[m][it.id], t, ok, c, r, was = ''; if (w !== true) return { s: 'wait', x: w };
  if (it.id === 'promise') { var L = S.m.government.prom.filter(function (p) { return p.law && !p.done && p.to === 'public'; }).sort(function (p, q) { return (q.id === x.t) - (p.id === x.t) || p.due - q.due || q.run - p.run; }); if (!L.length) return { s: 'wait', x: 'Няма обещание с приет закон.' }; if (d.free[m] && S.m.government.ap - 1 < d.free[m]) return { s: 'no', x: FREE(d.free[m]) }; r = Q.run(S, L[0].id); return r.error ? { s: 'no', x: r.error } : { s: 'ok', x: L[0].text + ', вече ' + Math.round(r.run) + '%' }; }
  t = x.t === undefined ? null : x.t;
  if (m === 'week' && it.id === 'gotv' && !E.isOfficial(S)) return { s: 'wait', x: 'Започва с официалната кампания.' };
  if (m === 'week' && a.show && !a.show(S)) return { s: 'wait', x: 'Сега не е възможно.' };
  if (t !== null && a.target === 'area' && G.Learn.level(S, t) >= 3) { was = 'Избраната тема е научена.'; t = null; } /* сменя се с най-слабата */
  if (t !== null && it.id === 'org' && org(S, t) >= 5) { was = 'В избрания район структурата е пълна.'; t = null; }
  if (t === null && it.pick) { t = it.pick(S); if (t === null || t === undefined) { ok = m === 'week' && a.target === 'region' ? G.Actions.can(S, a, G.REGIONS[0].id) : Q.can && m === 'gov' ? Q.can(S, a) : true; return { s: 'no', x: ok === true ? 'Няма подходяща цел.' : ok }; } }
  if (t === null) t = undefined;
  ok = m === 'week' ? G.Actions.can(S, a, t) : Q.can(S, a); if (ok !== true) return { s: 'no', x: ok };
  c = m === 'week' ? G.Actions.cost(S, a, t) : { money: a.money || 0, energy: 0 };
  if ((ok = money(S, d, c.money, m)) !== true) return { s: 'no', x: ok };
  if (m === 'week' && c.money > 0 && S.spent + c.money > G.RULES.SPEND_CAP) return { s: 'no', x: 'Ще надхвърлиш законовия таван за кампанията.' };
  if (c.energy > 0 && S.energy - c.energy < A.LOW) return { s: 'no', x: 'Лидерът е твърде изморен.' };
  if (d.free[m] && (m === 'week' ? c.ap > 0 && S.ap - c.ap < d.free[m] : S.m.government.ap - a.ap < d.free[m])) return { s: 'no', x: FREE(d.free[m]) };
  r = m === 'week' ? G.Actions.run(S, it.id, t) : Q.act(S, it.id, t); if (r.error) return { s: 'no', x: r.error };
  if (a.target === 'region') { d.n = d.n || {}; d.n[it.id] = d.n[it.id] || {}; d.n[it.id][t] = (d.n[it.id][t] || 0) + 1; }
  return { s: 'ok', was: was, paid: c.money > 0 ? c.money : 0, x: a.target === 'region' ? G.region(t).name : a.target === 'area' ? G.Learn.area(t).name : a.target === 'group' ? G.byId(G.GROUPS, t).name : a.target === 'partner' ? S.parties[t].name : it.kind === 'stat' && t ? G.byId(G.People.STATS, t).name : '' };
}
/* Веднъж на седмица или тримесечие, щом няма чакащ въпрос. Връща редовете, ако е направено нещо, иначе null */
A.tick = function (S) {
  var m = A.mode(S); if (!m || S.queue.length) return null; var d = A.data(S), k = key(S); if (d.key === k || A.waits(S)) return null;
  if (d.cur !== k) { d.cur = k; d.ran = {}; d.rows = []; if (m === 'week' && S.week === 1) d.n = {}; }
  var L = A.list(S).filter(function (it) { return d[m][it.id] && d[m][it.id].on; });
  for (var i = 0; i < L.length; i++) { if (d.ran[L[i].id]) continue; if (S.queue.length) return null; d.ran[L[i].id] = 1; var r = one(S, d, m, L[i]); r.id = L[i].id; r.n = A.act(m, L[i]).name; d.rows.push(r); }
  var old = (d.last && d.last.rows) || []; d.rows.forEach(function (r) { r.same = old.some(function (o) { return o.id === r.id && o.s === r.s; }) ? 1 : 0; }); /* повторен пропуск не вика за внимание */
  d.key = k; d.last = { k: k, rows: d.rows }; d.rows = []; return d.last.rows.length ? d.last.rows : null;
};
A.row = function (S, id) { var d = A.data(S); return d.last && A.mode(S) && d.last.k === key(S) ? d.last.rows.filter(function (r) { return r.id === id; })[0] || null : null; };
})();
