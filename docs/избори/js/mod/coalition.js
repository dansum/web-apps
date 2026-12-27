/* Коалиция: трите проучвателни мандата по чл. 99, преговори, гласуване в залата. Без DOM.
   S.m.coalition = C. „Сделката“ D = {holder, pm:pid, expert:bool, partners:{pid:'full'|'support'}, min:{министерство:pid}, prog:{тема:-2..2}, agree, rot:pid|null, speaker:pid|null} */
(function () {
'use strict';
var K = G.Coalition = {}, R = G.RULES, clamp = G.clamp;
K.GROUP_MIN = 10; /* най-малко депутати за парламентарна група */
K.DAYS = 7;
K.PRICE = 15; /* колко неохотно се влиза във власт: главният регулатор на трудността */
/* w: обща тежест на министерството, i: темата му */
K.MIN = [
  ['fin', 'Финанси', 3, 'tax', 'coins'], ['mvr', 'Вътрешни работи', 3, 'order', 'shield'], ['reg', 'Регионално развитие', 2.8, 'local', 'map-pinned'],
  ['just', 'Правосъдие', 2.5, 'justice', 'scale'], ['energy', 'Енергетика', 2.5, 'green', 'zap'], ['health', 'Здравеопазване', 2.4, 'health', 'heart-pulse'],
  ['soc', 'Труд и социална политика', 2.4, 'welfare', 'hand-heart'], ['edu', 'Образование и наука', 2.2, 'edu', 'graduation-cap'], ['foreign', 'Външни работи', 2.2, 'europe', 'globe'],
  ['def', 'Отбрана', 2, 'europe', 'medal'], ['trans', 'Транспорт', 2, 'local', 'compass'], ['eco', 'Икономика', 2, 'tax', 'briefcase'],
  ['agri', 'Земеделие', 1.9, 'local', 'wheat'], ['env', 'Околна среда', 1.6, 'green', 'leaf'], ['digi', 'Електронно управление', 1.5, 'digital', 'monitor-smartphone'],
  ['cult', 'Култура', 1.2, null, 'feather'], ['tour', 'Туризъм', 1.2, null, 'waves'], ['sport', 'Младеж и спорт', 1.1, null, 'trophy']
].map(function (a) { return { id: a[0], name: a[1], w: a[2], issue: a[3], icon: a[4] }; });
K.min = function (id) { return G.byId(K.MIN, id); };
K.C = function (S) { return S.m.coalition; };
function mk(k, v) { var o = {}; o[k] = v; return o; }
var P = function (S, p) { return S.parties[p]; };
K.nm = function (S, p) { return p === 'me' ? 'твоята партия' : '„' + P(S, p).name + '“'; };
K.seats = function (S, p) { return (S.result && S.result.seats && S.result.seats[p]) || 0; };
K.inHouse = function (S) { return Object.keys((S.result && S.result.seats) || {}).filter(function (p) { return S.parties[p] && K.seats(S, p) > 0; })
  .sort(function (a, b) { return K.seats(S, b) - K.seats(S, a) || ((S.result.votes || {})[b] || 0) - ((S.result.votes || {})[a] || 0) || S.order.indexOf(a) - S.order.indexOf(b); }); };
K.groups = function (S) { return K.inHouse(S).filter(function (p) { return K.seats(S, p) >= K.GROUP_MIN; }); };
K.sum = function (S, list) { return G.sum(list.map(function (p) { return K.seats(S, p); })); };

/* ---- съвместимост 0–100 и червени линии ---- */
K.ownCompat = function (S, a, b) {
  var x = P(S, a), y = P(S, b), t = 0, w = 0;
  G.ISSUE_IDS.forEach(function (i) { var u = x.issues[i] || 0, v = y.issues[i] || 0, k = 1 + (Math.abs(u) + Math.abs(v)) / 2; t += k * Math.abs(u - v); w += k * 2.6; });
  var d = Math.hypot(x.pos[0] - y.pos[0], x.pos[1] - y.pos[1]);
  return clamp(100 * (.6 * (1 - t / w) + .4 * (1 - d / 42)), 0, 100);
};
K.compat = function (S, a, b) {
  if (a === b) return 100; var C = K.C(S), key = a < b ? a + b : b + a; if (C && S.phase === 'coalition') { C.cc = C.cc || {}; if (C.cc[key] !== undefined) return C.cc[key]; }
  function keep(v) { v = Math.round(v); if (C && C.cc && S.phase === 'coalition') C.cc[key] = v; return v; }
  try { if (G.Rivals && G.Rivals.compat) { var v = G.Rivals.compat(S, a, b); if (v && typeof v === 'object') v = v.score !== undefined ? v.score : v.v; if (typeof v === 'number' && isFinite(v)) return keep(clamp(v, 0, 100)); } } catch (e) {}
  return keep(K.ownCompat(S, a, b));
};
/* Червена линия на a към b. Твоите са обявени в кампанията (S.m.rivals.redlines), чуждите идват от идейната пропаст. */
K.red = function (S, a, b) {
  var r = (S.m.rivals && S.m.rivals.redlines) || [], C = K.C(S);
  if (a === 'me') return Array.isArray(r) && r.indexOf(b) >= 0;
  if (b === 'me') return Array.isArray(r) && r.indexOf(a) >= 0 ? 'mine' : false;
  return !!(C && C.red[a] && C.red[a].indexOf(b) >= 0);
};

/* ---- колко струва всяко министерство на партията (сбор 100) ---- */
K.values = function (S, p) {
  var C = K.C(S); C.vals = C.vals || {}; if (C.vals[p]) return C.vals[p];
  var o = {}, t = 0; K.MIN.forEach(function (m) { o[m.id] = m.w * (m.issue ? .55 + .55 * Math.abs(P(S, p).issues[m.issue] || 0) : .8); t += o[m.id]; });
  for (var k in o) o[k] = Math.round(1000 * o[k] / t) / 10; return (C.vals[p] = o);
};
K.cab = function (D) { return [D.holder].concat(Object.keys(D.partners).filter(function (p) { return D.partners[p] === 'full' && p !== D.holder; })); };
K.sup = function (D) { return Object.keys(D.partners).filter(function (p) { return D.partners[p] === 'support'; }); };
K.all = function (D) { return K.cab(D).concat(K.sup(D)); };
K.portfolio = function (S, D, p) { var v = K.values(S, p), t = 0; for (var m in D.min) if (D.min[m] === p) t += v[m] || 0; return t; };

/* ---- полезност на сделката за партия p. Приема при u ≥ 0. Връща {u, parts:[{id,t,v,hid}]} ---- */
K.util = function (S, D, p, o) {
  o = o || {}; var C = K.C(S), x = P(S, p), h = D.holder, full = p === h || D.partners[p] === 'full', cab = K.cab(D), sup = K.sup(D), me = S.parties.me, parts = [];
  function add(id, t, v, hid) { v = Math.round(v * 10) / 10; if (v) parts.push({ id: id, t: t, v: v, hid: !!hid }); }
  var t = 0, w = 0; G.ISSUE_IDS.forEach(function (i) { var a = x.issues[i] || 0, k = .3 + Math.abs(a); t += k * (1 - Math.abs((D.prog[i] || 0) - a)); w += k; });
  add('prog', 'Програмата спрямо нашата', (full ? 22 : 26) * t / w - 6);
  var others = cab.filter(function (q) { return q !== p; }), cs = 0, sw = 0;
  others.forEach(function (q) { var n = K.seats(S, q); cs += n * K.compat(S, p, q); sw += n; });
  if (sw) add('compat', 'Близост с останалите в кабинета', (cs / sw - 50) * (full ? .3 : .15));
  if (h === 'me' && p !== 'me') { add('rel', 'Отношения с теб', (me.rel[p] || 0) * .16); add('rep', 'Доверието в теб и в думата ти', (me.trust - 50) * .12 - (S.flags.brokenPacts || 0) * 5); }
  if (p === 'me') { if (h !== 'me') add('rel', 'Отношения с вносителя', (me.rel[h] || 0) * .1); }
  if (full) { var got = K.portfolio(S, D, p), fair = 100 * K.seats(S, p) / Math.max(1, K.sum(S, cab)); add('min', 'Министерства: тежест ' + Math.round(got) + ' от 100, а справедливо е ' + Math.round(fair), clamp((got - fair) * .8 - (others.length ? 3 : 0), -34, 18)); }
  else add('min', 'Без министри, но и без отговорност', -4);
  if (D.expert) { if (p !== h) add('pm', 'Премиер без партия', 6); else add('pm', 'Отстъпен премиерски пост', -5); }
  else if (D.pm === p) add('pm', 'Премиерът е наш', p === h ? 8 : 24);
  else if (p === h) add('pm', 'Премиерът е чужд', -14);
  else if (D.pm !== h) add('pm', 'Премиерът е от трета партия', -9);
  else if (full && K.seats(S, p) > K.seats(S, h) * .85) add('pm', 'Почти равни сме, а премиерът не е наш', -8);
  if (p !== h) add('base', full ? 'Властта струва гласове' : 'Ще ни обвиняват за чужд кабинет', full ? -K.PRICE : -K.PRICE * .7);
  if (D.agree) add('agree', 'Писмено споразумение', p === h ? -1 : 5);
  if (D.rot) add('rot', 'Ротация на премиера', D.rot === p ? 12 : p === h ? -6 : -2);
  if (D.speaker) add('speaker', 'Председател на парламента', D.speaker === p ? 6 : -1);
  cab.concat(sup).forEach(function (q) { if (q === p) return; var r = K.red(S, p, q); if (r === 'mine') add('red', 'Червена линия, обявена от теб', -8); else if (r) add('red', 'Червена линия: ' + K.nm(S, q), full && cab.indexOf(q) >= 0 ? -30 : -16); });
  var tot = K.sum(S, cab.concat(sup)); if (tot < R.MAJORITY) add('maj', 'Сборът е ' + tot + ' от нужните ' + R.MAJORITY, -14); else if (p !== h && tot - K.seats(S, p) >= R.MAJORITY) add('maj', 'Имате мнозинство и без нас', -5);
  add('press', 'Нови избори, ако и това се провали', [0, 3, 8, 13][C.mandate] + (C.second ? 4 : 0));
  var T = C.talk[p] || {}; if (h === 'me' && T.good) add('good', 'Срещите на четири очи', T.good);
  if (h !== 'me' && C.spoil && p !== 'me') add('spoil', 'Подозрения между партиите', -C.spoil);
  if (p !== h && p !== 'me') add('alt', 'Други възможности', -(C.alt[p] || 0), false);
  if (p !== 'me' && !o.pub) {
    var H = C.hid[p]; if (H) { add('bias', H.bias > 0 ? 'Депутатите им искат да управляват' : 'Вътрешен спор дали да влязат', H.bias, true);
      if (full && p !== h && cab.length > 1) add('must', 'Условие: ' + K.min(H.must).name, D.min[H.must] === p ? 7 : -9, true);
      var gap = Math.abs((D.prog[H.taboo] || 0) - (x.issues[H.taboo] || 0)); if (p !== h) add('taboo', 'Без отстъпка: ' + G.byId(G.ISSUES, H.taboo).name, gap < .6 ? 5 : -5 * Math.min(gap, 2), true); }
  }
  return { u: G.sum(parts.map(function (q) { return q.v; })), parts: parts };
};
K.accept = function (u) { return Math.round(100 / (1 + Math.exp(-u / 7))); };
/* Какво вижда играчът: разкритото е точно, скритото разширява диапазона */
K.view = function (S, D, p) {
  var C = K.C(S), a = K.util(S, D, p), T = C.talk[p] || { rev: {} }, known = 0, unk = 0;
  a.parts.forEach(function (q) { if (!q.hid || T.rev[q.id]) known += q.v; });
  if (p !== 'me') ['bias', 'must', 'taboo'].forEach(function (k) { if (!T.rev[k] && !(k === 'must' && (D.partners[p] !== 'full'))) unk += k === 'bias' ? 6 : 5; });
  return { mid: known, lo: known - unk, hi: known + unk * .8, unk: unk, parts: a.parts.filter(function (q) { return !q.hid || T.rev[q.id]; }) };
};

/* ---- типова сделка: програма по тежест, министерства по реда на най-големите частни ---- */
K.autoDeal = function (S, holder, partners) {
  var D = { holder: holder, pm: holder, expert: false, partners: {}, min: {}, prog: {}, agree: Object.keys(partners).length > 0, rot: null, speaker: null }, C = K.C(S);
  for (var q in partners) D.partners[q] = partners[q];
  var cab = K.cab(D), all = K.all(D);
  G.ISSUE_IDS.forEach(function (i) { var t = 0, w = 0; all.forEach(function (p) { var a = P(S, p).issues[i] || 0, k = K.seats(S, p) * (.4 + Math.abs(a)) * (cab.indexOf(p) < 0 ? .6 : 1); t += k * a; w += k; }); D.prog[i] = clamp(Math.round(t / (w || 1)), -2, 2); });
  var left = K.MIN.map(function (m) { return m.id; }), got = {}; cab.forEach(function (p) { got[p] = 0; });
  while (left.length) {
    var b = cab[0], bs = -1; cab.forEach(function (p) { var s = K.seats(S, p) / (2 * got[p] + 1); if (s > bs) { bs = s; b = p; } });
    var v = K.values(S, b), must = holder !== 'me' && b !== 'me' && C.hid[b] ? C.hid[b].must : null;
    left.sort(function (x, y) { return v[y] + (y === must ? 20 : 0) - v[x] - (x === must ? 20 : 0); }); D.min[left.shift()] = b; got[b]++;
  }
  return D;
};
/* Най-добрите възможни кабинети за носителя. o.no: забранени партии, o.pub: само по видимото */
K.plans = function (S, holder, o) {
  o = o || {}; var oth = K.inHouse(S).filter(function (p) { return p !== holder && (o.no || []).indexOf(p) < 0; }), out = [];
  for (var m = 0; m < 1 << oth.length; m++) {
    var set = {}, n = 0; oth.forEach(function (p, i) { if (m >> i & 1) { set[p] = K.seats(S, p) < K.GROUP_MIN ? 'support' : 'full'; n++; } });
    var list = Object.keys(set), tot = K.seats(S, holder) + K.sum(S, list); if (n > 5 || tot < R.MAJORITY) continue;
    if (list.some(function (p) { return tot - K.seats(S, p) >= R.MAJORITY + 6; })) continue; /* излишни партньори */
    if (o.with && !set[o.with]) continue;
    out.push(K.score(S, K.autoDeal(S, holder, set), o));
    /* вариант: най-недоволният подкрепя отвън */
    if (n) { var c = out[out.length - 1], w = c.worst; if (c.min < 4 && set[w] === 'full') { var s2 = G.clone(set); s2[w] = 'support'; out.push(K.score(S, K.autoDeal(S, holder, s2), o)); } }
  }
  return out.sort(function (a, b) { return b.min - a.min || a.n - b.n; });
};
K.score = function (S, D, o) {
  var mn = 99, w = null, us = {}; K.all(D).forEach(function (p) { us[p] = K.util(S, D, p, o).u; if (p !== D.holder && us[p] < mn) { mn = us[p]; w = p; } });
  var hu = us[D.holder]; if (w === null) mn = 25; else if (hu - 2 < mn) mn = hu - 2;
  return { D: D, min: mn, worst: w, us: us, n: Object.keys(D.partners).length, seats: K.sum(S, K.all(D)) };
};
/* Индекс на Банцаф: в каква част от мнозинствата партията е решаваща */
K.power = function (S) {
  var ps = K.inHouse(S), c = {}, t = 0; ps.forEach(function (p) { c[p] = 0; });
  for (var m = 1; m < 1 << ps.length; m++) { var s = 0; ps.forEach(function (p, i) { if (m >> i & 1) s += K.seats(S, p); }); if (s < R.MAJORITY) continue;
    ps.forEach(function (p, i) { if (m >> i & 1 && s - K.seats(S, p) < R.MAJORITY) { c[p]++; t++; } }); }
  for (var k in c) c[k] = t ? 100 * c[k] / t : 0; return c;
};

/* ---- начало ---- */
K.president = function (S) { if (!S.m.president) S.m.president = { name: G.pick(S, ['Ивайло Сребров', 'Марта Калчева', 'Стоян Беров', 'Десислава Мирчева']), lean: {} }, G.ISSUE_IDS.forEach(function (i) { S.m.president.lean[i] = G.pick(S, [-1, 0, 0, 1]); }); return S.m.president; };
K.init = function (S, o) {
  o = o || {}; var C = S.m.coalition = { stage: 'intro', mandate: 0, holder: null, tried: [], day: 1, talk: {}, hid: {}, red: {}, alt: {}, spoil: 0, log: [], vals: {}, second: !!o.second, deal: null, vote: null, refuse: false, moves: 0 };
  K.president(S); var ps = K.inHouse(S);
  ps.forEach(function (p) {
    if (p === 'me') return; var v = K.values(S, p), is = G.ISSUE_IDS.slice().sort(function (a, b) { return Math.abs(P(S, p).issues[b]) - Math.abs(P(S, p).issues[a]); });
    var top = K.MIN.map(function (m) { return m.id; }).sort(function (a, b) { return v[b] - v[a]; });
    C.hid[p] = { bias: Math.round(clamp(G.gauss(S) * 4 + (o.second ? -2 : 0), -9, 9)), must: top[G.int(S, 0, 4)], taboo: is[G.int(S, 0, 2)] };
    var known = S.m.rivals && S.m.rivals.intel && S.m.rivals.intel[p], lv = known ? known.lvl || 0 : 0, rev = {};
    ['bias', 'must', 'taboo'].slice(0, lv).forEach(function (k) { rev[k] = true; });
    C.talk[p] = { pat: 5 + (K.seats(S, p) < 25 ? 1 : 0) - ((S.parties.me.rel[p] || 0) < -30 ? 1 : 0), max: 6, good: 0, rev: rev, st: '', say: '' };
    ps.forEach(function (q) { if (q !== p && q !== 'me' && K.ownCompat(S, p, q) < 30) (C.red[p] = C.red[p] || []).push(q); });
  });
  K.alts(S); K.log(S, 'landmark', 'Новото Народно събрание се събира. Президентът кани групите на консултации.'); return C;
};
K.log = function (S, icon, text, tone) { var C = K.C(S); C.log.unshift({ m: C.mandate, d: C.day, i: icon, t: text, k: tone || '' }); if (C.log.length > 60) C.log.length = 60; };
/* Какви възможности има всеки без теб: колкото по-добри, толкова по-скъп е */
K.alts = function (S) {
  var C = K.C(S), a = {}; C.alt = {}; var gs = K.groups(S).filter(function (p) { return p !== 'me'; });
  gs.slice(0, 3).forEach(function (h) { K.plans(S, h, { no: ['me'], pub: true }).slice(0, 4).forEach(function (pl) { var v = clamp((pl.min + 6) * .45, 0, 9); K.all(pl.D).forEach(function (p) { a[p] = Math.max(a[p] || 0, v); }); }); });
  gs.forEach(function (p) { C.alt[p] = Math.round((a[p] || 0) * (C.mandate >= 3 ? .25 : C.mandate === 2 ? .7 : 1) * 10) / 10; });
};
K.canHold = function (S) { return K.seats(S, 'me') >= K.GROUP_MIN; };

/* ---- мандатите ---- */
K.nextMandate = function (S) {
  var C = K.C(S), gs = K.groups(S); C.mandate++; C.day = 1; C.deal = null; C.vote = null; C.spoil = 0; C.refuse = false; C.moves = 3; C.signed = false; C.plan = null; C.fallback = null; C.offer = null; C.rounds = 3; C.cc = {};
  if (C.mandate > 3 || !gs.length) return K.fail(S);
  var h = null;
  if (C.mandate < 3) h = gs[C.mandate - 1];
  else { var cand = gs.filter(function (p) { return C.tried.indexOf(p) < 0; });
    if (cand.length) h = G.weighted(S, cand, function (p) { var best = K.plans(S, p, { pub: true })[0]; return Math.max(.3, (best ? clamp(best.min + 14, .3, 30) : .3) * (p === 'me' ? (.7 + S.parties.me.trust / 110) * (1 + (C.lobby || 0)) : 1)); }); }
  if (!h) return K.fail(S);
  C.holder = h; C.tried.push(h); K.alts(S);
  for (var p in C.talk) { var T = C.talk[p]; T.pat = Math.min(T.max, Math.max(T.pat, 2) + 1); T.st = ''; T.say = ''; }
  K.log(S, 'file-text', ['Първият', 'Вторият', 'Третият'][C.mandate - 1] + ' проучвателен мандат отива при ' + K.nm(S, h) + '.');
  if (h === 'me') { C.stage = 'mine'; C.deal = K.autoDeal(S, 'me', {}); G.ISSUE_IDS.forEach(function (i) { C.deal.prog[i] = S.parties.me.issues[i]; }); C.deal.agree = true; }
  else { C.stage = 'watch'; K.aiPlan(S); }
};
/* План на чужд носител: с теб или без теб */
K.aiPlan = function (S) {
  var C = K.C(S), h = C.holder, all = K.plans(S, h, {}), with_ = null, wo = null;
  all.forEach(function (p) { if (p.D.partners.me) { if (!with_ && !C.refuse) with_ = p; } else if (!wo) wo = p; });
  C.fallback = wo && wo.min > -9 ? wo : null; C.offer = null;
  if (with_ && !C.refuse && K.seats(S, 'me')) { var k = with_.min - (wo ? wo.min : -20), others = 99; for (var q in with_.us) if (q !== 'me') others = Math.min(others, with_.us[q]); if (others > -7 && (k > -4 || !wo || wo.min < 0)) C.offer = with_.D; }
};
K.fail = function (S) { var C = K.C(S); C.stage = 'failed'; C.mandate = Math.min(C.mandate, 3); K.log(S, 'calendar', 'Няма кабинет. Президентът назначава служебно правителство и насрочва избори.', 'down'); };
K.giveUp = function (S, why) { var C = K.C(S); K.log(S, 'undo-2', why || ('Мандатът на ' + K.nm(S, C.holder) + ' се връща неизпълнен.'), 'down'); if (C.holder === 'me') { G.fx.apply(S, { trust: -1 }); } K.nextMandate(S); };

/* ---- твоите преговори ---- */
K.tick = function (S) { /* изтича ден: другите също говорят помежду си */
  var C = K.C(S); C.day++;
  if (C.stage === 'mine' && C.day <= K.DAYS) {
    var gs = K.groups(S).filter(function (p) { return p !== 'me'; });
    if (gs.length > 1 && G.chance(S, .4)) { var a = G.pick(S, gs), b = gs.filter(function (q) { return q !== a; }).sort(function (x, y) { return K.compat(S, a, y) - K.compat(S, a, x); })[0], up = G.chance(S, .65), d = up ? 1.5 : -1.5;
      C.alt[a] = clamp((C.alt[a] || 0) + d, 0, 13); C.alt[b] = clamp((C.alt[b] || 0) + d, 0, 13);
      K.log(S, 'eye', up ? K.cap(K.nm(S, a)) + ' и ' + K.nm(S, b) + ' обядваха дълго заедно. Сега ще искат повече.' : K.cap(K.nm(S, a)) + ' и ' + K.nm(S, b) + ' се скараха за министерства. Сега ще искат по-малко.', up ? 'down' : 'up'); }
  }
};
K.cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
K.touch = function (S) { var C = K.C(S); C.signed = false; for (var p in C.talk) if (C.talk[p].st === 'yes') C.talk[p].st = 'was'; };
/* Редакция на сделката: пази я валидна */
K.setPartner = function (S, p, role) { var C = K.C(S), D = C.deal, T = C.talk[p]; if (T && T.st === 'out' && role) return 'Напуснаха масата. До края на този мандат няма да се върнат.';
  if (role === 'full' && K.seats(S, p) < K.GROUP_MIN && p !== 'me') return 'Нямат парламентарна група. Могат само да подкрепят отвън.';
  if (role) D.partners[p] = role; else delete D.partners[p];
  if (role !== 'full') { for (var m in D.min) if (D.min[m] === p) D.min[m] = D.holder; if (D.pm === p) D.pm = D.holder; if (D.rot === p) D.rot = null; } if (!role && D.speaker === p) D.speaker = null; K.touch(S); return true; };
K.balance = function (S) { var C = K.C(S), D = C.deal, A = K.autoDeal(S, D.holder, D.partners); D.min = A.min; K.touch(S); };
K.compromise = function (S) { var C = K.C(S), D = C.deal; D.prog = K.autoDeal(S, D.holder, D.partners).prog; K.touch(S); };
/* Най-полезната за p промяна: връща {t, d, id, apply(D)} */
K.wish = function (S, D, p) {
  var base = K.util(S, D, p).u, best = null, full = D.partners[p] === 'full';
  function go(t, key, fn) { var E = G.clone(D); fn(E); var d = K.util(S, E, p).u - base; if (d > 1 && (!best || d > best.d)) best = { t: t, d: d, key: key }; }
  if (full) K.MIN.forEach(function (m) { if (D.min[m.id] !== p) go('Искаме министерство „' + m.name + '“.', ['min', m.id], function (E) { E.min[m.id] = p; }); });
  G.ISSUES.forEach(function (i) { var a = P(S, p).issues[i.id] || 0, c = D.prog[i.id] || 0; if (Math.abs(a - c) >= 1) { var n = c + (a > c ? 1 : -1); go('По темата „' + i.name + '“ искаме крачка към „' + (a > c ? i.hi : i.lo) + '“.', ['prog', i.id, n], function (E) { E.prog[i.id] = n; }); } });
  if (!D.agree) go('Искаме писмено споразумение, а не ръкостискане.', ['agree'], function (E) { E.agree = true; });
  if (!D.speaker) go('Искаме председателя на парламента.', ['speaker', p], function (E) { E.speaker = p; });
  if (full && !D.rot && !D.expert && K.seats(S, p) > K.seats(S, D.holder) * .4) go('Искаме ротация: премиерът да е наш през втората половина.', ['rot', p], function (E) { E.rot = p; });
  if (full && !D.expert && D.pm !== p) go('Премиерът да е човек извън партиите.', ['expert'], function (E) { E.expert = true; E.pm = E.holder; });
  Object.keys(D.partners).forEach(function (q) { if (q !== p && K.red(S, p, q)) go('Или ние, или ' + K.nm(S, q) + '.', ['drop', q], function (E) { delete E.partners[q]; for (var m in E.min) if (E.min[m] === q) E.min[m] = E.holder; }); });
  return best;
};
K.applyWish = function (S, D, w) { var k = w.key; if (k[0] === 'min') D.min[k[1]] = k[2] || D.min[k[1]]; if (k[0] === 'prog') D.prog[k[1]] = k[2]; if (k[0] === 'agree') D.agree = true; if (k[0] === 'speaker') D.speaker = k[1]; if (k[0] === 'rot') D.rot = k[1]; if (k[0] === 'expert') { D.expert = true; D.pm = D.holder; } };
var SAY = { yes: ['Подписваме. Черпите вие.', 'Добре. Утре го обявяваме заедно.', 'С това можем да излезем пред хората си.'], near: ['Почти. Липсва едно нещо.', 'Не е зле, но така не можем да го защитим.', 'Близо сме. Още една крачка.'], no: ['Тук липсва най-важното за нас.', 'Очаквахме сериозно предложение.', 'Депутатите ни ще ни се присмеят, ако приемем това.'], out: ['Ставаме от масата. Приятна работа.', 'Благодарим за кафето. Дотук бяхме.'] };
K.propose = function (S) {
  var C = K.C(S), D = C.deal, ps = Object.keys(D.partners), ok = true, res = []; if (C.stage !== 'mine') return { error: 'Мандатът не е при теб.' };
  if (!ps.length) { C.signed = true; return { ok: true, res: [] }; }
  ps.forEach(function (p) {
    var T = C.talk[p], u = K.util(S, D, p).u, st = u >= 0 ? 'yes' : u >= -10 ? 'near' : 'no', w = st === 'yes' ? null : K.wish(S, D, p);
    if (st === 'near') T.pat -= 1; if (st === 'no') T.pat -= 2;
    if (T.pat <= 0 && st !== 'yes') { st = 'out'; T.pat = 0; }
    T.st = st; T.say = G.pick(S, SAY[st]); T.wish = w ? { t: w.t, key: w.key[0] === 'min' ? ['min', w.key[1], p] : w.key } : null;
    if (w && w.key[0] === 'min' && w.key[1] === C.hid[p].must) T.rev.must = true; if (w && w.key[0] === 'prog' && w.key[1] === C.hid[p].taboo) T.rev.taboo = true;
    if (st !== 'yes') ok = false; res.push({ p: p, st: st });
    if (st === 'out') K.log(S, 'door-open', K.cap(K.nm(S, p)) + ' напуска преговорите.', 'down');
  });
  res.forEach(function (r) { if (r.st === 'out') { delete D.partners[r.p]; for (var m in D.min) if (D.min[m] === r.p) D.min[m] = 'me'; if (D.pm === r.p) D.pm = 'me'; if (D.rot === r.p) D.rot = null; if (D.speaker === r.p) D.speaker = null; } });
  C.signed = ok; K.log(S, ok ? 'handshake' : 'messages-square', ok ? 'Партньорите приемат пакета.' : 'Предложението не събира всички подписи.', ok ? 'up' : '');
  K.tick(S); if (!ok) K.deadline(S); return { ok: ok, res: res };
};
K.deadline = function (S) { var C = K.C(S); if (C.stage === 'mine' && C.day > K.DAYS && !C.signed) { K.giveUp(S, 'Седемте дни изтекоха. Мандатът ти се връща.'); return true; } };
K.probe = function (S, p) { /* сондаж чрез влияние */
  var C = K.C(S), T = C.talk[p], k = ['must', 'taboo', 'bias'].filter(function (x) { return !T.rev[x]; }); if (!k.length) return { error: 'Вече знаеш всичко за тях.' }; if (S.infl < 6) return { error: 'Нужни са 6 точки влияние.' };
  S.infl -= 6; T.rev[k[0]] = true; return { ok: true, text: K.hidText(S, p, k[0]) };
};
K.hidText = function (S, p, k) { var H = K.C(S).hid[p]; return k === 'must' ? 'Няма да влязат без „' + K.min(H.must).name + '“.' : k === 'taboo' ? 'Не отстъпват по темата „' + G.byId(G.ISSUES, H.taboo).name + '“.' : H.bias > 1 ? 'Депутатите им много искат във властта (+' + H.bias + ').' : H.bias < -1 ? 'Половината им група не иска коалиция (' + G.sign(H.bias) + ').' : 'Вътрешно са спокойни. Няма скрит спор.'; };
K.meet = function (S, p) { /* среща на четири очи: цял ден */
  var C = K.C(S), T = C.talk[p]; if (T.st === 'out') return { error: 'Вече не вдигат телефона.' }; if (T.good >= 9) return { error: 'Казахте си всичко.' };
  var g = Math.round((3 + 2 * G.fate(S, 'cm' + p + C.mandate + '.' + T.good) + S.parties.me.trust / 50)); T.good = Math.min(9, T.good + g); T.pat = Math.min(T.max, T.pat + 1); G.fx.apply(S, { rel: mk(p, 3) });
  K.log(S, 'coffee', 'Среща на четири очи ' + G.s(K.nm(S, p)) + ': нагласата им се вдига с ' + g + '.', 'up'); K.tick(S); K.deadline(S); return { ok: true, text: 'Разговорът помогна: нагласата им се вдига с ' + g + '.' };
};

/* ---- чужд мандат: твоите ходове ---- */
K.moves = { /* fn(S,arg) */
  court: function (S, p) { var C = K.C(S), T = C.talk[p]; if (S.infl < 3) return { error: 'Нужни са 3 точки влияние.' }; S.infl -= 3; T.good = Math.min(9, T.good + 4); G.fx.apply(S, { rel: mk(p, 4) }); return { text: 'Топъл разговор ' + G.s(K.nm(S, p)) + '. Ще го помнят, ако мандатът дойде при теб.' }; },
  spoil: function (S) { var C = K.C(S); if (S.infl < 8) return { error: 'Нужни са 8 точки влияние.' }; S.infl -= 8; C.spoil += 5; var leak = G.fate(S, 'spoil' + C.mandate + '.' + C.spoil) < .3; G.fx.apply(S, { rel: mk(C.holder, leak ? -14 : -5), trust: leak ? -3 : 0, risk: leak ? 4 : 1 }); return { text: leak ? 'Преговорите се разклатиха, но се разбра кой е пуснал слуха.' : 'Задаваш един неудобен въпрос и партньорите вече не си вярват.', tone: leak ? 'down' : 'up' }; },
  lobby: function (S) { var C = K.C(S); if (S.infl < 5) return { error: 'Нужни са 5 точки влияние.' }; S.infl -= 5; C.lobby = (C.lobby || 0) + .5; return { text: 'Президентът те изслуша внимателно. Шансът за третия мандат расте.' }; }
};
K.move = function (S, id, arg) { var C = K.C(S); if (C.moves <= 0) return { error: 'Нямаш повече ходове при този мандат.' }; var r = K.moves[id](S, arg); if (!r.error) { C.moves--; K.log(S, 'user', r.text, r.tone); } return r; };
/* Отваряш поканата за преговори */
K.openOffer = function (S) { var C = K.C(S); C.stage = 'invite'; C.deal = G.clone(C.offer); C.base = G.clone(C.offer); C.rounds = 3; C.say = ''; };
/* Сам предлагаш подкрепа отвън */
K.volunteer = function (S, role) { var C = K.C(S), D = null, best = null; K.plans(S, C.holder, { with: 'me' }).slice(0, 12).forEach(function (pl) { if (role === 'support') { var s = G.clone(pl.D.partners); s.me = 'support'; pl = K.score(S, K.autoDeal(S, C.holder, s), {}); } var o = 99; for (var q in pl.us) if (q !== 'me') o = Math.min(o, pl.us[q]); if (!best || o > best) { best = o; D = pl.D; } });
  if (!D || best < -9) { C.moves = Math.max(0, C.moves - 1); K.log(S, 'user', 'Предложи подкрепа, но те не виждат полза от нея.', 'down'); return { error: 'Благодарят учтиво, но не виждат полза от подкрепата ти.' }; } C.offer = D; K.openOffer(S); return { ok: true }; };
K.counter = function (S) { /* всички преценяват твоя вариант */
  var C = K.C(S), D = C.deal, bad = null, bu = 0; K.all(D).forEach(function (p) { if (p === 'me') return; var u = K.util(S, D, p).u; /* приели са поканата: отказват само ако стане по-лошо */ if (C.base && C.base.partners[p] === D.partners[p] && u >= K.util(S, C.base, p).u - .01) return; if (u < bu) { bu = u; bad = p; } });
  if (bad === null) { C.signed = true; C.say = 'Приемаме така.'; K.log(S, 'handshake', 'Договорката ' + G.s(K.nm(S, C.holder)) + ' е готова.', 'up'); return { ok: true }; }
  C.rounds--; C.day = Math.min(K.DAYS, C.day + 1); var w = K.wish(S, D, bad); C.say = K.cap(K.nm(S, bad)) + (bu > -8 ? ' почти приема. ' : ' не приема. ') + (w ? w.t : '');
  if (C.rounds <= 0) { K.refuse(S, 'Търпението им свърши. Продължават без теб.'); return { ok: false, over: true }; } return { ok: false };
};
K.refuse = function (S, why) { var C = K.C(S); C.refuse = true; C.offer = null; C.deal = null; C.signed = false; C.stage = 'watch'; G.fx.apply(S, { rel: mk(C.holder, -4) }); K.log(S, 'x', why || 'Отказваш поканата и оставаш извън кабинета.'); };
/* Чуждият мандат върви без теб */
K.resolve = function (S) {
  var C = K.C(S), f = C.fallback; if (f) f = K.score(S, K.autoDeal(S, C.holder, f.D.partners), {}); C.day = K.DAYS;
  if (f && f.min + G.gauss(S) * 4 >= -3) { C.deal = f.D; C.signed = true; K.log(S, 'handshake', K.cap(K.nm(S, C.holder)) + ' обявява състав: ' + K.all(f.D).map(function (p) { return P(S, p).short; }).join(' + ') + '.'); K.toVote(S); return true; }
  K.giveUp(S, K.cap(K.nm(S, C.holder)) + ' не успя да събере мнозинство' + (f ? ': ' + K.nm(S, f.worst) + ' отказа в последния момент.' : '.')); return false;
};

/* ---- цената на сделката за твоята партия ---- */
K.price = function (S, D) {
  var me = S.parties.me, step = 0, pl = 0, pledged = {}, fx = { trust: 0, unity: 0 }, why = []; if (D.partners.me === undefined && D.holder !== 'me') return { fx: {}, why: [] };
  K.pledges(S).forEach(function (x) { if (x.issue) pledged[x.issue] = 1; });
  G.ISSUE_IDS.forEach(function (i) { var d = Math.abs((D.prog[i] || 0) - (me.issues[i] || 0)); step += d; if (d && pledged[i] && ((D.prog[i] || 0) - (me.issues[i] || 0)) * (me.issues[i] || 0) < 0) pl += d; /* повече в посоката на обещанието не е отстъпка */ });
  if (step) { fx.unity -= step * .9; fx.trust -= step * .4; why.push(G.pl(step, 'отстъпка', 'отстъпки') + ' в програмата'); }
  if (pl) { fx.trust -= pl * 1.5; why.push('отстъпка по публично обещание'); }
  K.all(D).forEach(function (p) { if (p === 'me') return; if (K.red(S, 'me', p)) { var rc = (G.Rivals && G.Rivals.redlineCost && G.Rivals.redlineCost(S, p)) || { trust: -12, unity: -10 }; fx.trust += rc.trust || 0; fx.unity += rc.unity || 0; if (rc.ent) fx.ent = (fx.ent || 0) + rc.ent; if (rc.groups) fx.groups = rc.groups; why.push('твоята червена линия към ' + K.nm(S, p)); } var c = K.compat(S, 'me', p); if (c < 42) { fx.unity -= (42 - c) / 6; why.push('трудно обясним партньор: ' + K.nm(S, p)); } });
  if (D.holder === 'me' && (D.pm !== 'me' || D.expert)) { fx.unity -= D.expert ? 2 : 6; why.push('премиерът не е твой'); }
  if (D.rot && D.holder === 'me') { fx.unity -= 2; why.push('ротация'); }
  if (D.holder !== 'me' && D.partners.me === 'full') { fx.unity += 3; why.push('постове за твоите хора'); }
  fx.trust = Math.round(clamp(fx.trust, -26, 5)); fx.unity = Math.round(clamp(fx.unity, -28, 5)); return { fx: fx, why: why };
};
/* Публичните обещания на медийния модул, без да разчитаме на точната форма */
K.pledges = function (S) { var p = S.m.media && S.m.media.pledges, a = []; if (!p) return a; (Array.isArray(p) ? p : Object.keys(p).map(function (k) { var v = p[k]; return v && typeof v === 'object' ? (v.id = v.id || k, v) : v ? { id: k } : null; })).forEach(function (x) { if (!x) return; if (typeof x === 'string') x = { id: x };
  var iss = x.issue || x.theme || x.i || (G.byId(G.ISSUES, x.id) ? x.id : null), text = x.text || x.name || x.title || (iss && G.byId(G.ISSUES, iss) ? 'обещание по темата „' + G.byId(G.ISSUES, iss).name + '“' : null); if (text) a.push({ id: x.id || iss, issue: G.byId(G.ISSUES, iss) ? iss : null, dir: x.dir || 1, text: text, cost: x.cost || 0 }); }); return a; };

/* ---- гласуване ---- общо за кабинета, законите и вота на недоверие
   st[pid] = 'for'|'against'|'abstain'|'out'; wob[pid] = колко депутати се отцепват */
K.defect = function (S, p, u) { var x = P(S, p), k = clamp((62 - x.unity) / 170 + (u !== undefined && u < 8 ? (8 - u) / 130 : 0), 0, .25); return K.seats(S, p) * k; };
/* Депутатът, който не е съгласен със своите, обикновено просто излиза от залата. „Против“ гласува само в разцепена партия */
K.ballot = function (S, st, wob, gone) {
  var t = { rows: [], y: 0, n: 0, a: 0, out: 0 }; K.inHouse(S).forEach(function (p) { var s = K.seats(S, p), d = Math.min(s, Math.round((wob && wob[p]) || 0)), r = { p: p, y: 0, n: 0, a: 0, out: 0, st: st[p] || 'abstain', d: d }, m = { 'for': 'y', against: 'n', abstain: 'a', out: 'out' }[r.st], g = Math.min(s - d, Math.round((gone && gone[p]) || 0)); r[m] = s - d - g; r.out += g;
    if (d) { if (r.st === 'for') { var split = P(S, p).unity < 40, h = Math.floor(d * (split ? .4 : .3)), n = split ? Math.floor((d - h) / 2) : 0; r.a += h; r.n += n; r.out += d - h - n; } else if (r.st === 'against') { r.a += Math.ceil(d * .7); r.y += d - Math.ceil(d * .7); } else r.y += d; }
    t.rows.push(r); t.y += r.y; t.n += r.n; t.a += r.a; t.out += r.out; });
  t.present = t.y + t.n + t.a; return t;
};
/* Едно истинско гласуване: отцепници до wob и до 4,5% отсъстващи във всяка група. rnd: случайност 0..1 */
K.roll = function (S, st, wob, rnd) { var w = {}, g = {}; K.inHouse(S).forEach(function (p) { w[p] = (wob[p] || 0) * (.1 + .9 * rnd()); g[p] = K.seats(S, p) * .045 * rnd(); }); return K.ballot(S, st, w, g); };
/* Шанс и диапазон: {p, lo, hi} от 80 пробни гласувания, без да пипа общия поток */
K.odds = function (S, st, wob, need) { var q = { rng: (G.fate(S, 'odds') * 2147483647) | 0 }, y = [], ok = 0, i, t; for (i = 0; i < 80; i++) { t = K.roll(S, st, wob, function () { return G.rnd(q); }); y.push(t.y); if (K.passes(t, need)) ok++; } y.sort(function (a, b) { return a - b; }); return { p: ok / 80, lo: y[8], hi: y[71] }; };
K.oddsText = function (o) { return o.lo === o.hi ? String(o.lo) : 'между ' + o.lo + ' и ' + o.hi; };
/* need: число (от всички депутати) или нищо (повече от половината присъстващи, при поне 121 в залата) */
K.passes = function (t, need) { return need ? t.y >= need : t.present >= R.MAJORITY && t.y > t.present / 2; };
K.toVote = function (S) {
  var C = K.C(S), D = C.deal, V = C.vote = { st: {}, wob: {}, risk: {}, calls: 0 }; C.stage = 'vote';
  var all = K.all(D); K.inHouse(S).forEach(function (p) {
    if (all.indexOf(p) >= 0) { V.st[p] = 'for'; V.risk[p] = Math.round(K.defect(S, p, K.util(S, D, p).u) * 1.5); }
    else { var c = K.compat(S, D.holder, p), rel = D.holder === 'me' ? S.parties.me.rel[p] || 0 : 0; V.st[p] = c + rel * .4 > 72 ? 'abstain' : 'against'; V.risk[p] = Math.round(K.defect(S, p) * .5); }
  });
  if (K.seats(S, 'me') && all.indexOf('me') < 0) V.st.me = 'against';
};
K.calm = function (S, p) { var C = K.C(S), V = C.vote; if (S.infl < 4) return { error: 'Нужни са 4 точки влияние.' }; if (!V.risk[p]) return { error: 'Там няма колебаещи се.' }; if (V.calls >= 4) return { error: 'Няма време за повече разговори преди вота.' }; S.infl -= 4; V.calls++; V.risk[p] = Math.floor(V.risk[p] * .45); return { ok: true, text: 'Разговорите подействаха.' }; };
/* Молба към чужда група да излезе от залата: намалява нужния брой */
K.askOut = function (S, p) { var C = K.C(S), V = C.vote; if (V.asked && V.asked[p]) return { error: 'Вече отговориха.' }; if (S.infl < 6) return { error: 'Нужни са 6 точки влияние.' }; S.infl -= 6; V.asked = V.asked || {}; V.asked[p] = 1; var ok = G.fate(S, 'out' + p + C.mandate) < clamp((K.compat(S, 'me', p) + (S.parties.me.rel[p] || 0) * .5 - 30) / 90 + (C.mandate - 1) * .12, .05, .85); if (ok) V.st[p] = 'out'; return { ok: ok, text: ok ? 'Ще излязат от залата. Нужните гласове намаляват.' : 'Отказаха. Ще гласуват както са решили.' }; };
K.runVote = function (S) {
  var C = K.C(S), V = C.vote; for (var p in V.risk) V.wob[p] = Math.round(V.risk[p] * G.range(S, .1, 1));
  V.res = K.ballot(S, V.st, V.wob); V.pass = K.passes(V.res); C.stage = 'voted';
  K.log(S, 'vote', 'Залата гласува: ' + V.res.y + ' „за“, ' + V.res.n + ' „против“, ' + V.res.a + ' „въздържал се“. ' + (V.pass ? 'Има кабинет.' : 'Кабинетът не минава.'), V.pass ? 'up' : 'down'); return V;
};
K.afterVote = function (S) {
  var C = K.C(S), V = C.vote, D = C.deal; if (V.pass) return K.finish(S);
  if (D.holder === 'me') G.fx.apply(S, { trust: -2, unity: -4, momentum: -1 }); K.giveUp(S, 'Кабинетът на ' + K.nm(S, D.holder) + ' падна в залата. Процедурата продължава.');
};
/* ---- има правителство ---- */
K.finish = function (S) {
  var C = K.C(S), D = C.deal, cab = K.cab(D), sup = K.sup(D), pr = K.price(S, D), inCab = cab.indexOf('me') >= 0, isSup = sup.indexOf('me') >= 0, pm = D.pm;
  var seats = K.sum(S, cab), all = seats + K.sum(S, sup), us = K.all(D).filter(function (p) { return p !== D.holder; }).map(function (p) { return K.util(S, D, p).u; });
  var g = S.gov = { type: inCab ? (seats >= R.MAJORITY ? 'majority' : 'minority') : isSup ? 'minority' : 'opposition', role: pm === 'me' && inCab ? 'pm' : inCab ? (D.holder === 'me' ? 'pm' : 'partner') : isSup ? 'support' : 'opposition',
    pm: pm, holder: D.holder, expert: !!D.expert, partners: cab.filter(function (p) { return p !== pm; }), cab: cab, support: sup, seats: seats, total: all, ministries: G.clone(D.min), speaker: D.speaker || D.holder, program: G.clone(D.prog), agree: !!D.agree, rot: D.rot ? { to: D.rot, q: 9 } : null, promises: [],
    stab: Math.round(clamp(58 + (us.length ? G.sum(us) / us.length : 18) * .8 + clamp((all - R.MAJORITY) * .3, -12, 12) + (D.agree ? 4 : 0) - (sup.length ? 6 : 0) - (C.second ? 6 : 0), 15, 92)), u: {} };
  K.all(D).forEach(function (p) { g.u[p] = Math.round(K.util(S, D, p).u); });
  if (g.role === 'pm' && pm !== 'me') g.pmOther = true;
  /* обещанията: по две теми, по които програмата тръгна към партньора */
  K.all(D).forEach(function (p) { if (p === D.holder) return; var own = P(S, D.holder).issues, mine = P(S, p).issues;
    G.ISSUE_IDS.filter(function (i) { return Math.abs(D.prog[i] - (own[i] || 0)) >= 1 && Math.sign(D.prog[i] - (own[i] || 0)) === Math.sign((mine[i] || 0) - (own[i] || 0)) && D.prog[i] && Math.sign(D.prog[i]) === Math.sign(mine[i] || 0); }).sort(function (a, b) { return Math.abs(mine[b]) - Math.abs(mine[a]); }).slice(0, 2).forEach(function (i, n) { if (g.promises.some(function (x) { return x.issue === i; })) return; var I = G.byId(G.ISSUES, i);
      g.promises.push({ id: p + '_' + i, issue: i, dir: Math.sign(D.prog[i]), to: p, text: I.name + ': закон за ' + (D.prog[i] > 0 ? I.hi : I.lo), due: 5 + n * 4, done: false }); }); });
  G.fx.apply(S, pr.fx); if (inCab) G.fx.apply(S, { rel: cab.reduce(function (o, p) { if (p !== 'me') o[p] = 8; return o; }, {}), xp: 15 });
  C.stage = 'done'; G.Engine.log(S, 'landmark', inCab ? (g.role === 'pm' ? 'Кабинетът ти е избран. Започва управлението.' : 'Влизаш в кабинета на ' + K.nm(S, pm) + '.') : 'Има нов кабинет: ' + cab.map(function (p) { return P(S, p).short; }).join(' + ') + (isSup ? '. Подкрепяш го отвън.' : '. Ти си опозиция.'), inCab ? 'up' : '');
  G.Engine.setPhase(S, 'government');
};
K.toElections = function (S) { G.Engine.nextCampaign(S, { weeks: G.Engine.EARLY, why: 'Трите проучвателни мандата се провалиха. Служебен кабинет подготвя предсрочни избори.' }); };

/* ---- влизане във фазата ---- */
G.on('phase', function (S, ph) { if (ph === 'coalition') { var o = S.m.government && S.m.government.again; K.init(S, { second: !!o }); } });
/* ---- бот ---- */
K.botDeal = function (S, skill) {
  var C = K.C(S), no = Object.keys(C.talk).filter(function (p) { return C.talk[p].st === 'out'; }), pl = K.plans(S, 'me', { no: no, pub: true })[0]; if (!pl) return false;
  C.deal = pl.D; C.signed = false; return true;
};
K.step = function (S, skill) {
  var C = K.C(S), i;
  if (C.stage === 'intro') return K.nextMandate(S);
  if (C.stage === 'mine') {
    if (C.signed) return K.toVote(S);
    if (!K.all(C.deal).length || K.sum(S, K.all(C.deal)) < R.MAJORITY) { if (!K.botDeal(S, skill)) return K.giveUp(S); }
    var ps = Object.keys(C.deal.partners);
    if (skill >= .5) { ps.forEach(function (p) { if (S.infl > 14 && K.C(S).talk[p]) K.probe(S, p); });
      for (i = 0; i < 6; i++) { var bad = ps.filter(function (p) { return K.view(S, C.deal, p).mid < 1; })[0]; if (!bad) break; var w = K.wish(S, C.deal, bad); if (!w) break; if (w.key[0] === 'drop') break; if (w.key[0] === 'min') w.key[2] = bad; K.applyWish(S, C.deal, w); } }
    var r = K.propose(S); if (K.C(S).stage !== 'mine') return; if (!r.ok && r.res) r.res.forEach(function (x) { var T = C.talk[x.p]; if (x.st === 'near' && T.wish && skill >= .5 && T.wish.key[0] !== 'drop') K.applyWish(S, C.deal, T.wish); }); return;
  }
  if (C.stage === 'watch') { if (C.offer && !C.refuse) { K.openOffer(S); return; } if (skill > .6 && S.infl > 40 && C.mandate < 3 && C.moves > 0 && K.canHold(S)) K.move(S, 'spoil'); return K.resolve(S); }
  if (C.stage === 'invite') { if (C.signed) return K.toVote(S); var u = K.util(S, C.deal, 'me').u; if (u < (skill ? -4 : -12) && C.rounds === 3) { var wm = K.wish(S, C.deal, 'me'); if (wm && wm.key[0] !== 'drop') { if (wm.key[0] === 'min') wm.key[2] = 'me'; K.applyWish(S, C.deal, wm); } } else if (u < -12) return K.refuse(S); if (C.rounds < 3 && C.base) C.deal = G.clone(C.base); K.counter(S); return; }
  if (C.stage === 'vote') { K.runVote(S); return; }
  if (C.stage === 'voted') return K.afterVote(S);
  if (C.stage === 'failed') return K.toElections(S);
};
G.phases.coalition = { auto: function (S, skill) { if (!K.C(S) || K.C(S).stage === 'done') K.init(S); if (!K.inHouse(S).length) return G.Engine.setPhase(S, 'over'); for (var i = 0; i < 80 && S.phase === 'coalition'; i++) K.step(S, skill || 0); if (S.phase === 'coalition') K.toElections(S); } };
})();
