/* Съперници: изкуствен интелект, отношения, дипломация, атаки и сиви методи. Без DOM.
   S.m.rivals = { log:[{c,w,pid,icon,text,to}], intel:{pid:{lvl,at}}, pacts:{pid:'nonaggr'|'joint'}, until:{pid:абс.седмица}, redlines:[pid],
     fraud:{rid:{pid,size}}, watch:{rid:0-3}, tips:{rid:1}, allies:[{a,b,until}], merged:{pid:{into,rate,w}}, p:{pid:{ap,style,plan,drift,sk,...}}, ops:[...], path:[[x,y]] } */
(function () {
'use strict';
var X = G.Rivals = {}, IDS = G.RIVALS.map(function (r) { return r.id; }), GID = G.GROUPS.map(function (g) { return g.id; }), R0 = {};
G.RIVALS.forEach(function (r) { R0[r.id] = r; });
var c = G.clamp;
/* среден състав на избирателите в страната, за тежест на групите */
var MIX = {}, TOT = 0; GID.forEach(function (g) { MIX[g] = 0; });
G.REGIONS.forEach(function (r) { GID.forEach(function (g) { var v = r.voters * r.mix[g] * G.byId(G.GROUPS, g).turn; MIX[g] += v; TOT += v; }); });
GID.forEach(function (g) { MIX[g] /= TOT; });

function st(S) { return G.m(S, 'rivals', {}); }
function aw(S) { return S.cycle * 100 + S.week; }
function q(S, pid) { return pid === 'me' ? 'твоята партия' : '„' + S.parties[pid].name + '“'; }
function issue(id) { return G.byId(G.ISSUES, id); }
function live(S, pid) { return !(st(S).merged || {})[pid]; }
function alive(S) { return IDS.filter(function (p) { return live(S, p); }); }
function push(a, x, n) { a.unshift(x); if (a.length > n) a.length = n; }
function note(S, pid, icon, text, to) { push(st(S).log, { c: S.cycle, w: S.week, pid: pid, icon: icon, text: text, to: to || '' }, 240); }
function all(k) { var o = {}; GID.forEach(function (g) { o[g] = k; }); return o; }
function mods(S, fx) { /* загуби от удари минават през event.loss */ var m = G.mod(S, 'me', 'event.loss'), o = {}, k; for (k in fx) { o[k] = typeof fx[k] === 'number' && fx[k] < 0 && k !== 'money' && k !== 'energy' ? fx[k] * m : fx[k]; } return o; }
function round1(o) { for (var k in o) { if (typeof o[k] === 'number') o[k] = Math.round(o[k] * 10) / 10; else if (o[k] && typeof o[k] === 'object') round1(o[k]); } return o; }

/* ---------- отношения ---------- */
X.rel = function (S, a, b) { if (a === 'me') return S.parties.me.rel[b] || 0; if (b === 'me') return S.parties.me.rel[a] || 0; return S.parties[a].rel[b] || 0; };
function addRel(S, a, b, n) {
  if (a === 'me' || b === 'me') { var p = a === 'me' ? b : a, v = c((S.parties.me.rel[p] || 0) + n, -100, 100); S.parties.me.rel[p] = Math.round(v * 10) / 10; return; }
  var w = Math.round(c(X.rel(S, a, b) + n, -100, 100) * 10) / 10; S.parties[a].rel[b] = w; S.parties[b].rel[a] = w;
}
function dist(S, a, b) { var x = S.parties[a].pos, y = S.parties[b].pos; return Math.hypot(x[0] - y[0], x[1] - y[1]); }
/* Близост по идеи, без лични отношения: 0–100 */
X.closeness = function (S, a, b) {
  var A = S.parties[a].issues, B = S.parties[b].issues, d = 0; G.ISSUE_IDS.forEach(function (i) { d += Math.abs(A[i] - B[i]); });
  return c(104 - 1.45 * dist(S, a, b) - 9 * d / G.ISSUE_IDS.length, 0, 100);
};
/* Съвместимост за коалиция 0–100: идеи + отношения − червени линии. a и b: 'me' или съперник. */
X.compat = function (S, a, b) {
  if (a === b) return 100; if (!S.parties[a] || !S.parties[b]) return 0;
  var v = X.closeness(S, a, b) * .85 + 7 + X.rel(S, a, b) * .22, r = st(S).redlines || [];
  if ((a === 'me' && r.indexOf(b) >= 0) || (b === 'me' && r.indexOf(a) >= 0)) v -= 35;
  return Math.round(c(v, 0, 100));
};
/* Какво струва да нарушиш обещана червена линия: ползва го коалиционният модул */
X.redlineCost = function (S, pid) { return (st(S).redlines || []).indexOf(pid) >= 0 ? { trust: -14, unity: -10, ent: -8, groups: { lost: -2, youth: -1.5, diaspora: -1.5 } } : null; };
X.allied = function (S, a, b) { return (st(S).allies || []).some(function (x) { return (x.a === a && x.b === b) || (x.a === b && x.b === a); }); };
X.allyOf = function (S, pid) { var r = null; (st(S).allies || []).forEach(function (x) { if (x.a === pid) r = x.b; else if (x.b === pid) r = x.a; }); return r; };
X.isMerged = function (S, pid) { return (st(S).merged || {})[pid] || null; };
X.style = function (S, pid) { return (st(S).p[pid] || {}).style || R0[pid].style; };
X.log = function (S, pid) { return (st(S).log || []).filter(function (l) { return !pid || l.pid === pid; }); };
/* Колко процента от контролирания вот остават след наблюдателите */
X.fraudLeft = function (S, rid) { var f = (st(S).fraud || {})[rid]; return f ? f.size * Math.max(0, 1 - .5 * (st(S).watch[rid] || 0)) : 0; };
X.skeletons = function (S) { return (st(S).ops || []).filter(function (o) { return !o.blown; }).length; };

/* ---------- какво мислят партиите за дяловете ----------
   Съперниците не виждат истинския вот: последното проучване или собствено измерване с грешка. */
function estimate(S) {
  var R = st(S), p = S.polls && S.polls[0], e = {}, h = S.hist.length ? S.hist[S.hist.length - 1].s : {}, noise = 1.3 / G.Engine.diff(S).ai;
  S.order.forEach(function (id) { var v = p && S.week - p.w <= 2 && S.week >= p.w ? p.s[id] : undefined; if (v === undefined) v = Math.max(.2, (h[id] || 1) + G.gauss(S) * noise * (.4 + (h[id] || 1) / 22)); e[id] = Math.round(v * 10) / 10; });
  push(R.est, e, 5); return e;
}
/* Това, което и играчът може да знае: проучване, а докато няма — груба оценка с грешка */
X.pollOf = function (S, pid) { var p = S.polls && S.polls[0]; if (p && p.s[pid] !== undefined) return p.s[pid]; p = (st(S).est || [])[0]; if (p && p[pid] !== undefined) return p[pid]; return S.hist[0] ? S.hist[0].s[pid] : 0; };

/* сила по групи: симпатии + съвпадение по теми (без съвпадение за „всички обичат“) */
function strength(S) {
  var o = {}; ['me'].concat(IDS).forEach(function (p) { var m = 0, v = {}; GID.forEach(function (g) { var a = 0; if (p === 'me') { var t = 0; [2, 5, 13, 16, 23, 27].forEach(function (r) { t += S.att[r][g].me || 0; }); a = t / 6; } v[g] = (S.parties[p].aff[g] || 0) + a + 11 * G.Model.issueMatch(S, S.parties[p], g); m += v[g] * MIX[g]; }); GID.forEach(function (g) { v[g] -= m; }); o[p] = v; });
  return o;
}
function overlap(S, F, a, b) { var x = 0, y = 0, z = 0; GID.forEach(function (g) { var u = F[a][g], v = F[b][g], w = MIX[g]; x += w * u * v; y += w * u * u; z += w * v * v; }); return .6 * (1 + x / Math.sqrt(y * z + .01)) / 2 + .4 * Math.max(0, 1 - dist(S, a, b) / 40); }
/* Кой колко натиска pid: припокриване × (размер + растеж) */
X.threats = function (S, pid) {
  var R = st(S), F = strength(S), e = R.est[0] || {}, o = R.est[Math.min(3, R.est.length - 1)] || e;
  return ['me'].concat(alive(S)).filter(function (b) { return b !== pid; }).map(function (b) { return { pid: b, v: overlap(S, F, pid, b) * (.35 + (e[b] || 0) / 26 + Math.max(0, (e[b] || 0) - (o[b] || 0)) * .16) }; }).sort(function (a, b) { return b.v - a.v; });
};

/* ---------- начало ---------- */
var SKEL = [
  ['wallet', 'Консултантски договори за близки фирми', 'Две фирми на бивши служители са получавали пари от партията всеки месец.'],
  ['graduation-cap', 'Преписана дисертация на водещ кандидат', 'Цели глави съвпадат с чужд текст, без нито една бележка под линия.'],
  ['building-2', 'Имот, който липсва в декларацията', 'Вила с изглед към язовир, записана на роднина.'],
  ['users', 'Тиха война между две крила', 'Половината ръководство не говори с другата половина. Общуват чрез шофьорите.'],
  ['newspaper', 'Платени публикации без обозначение', 'Сайт за рецепти от месеци пише само за една партия.'],
  ['hard-hat', 'Общинска поръчка с един участник', 'Паркът струва колкото стадион, а люлките са две.'],
  ['coins', 'Дарители без видими доходи', 'Студент е дарил сума, с която се купува малък апартамент.'],
  ['file-text', 'Програма, писана от лобисти', 'В свойствата на файла стои името на чужда кантора.']
];
var LEADERS = ['Калин Вършилов', 'Деница Осенова', 'Росен Тополски', 'Невена Планинска', 'Добри Кестенов', 'Галя Ревалска', 'Явор Синигеров', 'Лидия Бродова', 'Тихомир Лесков', 'Рая Чинарова'];
function base(S, a, b) { return (X.closeness(S, a, b) - 50) * (a === 'me' || b === 'me' ? .35 : .8); }
function cycleReset(S) {
  var R = st(S);
  R.cycle = S.cycle; R.pacts = {}; R.until = {}; R.redlines = []; R.joints = 0; R.fraud = {}; R.watch = {}; R.tips = {}; R.allies = []; R.est = []; R.hits = []; R.on = {}; R.no = {}; R.con = {}; R.booms = 0; R.pend = null; R.lastScene = -9; R.nextTwist = aw(S) + G.int(S, 3, 4); R.path = [S.parties.me.pos.slice()];
  var m = R.merged || {}; for (var k in m) { S.parties[k].base += 45; if (m[k].into) S.parties[m[k].into].base -= m[k].gain * .6; S.parties[k].trust = Math.max(S.parties[k].trust, 40); } R.merged = {};
  IDS.forEach(function (p) { var o = R.p[p]; o.ap = 0; o.grudge = {}; o.plan = null; o.lastPivot = -9; o.brk = 0; o.drift = Math.round(G.gauss(S) * 13) / 100; o.sk = { i: G.int(S, 0, SKEL.length - 1), size: G.int(S, 1, 3), used: 0 }; if (S.parties[p].money < 150000) S.parties[p].money = 150000; });
}
G.on('newGame', function (S) {
  var R = st(S); R.log = []; R.intel = {}; R.ops = []; R.know = {}; R.names = G.shuffle(S, LEADERS); R.p = {};
  IDS.forEach(function (p) { R.p[p] = { style: G.clone(R0[p].style), pos0: S.parties[p].pos.slice(), iss0: G.clone(S.parties[p].issues) }; });
  IDS.forEach(function (a, i) { S.parties.me.rel[a] = Math.round(base(S, 'me', a)); IDS.slice(i + 1).forEach(function (b) { addRel(S, a, b, Math.round(base(S, a, b) + G.gauss(S) * 10) - X.rel(S, a, b)); }); });
  cycleReset(S);
});
function fresh(S) { var R = st(S); if (R.cycle !== S.cycle) cycleReset(S); return R; }

/* ---------- избор на ход ---------- */
function regionsFor(S, pid, n, F, def) {
  var foc = X.style(S, pid).focus, rural = foc.indexOf('regions') >= 0, city = foc.indexOf('youth') >= 0 || foc.indexOf('business') >= 0, ai = G.Engine.diff(S).ai, me = S.parties.me;
  var pool = G.REGIONS.filter(function (r) { return r.seats; }), out = [];
  while (out.length < n && pool.length) {
    var r = G.weighted(S, pool, function (x) { var w = Math.pow(x.seats, .8) * (1 + .15 * (R0[pid].reg[x.id] || 0)); if (rural) w *= 1.5 - x.urban; if (city) w *= .5 + x.urban; if (def) w *= R0[pid].reg[x.id] ? 6 : .05; if (ai >= 1) w *= 1 + .12 * (me.org[x.id] || 0); return w; });
    out.push(r.id); pool.splice(pool.indexOf(r), 1);
  }
  return out;
}
function invaded(S, pid) { var n = 0; for (var k in R0[pid].reg) if ((S.parties.me.org[k] || 0) >= 2) n++; return n; }
var COST = { ground: [1, 6000], rally: [2, 12000], ads: [1, 24000], attack: [1, 9000], agenda: [1, 9000], pivot: [1, 2000], fort: [1, 8000], gotv: [1, 10000] };
var NAMES = { ground: 'работа на терен', rally: 'големи митинги', ads: 'рекламна вълна', attack: 'атака', agenda: 'натиск върху дневния ред', pivot: 'завой в позициите', fort: 'укрепване на крепостите', gotv: 'мобилизиране на избирателите' };
X.planName = function (S, pl) { return NAMES[pl.type] + (pl.to ? ' срещу ' + q(S, pl.to) : pl.issue ? ' по „' + issue(pl.issue).name + '“' : ''); };

function targetFor(S, pid, F) {
  var R = st(S), ai = G.Engine.diff(S).ai, o = R.p[pid], e = R.est[0], old = R.est[Math.min(3, R.est.length - 1)], best = null;
  ['me'].concat(alive(S)).forEach(function (b) {
    if (b === pid || X.allied(S, pid, b)) return;
    if (b === 'me' && (R.pacts.me_ || R.pacts[pid])) return;
    var up = Math.max(0, e[b] - old[b]), v = overlap(S, F, pid, b) * (.35 + e[b] / 26 + up * .16) + Math.min(o.grudge[b] || 0, 20) / 60 - X.rel(S, pid, b) / 260 - (R.on[b] || 0) * .16 + G.gauss(S) * .24;
    if (b === 'me') { v = v * (e.me < 5 ? .3 : e.me < 8 ? .8 : 1.1) + (e.me >= 7 ? .1 + .28 * ai + Math.min(.3, (e.me - 7) * .025) : 0); if (ai >= 1 && S.parties.me.trust < 48) v += .1; if (R.hits.length >= Math.round(ai * 2.2)) v = -9; }
    if (e[b] < 3 && b !== 'me') v *= .3;
    if (!best || v > best.v) best = { v: v, pid: b };
  });
  return best;
}
/* най-изгодната тема за партията спрямо съперник (или спрямо средното) */
function bestIssue(S, pid, against) {
  var A = S.parties[pid].issues, B = against ? S.parties[against].issues : null, foc = pid === 'me' ? null : X.style(S, pid).focus, best = null;
  G.ISSUE_IDS.forEach(function (id, i) {
    var v = 0; GID.forEach(function (g) { var I = G.IDEALS[g][i], w = MIX[g] * I[1] * (foc && foc.indexOf(g) >= 0 ? 1.5 : 1), other; if (B) other = Math.abs(I[0] - B[id]); else { other = 0; IDS.forEach(function (p) { other += Math.abs(I[0] - S.parties[p].issues[id]); }); other /= IDS.length; } v += w * (other - Math.abs(I[0] - A[id])) / 2; });
    if (!best || v > best.v) best = { id: id, v: v };
  });
  return best;
}
X.bestIssue = bestIssue;
function choose(S, pid, used, F, planOnly) {
  var R = st(S), P = S.parties[pid], y = X.style(S, pid), e = R.est[0], old = R.est[Math.min(3, R.est.length - 1)], ai = G.Engine.diff(S).ai, o = R.p[pid], trend = e[pid] - old[pid], edge = e[pid] < 5.6, off = G.Engine.isOfficial(S) || (planOnly && S.week === S.weeks - G.RULES.OFFICIAL_WEEKS), noise = Math.max(.12, 1.2 - ai), t = targetFor(S, pid, F), inv = invaded(S, pid);
  var sc = {
    ground: y.ground * 1.05, rally: .45 + .35 * y.ground + (trend > 0 ? .15 : 0) + (off ? .2 : 0), ads: y.media * 1.1 * (P.money > 60000 ? 1 : .5),
    attack: t && t.v > 0 ? y.attack * (.3 + t.v) + Math.min(o.grudge[t.pid] || 0, 20) / 90 : 0, agenda: .55 * y.media, pivot: trend < -1.2 && aw(S) - o.lastPivot > 5 ? .85 : aw(S) - o.lastPivot > 7 ? .12 : 0,
    fort: .25 + inv * .28 + (edge ? .4 : 0), gotv: off ? .85 + .7 * y.ground : 0
  };
  if (P.trust < 32) sc.attack *= .6; if (edge) sc.attack *= .6;
  var best = null; for (var k in sc) { if (P.money < COST[k][1] || (!planOnly && o.ap < COST[k][0])) continue; var v = sc[k] * Math.pow(k === 'attack' ? .25 : .55, used[k] || 0) * (1 + G.gauss(S) * noise * .6); if (v > 0 && (!best || v > best.v)) best = { v: v, type: k }; }
  if (!best) return null;
  if (best.type === 'attack') best.to = t.pid;
  if (best.type === 'agenda') best.issue = bestIssue(S, pid, ai >= 1 && e.me > 12 ? 'me' : null).id;
  delete best.v; return best;
}

/* ---------- изпълнение ---------- */
var K = .45; /* обща сила на ходовете, нагласена със симулации */
/* Изоставащ щаб се стяга, а щаб над очакванията се отпуска: дели хората си между повече райони */
function drive(S, pid) { var e = st(S).est[0], s0 = S.hist[0] ? S.hist[0].s[pid] : R0[pid].start; return K * (.35 + .75 * G.Engine.diff(S).ai) * c(1 + 1.3 * (s0 - e[pid]) / s0, .3, 1.9) * (1 + G.Engine.diff(S).ai * c((e.me - 13) * .1, 0, 1)); } /* над 13% старите партии се стягат срещу теб */
function names(ids) { return ids.map(function (r) { return G.region(r).name; }).join(', '); }
var DO = {
  ground: function (S, pid, F, a) { var r = regionsFor(S, pid, 3, F); G.Model.shift(S, pid, all(.95 * drive(S, pid)), { regions: r }); note(S, pid, 'door-open', 'Обикалят от врата на врата: ' + names(r) + '.'); },
  rally: function (S, pid, F, a) { var r = regionsFor(S, pid, 2, F); G.Model.shift(S, pid, all(2.4 * drive(S, pid)), { regions: r }); S.parties[pid].ent = c(S.parties[pid].ent + 2, 0, 100); note(S, pid, 'megaphone', 'Големи митинги: ' + names(r) + '.'); },
  ads: function (S, pid, F, a) { var f = X.style(S, pid).focus, e = {}; f.forEach(function (g) { e[g] = .6 * drive(S, pid); }); G.Model.shift(S, pid, e); note(S, pid, 'tv', 'Рекламна вълна. Целеви групи: ' + f.map(function (g) { return G.byId(G.GROUPS, g).name.toLowerCase(); }).join(', ') + '.'); },
  agenda: function (S, pid, F, a) { S.salience[a.issue] = c(S.salience[a.issue] + .16, .4, 3); note(S, pid, 'radio', 'Говорят само за „' + issue(a.issue).name + '“. Темата става по-важна за избирателите.'); },
  fort: function (S, pid) { var ks = Object.keys(R0[pid].reg).map(Number), e = {}; G.Model.shift(S, pid, all(1.1 * drive(S, pid)), { regions: ks }); ks.forEach(function (r) { S.parties[pid].org[r] = Math.round(c(S.parties[pid].org[r] + .2, 0, 5) * 10) / 10; }); note(S, pid, 'shield', 'Затягат редиците в крепостите си: ' + names(ks.slice(0, 3)) + '.'); },
  gotv: function (S, pid, F) { var r = regionsFor(S, pid, 4, F); r.forEach(function (k) { S.gotv[k][pid] = c((S.gotv[k][pid] || 0) + 2 + S.parties[pid].org[k] * .8, 0, 30); }); note(S, pid, 'vote', 'Мобилизират избирателите си: ' + names(r) + '.'); },
  pivot: function (S, pid) {
    var P = S.parties[pid], o = st(S).p[pid], f = X.style(S, pid).focus, best = null;
    G.ISSUE_IDS.forEach(function (id, i) { var d = 0; f.forEach(function (g) { d += (G.IDEALS[g][i][0] - P.issues[id]) * G.IDEALS[g][i][1] / f.length; }); if (Math.abs(P.issues[id] + Math.sign(d) * .5 - o.iss0[id]) > 1) d = 0; if (Math.abs(d) > .5 && (!best || Math.abs(d) > Math.abs(best.d))) best = { id: id, d: d }; });
    o.lastPivot = aw(S); if (!best) return;
    P.issues[best.id] = c(P.issues[best.id] + Math.sign(best.d) * .5, -2, 2); P.trust = c(P.trust - 1.5, 0, 100); P.unity = c(P.unity - 2, 0, 100);
    if (['tax', 'welfare', 'health'].indexOf(best.id) >= 0) P.pos[0] = c(P.pos[0] + Math.sign(best.d) * (best.id === 'tax' ? 1.5 : -1.5), -20, 20); else if (['order', 'europe'].indexOf(best.id) >= 0) P.pos[1] = c(P.pos[1] + Math.sign(best.d) * (best.id === 'order' ? -1.5 : 1.5), -20, 20);
    note(S, pid, 'refresh-cw', 'Завой по „' + issue(best.id).name + '“: вече са по-близо до „' + issue(best.id)[best.d > 0 ? 'hi' : 'lo'] + '“.');
    G.Engine.log(S, 'refresh-cw', q(S, pid) + ' променя позицията си по „' + issue(best.id).name + '“.');
  },
  attack: function (S, pid, F, a) { hit(S, pid, a.to, F); }
};
/* слабости на играча, видими отвън */
function weakSpot(S) {
  var me = S.parties.me, o = [], ex = null; if (S.risk >= 22) o.push('money'); if (me.unity < 52) o.push('unity');
  G.ISSUE_IDS.forEach(function (id) { if (Math.abs(me.issues[id]) >= 1.5) ex = ex || id; }); if (ex || me.trust < 45) o.push('record');
  return o;
}
function hit(S, pid, to, F) {
  var R = st(S), y = X.style(S, pid), ai = G.Engine.diff(S).ai, P = S.parties[pid], T = S.parties[to], pw = G.range(S, .75, 1.35) * (.55 + .6 * y.attack), kind, id;
  if (R.know[pid] > aw(S) && to === 'me') pw *= 1.25;
  var gs = GID.slice().sort(function (a, b) { return (F[to][b] + F[pid][b]) * MIX[b] - (F[to][a] + F[pid][a]) * MIX[a]; }).slice(0, 3), e = {};
  addRel(S, pid, to, -4 * pw); R.on[to] = (R.on[to] || 0) + 1;
  if (to !== 'me') {
    gs.forEach(function (g) { e[g] = -.6 * pw * K; }); G.Model.shift(S, to, e); gs.forEach(function (g) { e[g] = .3 * pw * drive(S, pid); }); G.Model.shift(S, pid, e); T.trust = c(T.trust - 1.1 * pw, 0, 100); P.trust = c(P.trust - .15 * pw, 0, 100);
    R.p[to].grudge[pid] = (R.p[to].grudge[pid] || 0) + 9 * pw; var is = bestIssue(S, pid, to).id;
    note(S, pid, 'swords', 'Атака срещу ' + q(S, to) + ' по „' + issue(is).name + '“.', to); return;
  }
  var weak = weakSpot(S); kind = ai >= 1 && weak.length ? G.pick(S, weak) : G.pick(S, ['record', 'fear', 'smear', 'money', 'smear', 'fear']);
  if (ai >= 1) pw *= 1.12; if (ai >= 1 && weak.length) pw *= 1.12;
  id = bestIssue(S, pid, 'me').id; P.trust = c(P.trust - (kind === 'smear' ? .5 : .15) * pw, 0, 100); gs.forEach(function (g) { e[g] = .3 * pw * drive(S, pid); }); G.Model.shift(S, pid, e);
  note(S, pid, 'swords', 'Атакуват твоята партия: ' + ({ record: 'критикуват позицията ти по „' + issue(id).name + '“', fear: 'плашат хората с това какво ще стане, ако спечелиш', smear: 'пускат слух за теб без източник', money: 'питат откъде идват парите ти', unity: 'твърдят, че вътре в партията се карате' })[kind] + '.', 'me');
  R.hits.push({ pid: pid, power: pw, kind: kind, issue: id, groups: gs, v: R.lineN = ((R.lineN === undefined ? G.int(S, 0, 2) : R.lineN) + 1) % 3 });
}
/* Щета върху играча от един удар; k е каква част остава след отговора */
function hurt(S, h, k) { var e = {}; h.groups.forEach(function (g) { e[g] = -.4 * h.power * k; }); return round1(mods(S, { trust: -.75 * h.power * k, groups: e })); }

G.on('weekEnd', function (S) {
  G.Engine.mark(S, 'other'); var R = fresh(S), D = G.Engine.diff(S), e, F, w = aw(S); R.hits = []; R.on = {}; for (var y in R.con || {}) R.con[y] = Math.round(R.con[y] * 80) / 100; e = estimate(S); F = strength(S);
  R.path.push(S.parties.me.pos.slice()); if (R.path.length > 40) R.path.shift();
  for (var k in R.until) if (R.until[k] <= w) { delete R.until[k]; if (R.pacts[k]) { delete R.pacts[k]; G.Engine.log(S, 'handshake', 'Договорката ' + G.s(q(S, k)) + ' изтече.'); } }
  R.allies = R.allies.filter(function (a) { return a.until > w && live(S, a.a) && live(S, a.b); });
  G.shuffle(S, alive(S)).forEach(function (pid) {
    var o = R.p[pid], P = S.parties[pid], used = {}, n = 0, org = 0, a;
    /* същата формула за приход като при играча */
    for (var r in P.org) org += P.org[r]; P.money += Math.round((900 + org * 90 + (1500 + e[pid] * 620) * (.4 + P.trust / 90)) * 1.1 + 5000);
    o.ap = Math.min(9, (o.ap || 0) + 5 * D.ai * .92); P.base = P.base + o.drift; maybeBreak(S, pid, e);
    while (n++ < 9) {
      a = n === 1 && o.plan && valid(S, pid, o.plan) ? o.plan : choose(S, pid, used, F);
      if (!a || o.ap < COST[a.type][0] || P.money < COST[a.type][1]) break;
      o.ap -= COST[a.type][0]; P.money -= COST[a.type][1]; used[a.type] = (used[a.type] || 0) + 1; DO[a.type](S, pid, F, a);
    }
    o.plan = null; P.trust += (R0[pid].trust - P.trust) * .05; for (k in o.grudge) o.grudge[k] *= .82;
    addRel(S, 'me', pid, (base(S, 'me', pid) - X.rel(S, 'me', pid)) * .02);
  });
  /* удари срещу играча: най-силният може да стане сцена */
  if (R.hits.length) {
    var hs = R.hits.sort(function (a, b) { return b.power - a.power; }), top = hs[0], sum = G.sum(hs.map(function (h) { return h.power; }));
    if ((top.power >= 1.12 || sum > 2.1) && w - R.lastScene >= 2 && S.week < S.weeks) { R.lastScene = w; R.pend = top; top.power = Math.max(top.power, sum * .7); hs = hs.slice(1); }
    hs.forEach(function (h) { G.fx.apply(S, hurt(S, h, .8)); });
    G.Engine.log(S, 'swords', 'Твоята партия понесе удари от ' + R.hits.map(function (h) { return q(S, h.pid); }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(', ') + '.', 'down');
  }
  /* привлечените гласове са прибавка, а не множител: с растежа на водещата партия тежат по-малко */
  for (k in R.merged) { var mg = R.merged[k], hs2 = S.hist[S.hist.length - 1].s[mg.into], lo = Math.max(.8, hs2 - mg.add), g2 = 10 * Math.log((hs2 / (100 - hs2)) / (lo / (100 - lo))); if (aw(S) > mg.w && g2 < mg.gain) { var dg = Math.min(mg.gain - g2, .8); S.parties[mg.into].base -= dg; mg.gain -= dg; } }
  /* битка за първото място: щом се доближиш, най-силният съперник събира страха и гласовете на по-малките */
  var top1 = alive(S).sort(function (x, y) { return e[y] - e[x]; })[0], duel = top1 ? c((e.me - 14) / 6, 0, 1) * c((e.me - e[top1] + 6) / 6, 0, 1) : 0;
  if (duel > 0) { S.parties[top1].momentum = c(S.parties[top1].momentum + 2.4 * D.ai * duel, -6, 6); if (duel > .4 && R.duel !== S.cycle) { R.duel = S.cycle; G.Engine.log(S, 'flag', 'Битката за първото място започна. Към ' + q(S, top1) + ' минават и избиратели на по-малки партии, за да не спечелиш ти.', 'down'); } }
  G.Engine.mark(S, 'rivals'); darkWeek(S); G.Engine.mark(S, 'dark'); twists(S, e); fraud(S); G.Engine.mark(S, 'rivals');
}, 5);
function valid(S, pid, a) { return !(a.to && (!live(S, a.to) || (a.to === 'me' && st(S).pacts[pid]) || (a.to !== 'me' && X.allied(S, pid, a.to)))); }
G.on('weekStart', function (S) {
  var R = fresh(S), F; if (!R.est.length) estimate(S); F = strength(S);
  alive(S).forEach(function (pid) { R.p[pid].ap = R.p[pid].ap || 0; R.p[pid].plan = choose(S, pid, {}, F, true); });
  if (R.pend) { G.Engine.push(S, { type: 'attack', h: R.pend }); R.pend = null; }
  else if (R.boom) { R.booms = (R.booms || 0) + 1; G.Engine.push(S, { type: 'exposed', op: R.boom }); R.boom = null; }
  else if (S.week > 2 && S.week < S.weeks && G.chance(S, .13)) offer(S);
}, 5);
G.on('phase', function (S, ph) { /* неразкрити тъмни дела гърмят и след вота */
  var R = st(S), l; if (ph !== 'coalition') return; l = (R.ops || []).filter(function (o) { return !o.blown; });
  var late = l.filter(function (o) { return o.w > S.cycle * 100 + S.weeks - 3; }).length; /* свежите следи се намират най-лесно */
  if (l.length && G.chance(S, Math.min(.85, .2 + .12 * l.length + .2 * late + S.risk / 250))) { l.sort(function (a, b) { return b.w - a.w; }); l[0].blown = 1; G.fx.apply(S, { trust: -9, unity: -5, infl: -10, risk: -12 }); IDS.forEach(function (p) { addRel(S, 'me', p, p === l[0].pid ? -30 : -12); }); G.Engine.log(S, 'siren', 'Точно преди преговорите журналисти разкриват ' + ({ leak: 'кой е пуснал компромата: твоят щаб', trolls: 'мрежата от фалшиви профили на твоя щаб', slush: 'парите без име в твоята каса' })[l[0].type] + '. Затова партньорите ще искат повече от теб.', 'down'); }
});
function maybeBreak(S, pid, e) { /* когато играчът стане заплаха, пактът може да падне */
  var R = st(S); if (!R.pacts[pid] || e.me < 17 || e.me < e[pid]) return;
  if (G.chance(S, .05 + (e.me - 17) * .012 - X.rel(S, 'me', pid) / 900)) { delete R.pacts[pid]; delete R.until[pid]; addRel(S, 'me', pid, -15); note(S, pid, 'x', 'Прекратиха договорката с теб.', 'me'); G.Engine.log(S, 'handshake', q(S, pid) + ' прекратява договорката с теб, защото партията ти стана твърде силна.', 'down'); }
}

/* ---------- обрати ---------- */
function twistFor(S, e) {
  var R = st(S), L = alive(S), o = [];
  L.forEach(function (p) {
    var P = S.parties[p], t = R.p[p], old = R.est[Math.min(3, R.est.length - 1)], tr = e[p] - old[p], big = .4 + e[p] / 14; if ((t.brk || 0) > aw(S)) return;
    o.push(['scandal', p, (.5 + t.sk.size * .35) * big], ['leader', p, (t.scand ? 1.6 : .15) + (tr < -1.5 ? .7 : 0)], ['split', p, P.unity < 55 && e[p] > 7 ? 1.1 + (55 - P.unity) / 20 : .08], ['surge', p, e[p] < 14 ? .75 : .25], ['debt', p, P.money < 40000 ? .8 : .1]);
  });
  var pairs = []; L.forEach(function (a, i) { L.slice(i + 1).forEach(function (b) { if (!X.allyOf(S, a) && !X.allyOf(S, b) && X.closeness(S, a, b) > 48 && X.rel(S, a, b) > -5) pairs.push([a, b]); }); });
  if (pairs.length) { var pr = G.weighted(S, pairs, function (x) { return 20 + X.rel(S, x[0], x[1]); }); o.push(['ally', pr[0], 1.7, pr[1]]); }
  L.forEach(function (p) { var a = X.allyOf(S, p); if (a && e[p] < 5 && e[a] > e[p] && S.week >= S.weeks - G.Engine.till(S, 9) && S.week <= S.weeks - 2) o.push(['join', p, 3, a]); });
  return G.weighted(S, o, function (x) { return x[2]; });
}
var TW = {
  scandal: function (S, p, P, o) { var s = SKEL[o.sk.i], e = {}; X.style(S, p).focus.forEach(function (g) { e[g] = -.8 * o.sk.size; }); P.trust = c(P.trust - 5 - 3 * o.sk.size, 0, 100); P.unity = c(P.unity - 9, 0, 100); P.momentum = c(P.momentum - 1.6, -6, 6); G.Model.shift(S, p, e); o.scand = aw(S); o.sk = { i: (o.sk.i + 1 + G.int(S, 0, 5)) % SKEL.length, size: 1, used: 0 }; return ['siren', 'Скандал ' + G.v(q(S, p)) + ': ' + s[1].toLowerCase() + '.']; },
  leader: function (S, p, P, o) {
    var old = P.leader, y = o.style, up = G.chance(S, .6); P.leader = st(S).names.shift() || old; st(S).names.push(old); y.attack = c(Math.round((y.attack + G.pick(S, [-.35, .35])) * 100) / 100, .1, 1); o.scand = 0;
    P.trust = c(P.trust + (up ? 7 : -2), 0, 100); P.momentum = c(P.momentum + (up ? 2.2 : -1.2), -6, 6); P.unity = c(P.unity + (up ? 5 : -8), 0, 100); addRel(S, 'me', p, -X.rel(S, 'me', p) * .4);
    return ['crown', 'Смяна на върха ' + G.v(q(S, p)) + ': ' + old + ' отстъпва, начело е ' + P.leader + '. ' + (up ? 'Залата става на крака и ръкопляска.' : 'Половината зала не ръкопляска.')]; },
  split: function (S, p, P, o) { var cl = alive(S).filter(function (x) { return x !== p; }).sort(function (a, b) { return X.closeness(S, p, b) - X.closeness(S, p, a); })[0]; P.base -= 2.4; P.unity = c(P.unity - 6, 0, 100); P.ent = c(P.ent - 8, 0, 100); S.parties.oth.base += 1.2; S.parties[cl].base += .5; return ['users', 'Разцепление ' + G.v(q(S, p)) + ': група депутати напуска. Част от избирателите им минават към ' + q(S, cl) + '.']; },
  surge: function (S, p, P, o) { P.momentum = c(P.momentum + 2.6, -6, 6); P.ent = c(P.ent + 10, 0, 100); P.trust = c(P.trust + 4, 0, 100); o.drift = Math.max(o.drift, .05); return ['trending-up', q(S, p) + ' е във възход: пълни зали и добра седмица в медиите.']; },
  debt: function (S, p, P) { P.money = Math.round(P.money * .3); P.ent = c(P.ent - 5, 0, 100); return ['wallet', q(S, p) + ' дължи пари на рекламна агенция. Билбордовете им изчезват.']; },
  ally: function (S, a, P, o, b) { st(S).allies.push({ a: a, b: b, until: aw(S) + G.int(S, 5, 8) }); addRel(S, a, b, 25); [a, b].forEach(function (p) { S.parties[p].momentum = c(S.parties[p].momentum + .8, -6, 6); }); note(S, b, 'handshake', 'Съюз ' + G.s(q(S, a)) + '.', a); return ['handshake', q(S, a) + ' и ' + q(S, b) + ' се договарят да не се нападат и да се подкрепят.', b]; },
  join: function (S, p, P, o, into) { merge(S, into, p, .6); return ['layers', q(S, p) + ' се отказва от самостоятелно явяване и влиза в листите на ' + q(S, into) + '.', into]; }
};
function twists(S, e) {
  var R = st(S), w = aw(S); if (w < R.nextTwist || S.week >= S.weeks) return; R.nextTwist = w + G.int(S, 2, 4);
  var t = twistFor(S, e); if (!t) return; var o = R.p[t[1]]; o.brk = w + 3;
  var r = TW[t[0]](S, t[1], S.parties[t[1]], o, t[3]), ic = r[0]; note(S, t[1], ic, r[1], r[2] || ''); G.Engine.log(S, ic, r[1]); if (R.p[t[1]].plan) R.p[t[1]].plan = null;
}
/* Сливане на листи: into поема rate от гласовете на from. from остава в модела с почти нулев дял. */
function merge(S, into, from, rate) {
  var h = S.hist[S.hist.length - 1].s, m = Math.max(1, h[into]), f = Math.max(.3, h[from]), t = Math.min(70, m + f * rate), A = S.parties[into], B = S.parties[from], g = 10 * Math.log((t / (100 - t)) / (m / (100 - m))), k;
  A.base += g; B.base -= 45; var mean = 0; GID.forEach(function (x) { mean += (B.aff[x] || 0) * MIX[x]; }); GID.forEach(function (x) { A.aff[x] = Math.round(((A.aff[x] || 0) + ((B.aff[x] || 0) - mean) * .45 * f / (m + f)) * 100) / 100; });
  for (k in A.org) A.org[k] = c(Math.max(A.org[k], Math.min(1, B.org[k])), 0, 5);
  st(S).merged[from] = { into: into, rate: rate, w: aw(S), gain: g, add: f * rate }; delete st(S).pacts[from]; delete st(S).until[from]; G.emit('merge', S, { into: into, from: from });
}

/* ---------- контролиран вот ---------- */
function fraud(S) {
  var R = st(S), ai = G.Engine.diff(S).ai; if (S.week <= S.weeks - 6) return;
  alive(S).forEach(function (p) {
    if (X.style(S, p).ground < .8 || Object.keys(R.fraud).filter(function (r) { return R.fraud[r].pid === p; }).length >= 3 || !G.chance(S, .3 + .2 * ai)) return;
    var pool = G.REGIONS.filter(function (r) { return r.seats && !R.fraud[r.id] && !(R.watch[r.id] > 1); }); if (!pool.length) return;
    var r = G.weighted(S, pool, function (x) { return 1 + (R0[p].reg[x.id] || 0) * 1.2; }).id; R.fraud[r] = { pid: p, size: Math.round(G.range(S, 1.5, 3.5 + 2 * ai) * 10) / 10 };
    if (G.chance(S, .6)) { R.tips[r] = 1; G.Engine.log(S, 'eye', 'Сигнали за натиск върху избиратели: ' + G.region(r).name + '. Застъпниците могат да помогнат.', 'down'); }
  });
}
G.Actions.define({ id: 'observers', name: 'Застъпници и наблюдатели', cat: 'field', icon: 'eye', target: 'region', perWeek: 3, desc: 'Обучени хора във всяка секция и телефон за сигнали. Спират контролирания вот в района: едно ниво го намалява наполовина, две го неутрализират.',
  cost: { ap: 1, energy: 3, money: 1800 }, can: function (S, t) { return t === 32 ? 'Секциите в чужбина се пазят от местни доброволци.' : t && (st(S).watch[t] || 0) >= 2 ? 'Районът вече е покрит.' : true; },
  preview: function (S, t) { var R = st(S); return 'Охрана на вота: ниво ' + ((R.watch[t] || 0) + 1) + ' от 2.' + (R.tips[t] ? ' Има сигнали за натиск тук.' : ''); },
  run: function (S, t) { var R = st(S), f = R.fraud[t], first = !R.watch[t]; R.watch[t] = (R.watch[t] || 0) + 1; if (f) R.tips[t] = 1;
    return { text: 'Застъпници: ' + G.region(t).name + '. ' + (f ? 'Засякоха списъци с чужди лични данни и подадоха сигнал.' : 'Доброволците са обучени и на място.'), fx: { trust: f && first ? 2 : first ? .5 : 0, xp: 3, ent: f ? 2 : 0, rel: f ? (function () { var o = {}; o[f.pid] = -6; return o; })() : undefined }, tone: 'up' }; } });

/* ---------- разузнаване ---------- */
X.intel = function (S, pid) {
  var R = st(S), i = R.intel[pid], o = R.p[pid], P = S.parties[pid], l = i ? i.lvl : 0, out = { lvl: l, at: i ? i.at : null };
  if (l >= 1) { out.trust = P.trust; out.unity = P.unity; out.money = P.money; out.issue = bestIssue(S, 'me', pid); }
  if (l >= 2) { out.skeleton = { icon: SKEL[o.sk.i][0], name: SKEL[o.sk.i][1], text: SKEL[o.sk.i][2], size: o.sk.size }; out.drift = o.drift; out.threat = (X.threats(S, pid)[0] || {}).pid; }
  if (l >= 3 && aw(S) - i.at <= 4) out.plan = o.plan;
  return out;
};
X.plan = function (S, pid) { return (st(S).p[pid] || {}).plan || null; };
function addIntel(S, pid, n) { var R = st(S), i = R.intel[pid] || { lvl: 0 }; R.intel[pid] = { lvl: Math.min(3, i.lvl + n), at: aw(S) }; }
var RT = { target: 'rival' };
function def(o) { G.Actions.define(o); }
function merged(S, t) { return t && !live(S, t) ? 'Партията вече е в чужда листа.' : null; }
function red(S, t) { return st(S).redlines.indexOf(t) >= 0; }
X.pactChance = function (S, t) { var p = X.pollOf(S, 'me'); return c(.34 + X.rel(S, 'me', t) / 85 + (X.closeness(S, 'me', t) - 50) / 160 - (p > 18 ? .15 : 0) - ((st(S).p[t].grudge.me || 0) / 60), .03, .95); };
function rl(t, n) { var o = {}; o[t] = n; return o; }

def({ id: 'probe', name: 'Проучване на опонент', cat: 'diplo', icon: 'scan-eye', target: 'rival', desc: 'Анализатор преглежда публични регистри и стари интервюта. Първо ниво показва доверието, единството и касата им, второто – какво крият, третото – какво готвят за седмицата.',
  cost: { ap: 1, money: 5000, infl: 2 }, can: function (S, t) { var m = merged(S, t); if (m) return m; var i = t && st(S).intel[t]; return i && i.lvl >= 3 && aw(S) - i.at < 3 ? 'Знаем всичко, което може да се знае законно.' : true; },
  preview: function (S, t) { var i = st(S).intel[t]; return 'Ниво ' + Math.min(3, (i ? i.lvl : 0) + 1) + ' от 3.'; },
  run: function (S, t) { var R = st(S), f = []; addIntel(S, t, 1); for (var r in R.fraud) if (R.fraud[r].pid === t && R.intel[t].lvl >= 2 && !R.tips[r]) { R.tips[r] = 1; f.push(G.region(r).name); } return { text: 'Досието за ' + q(S, t) + ' става по-дебело: ниво ' + R.intel[t].lvl + ' от 3.' + (f.length ? ' Има следи от натиск върху избиратели: ' + f.join(', ') + '.' : ''), fx: { xp: 4 }, tone: 'up' }; } });

function meetGain(S, t) { return (7 + X.closeness(S, 'me', t) / 10) * c(1.1 - Math.max(0, X.rel(S, 'me', t)) / 90, .15, 1); }
def({ id: 'meeting', name: 'Тиха среща', cat: 'diplo', icon: 'coffee', target: 'rival', perWeek: 1, desc: 'Кафе без камери. Подобрява отношенията. Ако партията е далечна по идеи, може да изтече снимка.',
  cost: { infl: 5, energy: 4 }, can: function (S, t) { return merged(S, t) || (t && red(S, t) ? 'Имаш червена линия към тях.' : true); },
  preview: function (S, t) { return { rel: rl(t, Math.round(meetGain(S, t))) }; },
  run: function (S, t) { var cl = X.closeness(S, 'me', t), n = Math.round(meetGain(S, t) * (.75 + .55 * G.fate(S, 'meet' + t))); if (cl < 42 && G.fate(S, 'photo' + t) < .3) return { text: 'Снимка от тихата среща ' + G.s(q(S, t)) + ' стигна до медиите. Твоите хора питат какво става.', fx: { rel: rl(t, n), unity: -4, trust: -1.5 }, tone: 'down' }; return { text: 'Тиха среща ' + G.s(q(S, t)) + '. ' + ['Разбрахте се за повече, отколкото очаквахте.', 'Говорихте за децата и чак накрая за политика. Помогна.', 'Не се съгласихте за нищо, но си разменихте телефоните.', 'Намерихте една тема, по която мислите еднакво.', 'Кафето изстина, а разговорът продължи.'][(S.week + S.cycle * 3) % 5], fx: { rel: rl(t, n), xp: 2 }, tone: 'up' }; } });

def({ id: 'swap', name: 'Обмен на информация', cat: 'diplo', icon: 'messages-square', target: 'rival', perWeek: 1, desc: 'Получаваш досие за най-големия им противник. Те научават нещо за теб: ако ви се развалят отношенията, ударите им ще са по-точни.',
  cost: { infl: 3 }, can: function (S, t) { return merged(S, t) || (t && X.rel(S, 'me', t) < 12 ? 'Нужни са отношения поне 12.' : true); },
  preview: function (S, t) { return 'Разузнаване за техния основен противник, отношения +5.'; },
  run: function (S, t) { var o = X.threats(S, t).filter(function (x) { return x.pid !== 'me'; })[0].pid; addIntel(S, o, 1); st(S).know[t] = aw(S) + 8; return { text: q(S, t) + ' споделя какво знае за ' + q(S, o) + '.', fx: { rel: rl(t, 5), xp: 3 }, tone: 'up' }; } });

function adVs(S, t) { return G.Media && G.Media.live(S).some(function (a) { return a.rival === t; }); }
/* Колко седмици важи пактът: по-кратко в кратка кампания и никога след вота */
X.pactLen = function (S) { return Math.max(1, Math.min(G.Engine.till(S, 7), S.weeks - S.week + 1)); };
def({ id: 'pact', name: 'Пакт за ненападение', cat: 'diplo', icon: 'shield', target: 'rival', perWeek: 2, desc: 'Няколко седмици без удари един срещу друг. Ако го нарушиш, губиш доверие. Те също могат да го нарушат, ако пораснеш много.',
  cost: { infl: 8 }, can: function (S, t) { return merged(S, t) || (t && red(S, t) ? 'Имаш червена линия към тях.' : t && st(S).pacts[t] ? 'Вече имате договорка.' : t && (st(S).no || {})[t] === aw(S) ? 'Вече отказаха тази седмица.' : t && adVs(S, t) ? 'Първо спри контрастната реклама срещу тях.' : true); },
  preview: function (S, t) { return 'Важи ' + G.pl(X.pactLen(S), 'седмица', 'седмици') + '. Шанс да приемат: ' + Math.round(100 * X.pactChance(S, t)) + '%.'; },
  run: function (S, t) { var R = st(S); if (G.fate(S, 'pact' + t) >= X.pactChance(S, t)) { R.no = R.no || {}; R.no[t] = aw(S); return { text: q(S, t) + ' отказва пакта. Казаха „Ще си помислим“, но това значи „не“.', fx: { rel: rl(t, -2) }, tone: 'down' }; } R.pacts[t] = 'nonaggr'; R.until[t] = aw(S) + X.pactLen(S); note(S, t, 'shield', 'Пакт за ненападение с теб.', 'me'); return { text: 'Пакт за ненападение ' + G.s(q(S, t)) + ' за ' + G.pl(X.pactLen(S), 'седмица', 'седмици') + '.', fx: { rel: rl(t, 6), xp: 4, unity: X.closeness(S, 'me', t) < 38 ? -3 : 0 }, tone: 'up' }; } });

X.jointIssue = function (S, t) { var A = S.parties.me.issues, B = S.parties[t].issues, b = null; G.ISSUE_IDS.forEach(function (i) { var v = A[i] * B[i] > 0 ? Math.min(Math.abs(A[i]), Math.abs(B[i])) + .1 * Math.abs(A[i]) : 0; if (v > .3 && (!b || v > b.v)) b = { id: i, v: v }; }); return b && b.id; };
function jointFx(S, t) { var id = X.jointIssue(S, t), i = G.ISSUE_IDS.indexOf(id), a = S.parties.me.issues[id], g = {}, far = X.closeness(S, 'me', t) < 45, n = st(S).joints || 0; GID.forEach(function (x) { var I = G.IDEALS[x][i]; if (I[1] >= 1 && I[0] * a > 0) g[x] = .8 / (1 + .5 * n); }); return { groups: g, sal: rl(id, .3), rel: rl(t, 8), trust: n ? 0 : 1.5, unity: far ? -4 : 0, xp: 4 }; }
def({ id: 'joint', name: 'Обща позиция', cat: 'diplo', icon: 'file-text', target: 'rival', perWeek: 1, desc: 'Общ документ по тема, по която мислите в една посока. И двете партии печелят от нея, а темата започва да тежи повече. Всяка следваща обща позиция носи по-малко. Твърдото ядро мърмори, ако партията е далечна.',
  cost: { ap: 1, infl: 5 }, can: function (S, t) { return merged(S, t) || (t && red(S, t) ? 'Имаш червена линия към тях.' : t && !X.jointIssue(S, t) ? 'Няма тема, по която сте на едно мнение.' : t && X.rel(S, 'me', t) < 0 ? 'Нужни са отношения поне 0.' : t && st(S).pacts[t] === 'joint' ? 'Вече имате обща позиция.' : true); },
  preview: function (S, t) { return X.jointIssue(S, t) ? jointFx(S, t) : 'Няма обща тема.'; },
  run: function (S, t) { var R = st(S), id = X.jointIssue(S, t), f = jointFx(S, t); G.Model.shift(S, t, f.groups); R.joints = (R.joints || 0) + 1; R.pacts[t] = 'joint'; R.until[t] = Math.max(R.until[t] || 0, aw(S) + G.Engine.till(S, 5)); note(S, t, 'file-text', 'Обща позиция с теб по „' + issue(id).name + '“.', 'me'); return { text: 'Обща позиция ' + G.s(q(S, t)) + ' по „' + issue(id).name + '“.', fx: f, tone: 'up' }; } });

X.mergeCan = function (S, t) { /* условията за обща листа, за екрана */
  var a = X.pollOf(S, 'me'), b = X.pollOf(S, t);
  return [['Другата партия е малка (под 8%)', b < 8, G.pct(b)], ['Ти си водещият партньор', a >= b * .85, G.pct(a) + ' срещу ' + G.pct(b)], ['Отношения поне 35', X.rel(S, 'me', t) >= 35, G.sign(X.rel(S, 'me', t))], ['Съвместимост поне 45', X.compat(S, 'me', t) >= 45, String(X.compat(S, 'me', t))], ['До регистрацията на листите', S.week <= S.weeks - 4, 'до седмица ' + (S.weeks - 4)], ['Още нямаш обща листа', !Object.keys(st(S).merged).some(function (k) { return st(S).merged[k].into === 'me'; }), '']];
};
def({ id: 'coalesce', name: 'Предизборна коалиция', cat: 'diplo', icon: 'layers', target: 'rival', perWeek: 1, desc: 'Обща листа с малка партия. Не всички нейни избиратели идват с нея, а твоите хора губят места. Прагът остава 4%.',
  cost: { infl: 18, energy: 10 }, can: function (S, t) { var m = merged(S, t); if (m) return m; if (!t) return true; if (red(S, t)) return 'Имаш червена линия към тях.'; var f = X.mergeCan(S, t).filter(function (x) { return !x[1]; })[0]; return f ? 'Не е изпълнено: ' + f[0].charAt(0).toLowerCase() + f[0].slice(1) + '.' : true; },
  preview: function () { return 'Отваря преговори за условията.'; },
  run: function (S, t) { G.Engine.push(S, { type: 'merge', pid: t }); return { text: 'Преговори за обща листа ' + G.s(q(S, t)) + '.' }; } });

function redFx(S, t) { var F = S.parties[t].aff, g = {}; GID.forEach(function (x) { var v = F[x] || 0; if (v <= -4) g[x] = .9; else if (v >= 5) g[x] = -.9; }); return { trust: 2, ent: 4, groups: g, rel: rl(t, -45) }; }
def({ id: 'redline', name: 'Червена линия', cat: 'diplo', icon: 'x', target: 'rival', perWeek: 1, desc: '„С тях няма да управляваме.“ Харесва се на противниците им и отблъсква симпатизантите. Ако после я прекрачиш, цената е тежка: доверие −14, единство −10.',
  cost: { ap: 1 }, can: function (S, t) { return merged(S, t) || (t && red(S, t) ? 'Вече е обявена.' : t && st(S).pacts[t] ? 'Имате договорка с тях.' : st(S).redlines.length >= 3 ? 'Три червени линии стигат: иначе няма с кого да управляваш.' : true); },
  preview: function (S, t) { return redFx(S, t); },
  run: function (S, t) { st(S).redlines.push(t); st(S).p[t].grudge.me = (st(S).p[t].grudge.me || 0) + 10; note(S, t, 'x', 'Червена линия: ти обяви, че няма да управлявате заедно.', 'me'); return { text: 'Червена линия: никакво управление ' + G.s(q(S, t)) + '.', fx: redFx(S, t) }; } });

/* ---------- контрастна атака ---------- */
X.pact = function (S, t) { return (st(S).pacts || {})[t] || null; };
/* Всяко явно нападение къса договорката. Добавя цената към fx и връща изречение за дневника */
var breakPact = X.breakPact = function (S, t, fx) { var R = st(S); if (!R.pacts || !R.pacts[t]) return ''; delete R.pacts[t]; delete R.until[t]; fx.trust = (fx.trust || 0) - 4; fx.rel = fx.rel || {}; fx.rel[t] = (fx.rel[t] || 0) - 25; note(S, t, 'x', 'Договорката падна, защото ти ги нападна.', 'me'); return ' Това нарушава договорката ви.'; };
function tired(S, t) { return 1 / (1 + .3 * ((st(S).con || {})[t] || 0)); }
function contrastFx(S, t) {
  var b = bestIssue(S, 'me', t), i = G.ISSUE_IDS.indexOf(b.id), l = (st(S).intel[t] || {}).lvl || 0, sk = l >= 2 && st(S).p[t].sk.used < 2 ? 1.35 : 1, k = c(.55 + b.v * 1.5, .5, 1.25) * (1 + .12 * Math.min(l, 1)) * sk * G.Actions.form(S) * tired(S, t), a = {}, d = {};
  GID.map(function (g) { var I = G.IDEALS[g][i]; return [g, I[1] * (Math.abs(I[0] - S.parties[t].issues[b.id]) - Math.abs(I[0] - S.parties.me.issues[b.id]))]; }).filter(function (x) { return x[1] > .2; }).sort(function (x, y) { return y[1] - x[1]; }).slice(0, 3).forEach(function (x) { a[x[0]] = .55 * k; d[x[0]] = -.9 * k; });
  var r = {}; r[t] = { trust: -2.2 * k, groups: d }; return { issue: b.id, k: k, fx: { groups: a, rivals: r, rel: rl(t, -9), sal: rl(b.id, .1) } };
}
def({ id: 'contrast', name: 'Контрастна атака', cat: 'media', icon: 'swords', target: 'rival', perWeek: 2, desc: 'Показваш как са гласували те и какво предлагаш ти, с посочени източници. Колкото по-добре ги познаваш, толкова по-силен е ударът. Повторен удар срещу същата партия има по-слаб ефект. Ще ти го върнат.',
  cost: { ap: 1, money: 5000, energy: 6 }, can: function (S, t) { return merged(S, t) || true; },
  preview: function (S, t) { return round1(contrastFx(S, t).fx); },
  run: function (S, t) {
    var o = contrastFx(S, t), fx = o.fx, R = st(S), v = G.range(S, .7, 1.3), p = breakPact(S, t, fx), weak = o.k < .7 * tired(S, t); R.con = R.con || {}; R.con[t] = (R.con[t] || 0) + 1; for (var g in fx.groups) fx.groups[g] *= v; fx.rivals[t].trust *= v; if (R.intel[t] && R.intel[t].lvl >= 2) R.p[t].sk.used++;
    R.p[t].grudge.me = (R.p[t].grudge.me || 0) + 14; fx.xp = 3; if (S.used.contrast > 1) fx.trust = (fx.trust || 0) - 1; if (weak && G.chance(S, .35)) fx.trust = (fx.trust || 0) - 1.5;
    return { text: 'Контрастна атака срещу ' + q(S, t) + ' по „' + issue(o.issue).name + '“.' + (weak ? ' Разликата ви там е малка и атаката е слаба.' : '') + p, fx: fx, tone: weak ? '' : 'up' }; } });

/* ---------- тъмни действия: ефектът идва в края на седмицата, рискът остава ---------- */
var OPS = X.OPS = {
  leak: { name: 'Изтекъл компромат', icon: 'file-text', risk: 13, hot: 1.1, weeks: 1 },
  trolls: { name: 'Мрежа от фалшиви профили', icon: 'ghost', risk: 11, hot: 1, weeks: 3 },
  slush: { name: 'Пари без име', icon: 'coins', risk: 16, hot: 1.25, weeks: 1 }
};
function dark(S, type, pid) { st(S).ops.push({ type: type, pid: pid || '', w: aw(S), left: OPS[type].weeks, blown: 0 }); return { risk: Math.round(OPS[type].risk * G.mod(S, 'me', 'risk.gain')) }; }
function darkCan(S, type) { return S.cycle > 0 && st(S).ops.filter(function (o) { return o.type === type && o.left > 0; }).length ? 'Още тече.' : true; }
def({ id: 'leak', name: 'Изтекъл компромат', cat: 'dark', icon: 'file-text', target: 'rival', perWeek: 1, desc: 'Анонимен плик до три редакции. Материалът излиза в края на седмицата и вреди много на съперника. По плика обаче остават следи, а журналистите умеят да ги търсят.',
  cost: { ap: 1, money: 7000, infl: 4 }, can: function (S, t) { return merged(S, t) || darkCan(S, 'leak'); },
  preview: function (S, t) { var i = (st(S).intel[t] || {}).lvl || 0; return 'Доверие в партията им около −' + (i >= 2 ? 9 : 6) + ', част от избирателите им идват при теб. Риск +' + Math.round(OPS.leak.risk * G.mod(S, 'me', 'risk.gain')) + (i < 2 ? '. С разузнаване ниво 2 е по-силно и по-малко рисковано.' : '.'); },
  run: function (S, t) { var f = dark(S, 'leak', t); if (((st(S).intel[t] || {}).lvl || 0) >= 2) f.risk = Math.round(f.risk * .75); return { text: 'Анонимен плик с компромат за ' + q(S, t) + ' тръгна към три редакции.', fx: f }; } });
def({ id: 'trolls', name: 'Мрежа от фалшиви профили', cat: 'dark', icon: 'ghost', target: 'rival', perWeek: 1, desc: 'Три седмици „обикновени хора“ без снимки хвалят теб и мразят тях. Евтино, шумно и проследимо.',
  cost: { ap: 1, money: 8000 }, can: function (S, t) { return merged(S, t) || darkCan(S, 'trolls'); },
  preview: function (S) { return 'Три седмици: млади и разочаровани +0,9 за теб, а доверието в съперника пада. Риск +' + Math.round(OPS.trolls.risk * G.mod(S, 'me', 'risk.gain')) + '.'; },
  run: function (S, t) { return { text: 'Сто нови профила изведнъж започват да ругаят ' + q(S, t) + '.', fx: dark(S, 'trolls', t) }; } });
X.slushSum = function (S) { return Math.round(42000 * Math.sqrt(G.Engine.diff(S).money) / 1000) * 1000; };
def({ id: 'slush', name: 'Пари без име', cat: 'dark', icon: 'coins', target: 'none', perWeek: 1, desc: 'Куфарче от „приятел на партията“, което не минава през регистъра. Идва до края на седмицата. Някой ден приятелят ще поиска услуга.',
  cost: { infl: 3 }, can: function (S) { return darkCan(S, 'slush'); },
  preview: function (S) { return G.eur(X.slushSum(S)) + ' в края на седмицата. Риск +' + Math.round(OPS.slush.risk * G.mod(S, 'me', 'risk.gain')) + '. При разкриване връщаш двойно.'; },
  run: function (S) { return { text: '„Приятел на партията“ ще донесе парите в петък.', fx: dark(S, 'slush') }; } });
/* Вероятност за разкриване на едно дело за седмица */
X.blowChance = function (S, o) { var age = aw(S) - o.w; if (o.blown || age > 9) return 0; return c((.035 + S.risk / 520) * OPS[o.type].hot * (G.Engine.diff(S).ai >= 1 ? 1.2 : 1) * (S.week > S.weeks - 3 ? 1.5 : 1), 0, .4); };
function darkWeek(S) {
  var R = st(S), t;
  R.ops.forEach(function (o) {
    if (o.left > 0) { o.left--; t = o.pid && live(S, o.pid) ? S.parties[o.pid] : null; var g = {}, i = ((R.intel[o.pid] || {}).lvl || 0) >= 2;
      if (o.type === 'leak' && t) { X.style(S, o.pid).focus.forEach(function (x) { g[x] = i ? -1.9 : -1.2; }); t.trust = c(t.trust - (i ? 9 : 6), 0, 100); t.momentum = c(t.momentum - 1.2, -6, 6); t.unity -= 5; G.Model.shift(S, o.pid, g); var u = {}; for (var k in g) u[k] = i ? 1.2 : .9; G.fx.apply(S, { groups: u }); note(S, o.pid, 'siren', 'Документи срещу тях изтекоха в медиите.'); G.Engine.log(S, 'file-text', 'В редакциите пристигат документи за ' + q(S, o.pid) + '. Никой не знае кой ги праща.'); }
      if (o.type === 'trolls') { G.fx.apply(S, { groups: { youth: .9, lost: .9 } }); if (t) { t.trust = c(t.trust - 1.4, 0, 100); G.Model.shift(S, o.pid, { youth: -.7, lost: -.7 }); } }
      if (o.type === 'slush') { G.fx.apply(S, { money: X.slushSum(S) }); G.Engine.log(S, 'coins', 'В касата влязоха ' + G.eur(X.slushSum(S)) + '. В регистъра ги няма.'); } }
    if (!R.boom && !o.blown && S.week < S.weeks && G.chance(S, X.blowChance(S, o))) { o.blown = 1; R.boom = G.clone(o); }
  });
}

/* ---------- сцени: атака, разкриване, обща листа, предложение ----------
   X.scene(S,item) → {icon,title,pid,text,facts:[..],options:[{id,label,icon,desc,chance?,fx?,bad?}]}; X.answer(S,item,id) → {text,fx,tone} (записва item.done) */
var LINES = {
  record: ['„По „{i}“ говорят едно в София и друго във Видин. Попитайте ги утре, ще чуете трето.“', '„Прочетох програмата им по „{i}“. Половин страница, от която половината е заглавие.“', '„Нямат нито един закон зад гърба си, а ни дават уроци по темата „{i}“.“'],
  money: ['„Билбордовете им са повече от членовете. Кой плаща?“', '„Отдавна чакаме списъка с дарителите им. Явно ще чакаме и утре, и вдругиден.“', '„Партия на няколко месеца с бюджет като на голяма. Интересно, нали?“'],
  fear: ['„Един глас за тях е един глас за хаоса. После ще ни търсите, но ще е късно.“', '„Ако те влязат в кабинета, до пролетта ще сме пак на избори.“', '„Те експериментират. Само че опитните мишки сте вие.“'],
  smear: ['Профил без снимка твърди, че програмата ти е писана от приложение за рецепти. До обяд слухът е в три сайта.', 'Сайт с пет читатели „разкрива“, че щабът ти се командва от врачка. До вечерта читателите са петдесет хиляди.', 'По мрежите тръгва твоя снимка с яхта. Всъщност е водно колело, но никой не се вглежда.'],
  unity: ['„Те не могат да се разберат помежду си, а искат да управляват държава.“', '„Чух, че имат две централи. По една за всяко крило.“', '„Питайте ги кой води партията. После питайте друг от тях и ще чуете друго име.“']
};
var KIND = { record: ['Удар по позиция', 'Фактите работят тук, стига да ти вярват.'], money: ['Въпрос за парите', 'Мълчанието изглежда зле. Фактите помагат, ако сметките са чисти.'], fear: ['Плашат хората с теб', 'Контраатаката удобно сменя темата.'], smear: ['Слух без източник', 'Често стига една шега, а слухът може и сам да заглъхне.'], unity: ['Удар по единството', 'Ако мълчиш, ще изглежда, че са прави.'] };
function attackOpts(S, h) {
  var me = S.parties.me, r = S.parties[h.pid], P = h.power, k = h.kind, base = hurt(S, h, 1), t = me.trust - 50, un = me.unity, w = G.Actions.form(S), sil = { record: .95, money: 1.35, fear: .8, smear: .5, unity: 1.2 }[k];
  function s(m) { return hurt(S, h, m); } function mix(a, b) { var o = G.clone(a), x; for (x in b) if (x === 'groups') { o.groups = o.groups || {}; for (var g in b.groups) o.groups[g] = (o.groups[g] || 0) + b.groups[g]; } else o[x] = (typeof o[x] === 'number' ? o[x] : 0) || typeof b[x] === 'number' ? (o[x] || 0) + b[x] : b[x]; return round1(o); }
  var cr = {}; cr[h.pid] = { trust: -2.4 * P }; var lvl = (st(S).intel[h.pid] || {}).lvl || 0;
  return [
    { id: 'silence', label: 'Мълчание', icon: 'volume-x', desc: 'Не отговаряш и не даваш нов повод за новини. Пестиш време и сили.', fx: mix(s(sil), { energy: 4 }), good: 'След два дни вече никой не говореше за това.' },
    { id: 'counter', label: 'Контраатака', icon: 'swords', desc: 'Връщаш удара и сменяш темата, но враждата продължава.' + (lvl ? ' Досието ти за тях помага.' : ''), chance: c(.46 + (me.trust - r.trust) * .009 + ({ fear: .15, record: -.08, money: -.1 }[k] || 0) + lvl * .06, .1, .9),
      fx: mix(s(.45), { ent: 4, rivals: cr, rel: rl(h.pid, -10) }), bad: mix(s(1.3), { unity: -2, rel: rl(h.pid, -10) }), good: 'Два дни по-късно въпросите са към тях.', fail: 'Прозвуча като „Ами вие?“. Хората запомниха обвинението, а не отговора.' },
    { id: 'facts', label: 'Факти', icon: 'file-text', desc: 'Документи, числа и дълга пресконференция. Струва пари и сили.' + (st(S).facts ? ' Всяка следваща пресконференция се слуша по-малко.' : ''), chance: c(.52 + t * .01 + (k === 'money' ? (S.risk < 15 ? .22 : -.3) : { record: .14, smear: -.12, unity: -.05 }[k] || 0) - .07 * Math.min(4, st(S).facts || 0), .08, .9) * (w < 1 ? .85 : 1),
      fx: { money: -2500, energy: -8, trust: 1.5, xp: 4, groups: { public: .4, business: .3 } }, bad: mix(s(.95), { money: -2500, energy: -8 }), good: 'Числата издържаха. Дори водещият ги прочете докрай.', fail: 'Никой не стигна до таблица 14. В новините остана тяхното обвинение.' },
    { id: 'humor', label: 'Хумор', icon: 'party-popper', desc: 'Една добра шега струва повече от десет опровержения. Една лоша също се помни.' + (st(S).hum ? ' Хората вече са чували твоите шеги и е по-трудно да ги разсмееш.' : ''), chance: c(.43 + ({ smear: .3, fear: .07, record: -.08, money: -.25 }[k] || 0) + (me.ent - 50) * .004 - Math.min(.3, (st(S).hum || 0) * .08), .08, .9),
      fx: { momentum: 1, ent: 5, groups: { youth: .8, lost: .6, diaspora: .5 }, xp: 2 }, bad: mix(s(1.25), { groups: { seniors: -.6, public: -.4 } }), good: JOKES[(st(S).hum || 0) % JOKES.length] + ' Клипът обиколи мрежите.', fail: 'Шегата не се получи и сега трябва да обяснявате и нея.' }
  ];
}
function exposedOpts(S, op) {
  var t = (op.type === 'slush' ? 1.25 : 1) * shock(S);
  return [
    { id: 'admit', label: 'Признаваме', icon: 'gavel', desc: 'Лидерът излиза пред камерите без увъртане. Щетата е голяма, но еднократна.', fx: round1(mods(S, { trust: -9 * t, unity: -3 })), good: 'Три дни ви критикуват, после хората казват: „Поне си признаха.“' },
    { id: 'blame', label: 'Виновен е щабът', icon: 'users', desc: 'Уволняваш човек от щаба. Останалите запомнят кой го изгони.', fx: round1(mods(S, { trust: -6 * t, unity: -15, ent: -4 })), good: 'Уволненият си събра нещата в един кашон. В коридора никой не продума.' },
    { id: 'deny', label: 'Отричаме всичко', icon: 'shield', desc: 'Ако ви повярват, минава леко. Ако излезе втори документ, щетите са много по-големи.', chance: c(.5 - S.risk / 220, .15, .5), fx: round1(mods(S, { trust: -3 * t })), bad: round1(mods(S, { trust: -17 * t, unity: -8 })), good: 'Втори документ не излезе. Този път.', fail: 'На третия ден излезе вторият документ. С дата и подпис.' }
  ];
}
function mergeOpts(S, pid) {
  var cl = X.compat(S, 'me', pid), k = c(.55 + (cl - 45) / 120, .55, .9), b = null, B = S.parties[pid].issues, A = S.parties.me.issues; G.ISSUE_IDS.forEach(function (i) { var d = Math.abs(B[i]) >= 1 ? Math.abs(A[i] - B[i]) : 0; if (d >= .5 && (!b || d > b.d)) b = { id: i, d: d }; });
  var r = X.rel(S, 'me', pid), stance = b ? rl(b.id, c(Math.round((A[b.id] + (B[b.id] > A[b.id] ? 1 : -1) * Math.min(1, b.d)) * 2) / 2, -2, 2)) : null, dx = S.parties[pid].pos, mp = S.parties.me.pos;
  var txt = b ? ' Приемаш и тяхната линия по „' + issue(b.id).name + '“.' : '';
  return [
    { id: 'gen', label: 'Щедри условия', icon: 'hand-heart', desc: 'Избираеми места във всеки голям район и общ щаб.' + txt, rate: .8 * k, fx: { unity: -18, money: -25000, trust: -2, ent: 2, stance: stance, ax: [(dx[0] - mp[0]) * .2, (dx[1] - mp[1]) * .2] } },
    { id: 'mid', label: 'По силата на проучванията', icon: 'scale', desc: 'Места според дела на всяка партия. Никой не е доволен, значи е честно.', rate: .68 * k, chance: c(.55 + (r - 30) / 90, .3, .95), fx: { unity: -8, money: -10000, trust: -1 }, bad: { rel: rl(pid, -12), unity: -2 } },
    { id: 'hard', label: 'Или идвате, или оставате под прага', icon: 'gavel', desc: 'Почти никакви места. Може да хлопнат вратата.', rate: .5 * k, chance: c((X.pollOf(S, pid) < 4.5 ? .5 : .2) + (r - 35) / 150, .08, .75), fx: { unity: -4, trust: -1 }, bad: { rel: rl(pid, -30), unity: -2 } },
    { id: 'no', label: 'Отказваме се от преговорите', icon: 'x', desc: 'Похарченото влияние не се връща.', fx: { rel: rl(pid, -5) } }
  ].map(function (o) { if (o.rate) { o.rate = Math.round(o.rate * 100) / 100; o.desc += ' Идват около ' + Math.round(o.rate * 100) + '% от избирателите им.'; } return o; });
}
function offer(S) { /* съперниците също искат нещо */
  var R = st(S), L = alive(S).filter(function (p) { return !R.pacts[p] && !red(S, p); }), o = [], e = R.est[0];
  L.forEach(function (p) { var r = X.rel(S, 'me', p), en = (X.threats(S, p).filter(function (x) { return x.pid !== 'me'; })[0] || {}).pid; if (r > 5) o.push({ k: 'pact', pid: p, w: 1 + r / 30 }); if (r > -5 && en && !red(S, en)) o.push({ k: 'gang', pid: p, en: en, w: .8 }); if (S.parties[p].unity < 58 && R.defC !== S.cycle) o.push({ k: 'defect', pid: p, w: 1.2, g: G.pick(S, X.style(S, p).focus) }); if (r < 0 && e.me > 12) o.push({ k: 'ultimatum', pid: p, w: .9, i: bestIssue(S, 'me', p).id }); });
  if (o.length) { var x = G.weighted(S, o, function (y) { return y.w; }); delete x.w; if (x.k === 'defect') R.defC = S.cycle; G.Engine.push(S, { type: 'offer', o: x }); }
}
function offerDef(S, o) {
  var n = q(S, o.pid), no = { id: 'no', label: 'Отказваме', icon: 'x', desc: 'Учтиво, без обяснения.', fx: { rel: rl(o.pid, -4) }, good: 'Отказът мина тихо.' };
  if (o.k === 'pact') return { t: 'Предложение за примирие', x: n + ' предлага ' + G.pl(X.pactLen(S), 'седмица', 'седмици') + ' без взаимни удари. Имат други битки и не искат втори фронт.', o: [{ id: 'yes', label: 'Приемаме', icon: 'handshake', desc: 'Пакт за ' + G.pl(X.pactLen(S), 'седмица', 'седмици') + '. Нарушението струва доверие. Идеалистите в партията ти няма да се зарадват.', fx: { rel: rl(o.pid, 8), unity: X.closeness(S, 'me', o.pid) < 40 ? -4 : 0 }, pact: 1, good: 'Стиснахте си ръцете. Без снимка.' }, no] };
  if (o.k === 'gang') { var a = {}; a[o.en] = { trust: -3.5 }; var r = rl(o.pid, 10); r[o.en] = -20; return { t: 'Общ удар?', x: n + ' събира съюзници срещу ' + q(S, o.en) + '. Искат в четвъртък двете партии да нападнат едновременно, с едни и същи думи.', o: [{ id: 'yes', label: 'Включваме се', icon: 'swords', desc: 'Силен удар, но си създаваш враг.', fx: { rivals: a, rel: r, groups: { lost: -.4 }, ent: 2 }, foe: o.en, good: 'В 18:00 двете партии нападнаха ' + q(S, o.en) + ' с почти едни и същи думи.' }, { id: 'tell', label: 'Предупреждаваме ' + q(S, o.en), icon: 'mail', desc: 'Печелиш един приятел, но губиш друг.', fx: { rel: (function () { var z = rl(o.pid, -22); z[o.en] = 16; return z; })() }, good: 'Благодариха ти и обещаха да помнят услугата.' }, no] }; }
  if (o.k === 'defect') { var g = {}; g[o.g] = 1.6; return { t: 'Познато лице търси нов дом', x: 'Човек от ръководството на ' + n + ' иска да мине при вас. Води избиратели, но има и труден характер.', o: [{ id: 'yes', label: 'Добре дошли', icon: 'user-plus', desc: 'Място в листите и обща снимка пред знамето.', fx: { groups: g, unity: -7, trust: -1, rel: rl(o.pid, -16), rivals: (function () { var z = {}; z[o.pid] = { trust: -2 }; return z; })() }, good: 'Новото лице вече дава съвети на всички.' }, { id: 'later', label: 'Само като обикновен член', icon: 'user', desc: 'Без привилегии. Повечето се отказват.', fx: { trust: 1, unity: 2, rel: rl(o.pid, 3) }, good: 'Човекът размисли и остана в старата си партия.' }] }; }
  var ax = S.parties.me.issues[o.i]; return { t: 'Ултиматум', x: n + ' иска да омекотиш позицията си по „' + issue(o.i).name + '“. Иначе заплашват да те нападат седмици наред.', o: [{ id: 'yield', label: 'Омекотяваме', icon: 'undo-2', desc: 'Половин крачка назад по темата.', fx: { stance: rl(o.i, ax - Math.sign(ax || 1) * .5), trust: -2, unity: -3, rel: rl(o.pid, 14) }, good: 'Те обявиха победа, но ти спечели време.' }, { id: 'stand', label: 'Не отстъпваме', icon: 'shield', desc: 'Твоите хора ще го оценят. Очаквай удари.', fx: { ent: 4, unity: 2, rel: rl(o.pid, -12), sal: rl(o.i, .2) }, foe: o.pid, good: 'Отказваш с едно изречение. Политиците рядко са толкова кратки.' }] };
}
X.scene = function (S, it) {
  var R = st(S), x;
  if (it.type === 'attack') { var h = it.h; return { icon: 'swords', title: q(S, h.pid) + ' напада', pid: h.pid, kind: KIND[h.kind][0], text: LINES[h.kind][h.v % 3].replace('{i}', issue(h.issue).name), hint: KIND[h.kind][1], power: h.power, groups: h.groups, options: attackOpts(S, h) }; }
  if (it.type === 'exposed') return { icon: 'siren', title: 'Разкритие: ' + OPS[it.op.type].name.toLowerCase(), kind: OPS[it.op.type].name, text: { leak: 'Журналистка от третата редакция е проверила плика. Куриерската фирма е запазила името на подателя: човек от твоя щаб.', trolls: 'Един от „обикновените хора“ забравил да смени профила и благодарил на щаба ти за плащането. Публично.', slush: '„Приятелят на партията“ е дал интервю и разказва за парите с всички подробности.' }[it.op.type], hint: 'Каквото и да отговориш, следват удар по инерцията, глоба и прокурорска проверка.', base: exposedBase(S, it.op), options: exposedOpts(S, it.op) };
  if (it.type === 'merge') return { icon: 'layers', title: 'Обща листа ' + G.s(q(S, it.pid)), pid: it.pid, kind: 'Преговори', text: 'Масата е дълга, списъкът с искания – още по-дълъг. Всяко място, което отстъпваш в листата, някой от твоите хора вече смята за свое.', hint: 'Прагът остава 4%. Избирателите на малката партия, които не дойдат, се пръскат между всички.', options: mergeOpts(S, it.pid) };
  x = offerDef(S, it.o); return { icon: 'mail', title: x.t, pid: it.o.pid, kind: 'Предложение', text: x.x, options: x.o };
};
/* всяко следващо разкритие изненадва по-малко */
function shock(S) { return 1 / (1 + .5 * Math.max(0, (st(S).booms || 1) - 1)); }
function soft(fx, k) { var o = {}, x; for (x in fx) o[x] = typeof fx[x] === 'number' && x !== 'money' ? fx[x] * k : x === 'groups' ? soft(fx[x], k) : fx[x]; return o; }
function exposedBase(S, op) { return round1(soft(mods(S, { momentum: -1.8, ent: -6, groups: { lost: -1.8, diaspora: -1.5, public: -1 }, money: op.type === 'slush' ? -2 * X.slushSum(S) : -15000 }), shock(S))); }
var JOKES = ['Каза: „Ако това е най-лошото, което намериха, значи сме много скучни.“', 'Каза: „Благодарим за рекламата. Иначе трябваше да си я платим.“', 'Каза: „Казват, че съм опасен човек. Кучето ми не е съгласно.“', 'Каза: „Толкова често говорят за нас, че вече можем да ги приемем за членове.“', 'Каза: „Прочетох обвинението два пъти. И двата пъти беше смешно.“', 'Каза: „Ако критиката беше ток, техният щаб щеше да захранва цяла София.“'];
X.answer = function (S, it, id) {
  if (it.done) return it.done; var R = st(S), sc = X.scene(S, it), o = G.byId(sc.options, id), ok = o.chance === undefined || (it.type === 'merge' ? G.fate(S, 'merge' + it.pid) < o.chance : G.chance(S, o.chance)), fx = ok ? o.fx : o.bad, h = it.h;
  if (sc.base) { G.fx.apply(S, sc.base, { src: 'exposed' }); alive(S).forEach(function (p) { addRel(S, 'me', p, -5); }); S.risk = c(S.risk - 14, 0, 100); R.ops.forEach(function (y) { if (y.type === it.op.type) y.blown = 1; }); /* проверката намира и старите дела от същия вид */ if (it.op.pid && R.pacts[it.op.pid]) { fx = G.clone(fx); breakPact(S, it.op.pid, fx); } }
  if (it.type === 'merge' && id !== 'no' && ok) { merge(S, 'me', it.pid, o.rate); if (R.redlines.length > 2) R.redlines.length = 2; o.good = 'Подписахте. ' + q(S, it.pid) + ' влиза в твоите листи, но на общата снимка никой не се усмихва.'; }
  if (it.type === 'merge' && !ok) o.fail = 'Станаха от масата и си тръгнаха. Вложеното влияние е загубено.';
  if (id === 'no' && it.type === 'merge') o.good = 'Засега всеки по своя път.';
  if (o.pact) { R.pacts[it.o.pid] = 'nonaggr'; R.until[it.o.pid] = aw(S) + X.pactLen(S); }
  if (o.foe && it.o.k === 'gang') { fx = G.clone(fx); breakPact(S, o.foe, fx); }
  if (o.foe) R.p[o.foe].grudge.me = (R.p[o.foe].grudge.me || 0) + 16;
  if (it.type === 'attack' && id === 'humor') R.hum = (R.hum || 0) + 1;
  if (it.type === 'attack' && id === 'facts') R.facts = (R.facts || 0) + 1;
  if (it.type === 'attack' && id === 'counter') R.p[h.pid].grudge.me = (R.p[h.pid].grudge.me || 0) + 8;
  G.fx.apply(S, fx, { src: it.type }); S.stats.decisions++;
  it.done = { id: id, ok: ok, label: o.label, text: ok ? (o.good || '') : o.fail, fx: G.clone(fx), base: sc.base || null, tone: ok ? 'up' : 'down' };
  G.Engine.log(S, sc.icon, sc.title + (/[?!]$/.test(sc.title) ? ' ' : '. ') + 'Отговорът: ' + o.label.charAt(0).toLowerCase() + o.label.slice(1) + '. ' + it.done.text, ok ? '' : 'down'); return it.done;
};
/* бот: очаквана стойност на отговора */
function worth(S, fx) { var v = 0, k; if (!fx) return 0; v += (fx.trust || 0) * .09 + (fx.unity || 0) * .035 + (fx.momentum || 0) * .3 + (fx.ent || 0) * .025 + (fx.money || 0) / 60000 + (fx.energy || 0) * .01; for (k in fx.groups || {}) v += fx.groups[k] * MIX[k]; for (k in fx.rel || {}) v += fx.rel[k] * .003; return v; }
function auto(S, it, skill) {
  var o = X.scene(S, it).options, b = null; if (!G.chance(S, skill === undefined ? .5 : skill)) b = G.pick(S, o);
  else o.forEach(function (x) { var p = x.chance === undefined ? 1 : x.chance, v = p * worth(S, x.fx) + (1 - p) * worth(S, x.bad) + (x.rate ? p * x.rate * X.pollOf(S, it.pid) * .35 : 0); if (!b || v > b._v) { b = x; x._v = v; } });
  X.answer(S, it, b.id);
}
['attack', 'exposed', 'merge', 'offer'].forEach(function (t) { G.scenes[t] = { title: function (S, it) { return X.scene(S, it).title; }, auto: auto, cls: 'sc-rivals' }; });
/* бот: дипломация с влияние, без да харчи време */
G.bot = (G.bot || []).concat(function (S, skill) {
  if (S.phase !== 'campaign' || S.queue.length || !skill || !G.chance(S, skill * .8)) return; var L = alive(S).filter(function (p) { return !red(S, p); }).sort(function (a, b) { return X.compat(S, 'me', b) - X.compat(S, 'me', a); }), A = G.Actions, small = L.filter(function (p) { return X.pollOf(S, p) < 8 && X.closeness(S, 'me', p) >= 45; })[0], t = small || L[0];
  function go(id, x) { return x && A.can(S, A.get(id), x) === true && !A.run(S, id, x).error; }
  if (S.queue.length || go('coalesce', small)) return; if (small && X.rel(S, 'me', small) >= 35 && S.week < S.weeks - 4 && S.infl < 24) return;
  if (S.infl > 14) { if (L[0] && !st(S).pacts[L[0]] && X.pactChance(S, L[0]) > .55 && go('pact', L[0])) return; go('meeting', t); }
});
})();
