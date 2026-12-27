/* Ресурси: полеви служители и часовете им, обиколки, доброволци, материали, офиси, резерв, заем, бюджет. Публично: G.Res */
(function () {
'use strict';
var X = G.Res = {}, c = G.clamp, R = G.RULES;
function r2(n) { return Math.round(n * 100) / 100; }

/* pay: цена на седмица за партията (заплата и осигуровки). k: колко върши от всяка дейност за един час */
X.ROLES = [
  { id: 'coord', name: 'Координатор', many: 'Координатори', icon: 'network', pay: 360, k: { org: 1.3, doors: .6, meet: .7, vol: .8, gotv: 1 }, about: 'Строи структури: клубове, списъци, отговорници по места. Всеки следващ екип иска още един.' },
  { id: 'agit', name: 'Агитатор', many: 'Агитатори', icon: 'door-open', pay: 270, k: { org: .5, doors: 1.3, meet: .6, vol: .8, gotv: 1.2 }, about: 'Обикаля от врата на врата, а накрая води хората до урните.' },
  { id: 'event', name: 'Организатор на прояви', many: 'Организатори на прояви', icon: 'megaphone', pay: 340, k: { org: .6, doors: .6, meet: 1.4, vol: .9, gotv: .6 }, about: 'Срещи, сцени и зали. Ако екипът му е в района, митингът на лидера там е с 15% по-силен.' },
  { id: 'vmgr', name: 'Отговорник за доброволците', many: 'Отговорници за доброволците', icon: 'heart-handshake', pay: 330, k: { org: .8, doors: .7, meet: .7, vol: 1.6, gotv: 1.1 }, about: 'Набира доброволци и ги задържа. Всеки намалява отлива в цялата страна.' }
];
X.ACTS = [
  { id: 'org', name: 'Структура', icon: 'network', about: 'Всяка седмица приближава следващото ниво. Екипите стигат до ниво 3, по-нагоре трябва и лидерът.' },
  { id: 'doors', name: 'От врата на врата', icon: 'door-open', about: 'По-силно извън големите градове. Хаби листовки.' },
  { id: 'meet', name: 'Срещи с хора', icon: 'messages-square', about: 'По-силно в градовете, сред младите, бизнеса и публичния сектор. Хаби листовки.' },
  { id: 'vol', name: 'Набиране на доброволци', icon: 'heart-handshake', about: 'Нови доброволци в района. Когато екипът е там, с тяхна помощ върши повече работа.' },
  { id: 'gotv', name: 'Извеждане на вота', icon: 'vote', about: 'Само в последните четири седмици и само в райони със структура.' }
];
X.role = function (id) { return G.byId(X.ROLES, id); };
X.MAX = 40; X.HMIN = 28; X.HMAX = 46; X.PER_WEEK = 6; X.LEAF = 15; X.ORG_CAP = 3;
X.LEAFLETS = [{ n: 5000, p: 62 }, { n: 15000, p: 50 }, { n: 50000, p: 36 }, { n: 150000, p: 26 }]; /* p: € за хиляда */
X.CAR = { week: 210, w4: 175, end: 145 };
var REACH = { doors: { seniors: 1.1, families: 1, regions: 1.2, lost: .8, public: .8, youth: .5, business: .6 }, meet: { youth: 1.05, public: 1.1, business: 1.05, families: .8, seniors: .9, regions: .9, lost: .6 } };
var K = { doors: 1.9, meet: 1.65, gotv: 5 };
var FIRST = ['Ана', 'Борислав', 'Весела', 'Георги', 'Десислава', 'Емил', 'Жана', 'Здравко', 'Ивета', 'Калин', 'Лора', 'Мартин', 'Невена', 'Огнян', 'Петя', 'Радост', 'Симеон', 'Теодора', 'Христо', 'Яна', 'Пламен', 'Галя', 'Стоян', 'Мира'], LAST = 'АБВГДЕЗИКЛМНПРСТХЦЧ';

function base() {
  return { cycle: 1, id: 1, staff: [], plan: { teams: [team(1)], auto: false, tpl: null }, last: null, vol: {}, prog: {}, wear: {}, leaf: 0, cars: 0, pre: [], off: [], loan: null, loans: 0, reserve: 0, back: 0,
    hired: [0, 0], ran: null, rep: null, hist: [], budget: { field: 25, people: 15, tv: 20, radio: 8, boards: 7, print: 5, web: 5, social: 10, polls: 5 }, real: { field: 0, people: 0, polls: 0, other: 0 }, seen: 0, ads: 0, tot: { hours: 0, travel: 0, pts: 0, org: 0 } };
}
function team(id) { return { id: id, route: [], hours: 40, mix: { org: 40, doors: 40, meet: 10, vol: 10, gotv: 0 } }; }
var D = X.data = function (S) { return S.m.res || (S.m.res = base()); };
function official(S) { return S.week > S.weeks - R.OFFICIAL_WEEKS; }
function weeksLeft(S) { return S.weeks - S.week + 1; }

/* ================= Карта и разстояния ================= */
function at(rid) { var m = G.MAP && G.MAP.r; if (!m) return [0, 0]; if (rid === 16) return m.pdv; var q = m[rid === 24 || rid === 25 ? 23 : rid]; return q ? [q.x, q.y] : [2200, 300]; }
X.at = at;
/* по път, в километри: картата е около 0,52 км на единица, а пътищата завиват */
X.km = function (a, b) { if (a === b) return 0; var p = at(a), q = at(b); return Math.max(12, Math.round(.65 * Math.hypot(p[0] - q[0], p[1] - q[1]))); };
X.bases = function (S) { return [23].concat(D(S).off.map(function (o) { return o.rid; }).filter(function (r) { return r !== 23; })); };
X.nearBase = function (S, rid) { return X.bases(S).slice().sort(function (a, b) { return X.km(a, rid) - X.km(b, rid); })[0]; };

/* ================= Хора ================= */
X.lvl = function (p) { return Math.min(4, Math.floor(Math.sqrt(p.xp / 2))); }; /* 0–4 */
X.LVL = ['начално ниво', 'след обучение', 'с опит', 'с голям опит', 'най-висок опит'];
X.tired = function (p) { return 1 - Math.max(0, p.fat - 30) / 110; };
X.power = function (p) { return (.75 + .1 * X.lvl(p)) * X.tired(p); };
X.crew = function (S, tid) { return D(S).staff.filter(function (p) { return p.team === tid; }); };
X.count = function (S, role) { return D(S).staff.filter(function (p) { return !role || p.role === role; }).length; };
X.hireCost = function (role) { return X.role(role).pay + 150; };
X.fireCost = function (role) { return X.role(role).pay * 2; };
X.canHire = function (S, role) {
  var r = D(S); if (S.phase !== 'campaign') return 'Само по време на кампанията.';
  if (r.staff.length >= X.MAX) return 'Щатът е пълен: ' + X.MAX + ' души.';
  if (r.hired[0] === S.week && r.hired[1] >= X.PER_WEEK) return 'Най-много ' + X.PER_WEEK + ' назначения на седмица.';
  if (S.week === S.weeks) return 'В последната седмица никой не започва нова работа.';
  return S.money < X.hireCost(role) ? 'Няма пари за наемането: ' + G.eur(X.hireCost(role)) + '.' : true;
};
X.hire = function (S, role) {
  var ok = X.canHire(S, role), r = D(S); if (ok !== true) return { error: ok };
  pay(S, X.hireCost(role), 'field'); r.hired = [S.week, (r.hired[0] === S.week ? r.hired[1] : 0) + 1];
  var p = { id: r.id++, name: G.pick(S, FIRST) + ' ' + LAST[G.int(S, 0, LAST.length - 1)] + '.', role: role, xp: G.chance(S, .25) ? 2 : 0, fat: 5, team: 0, rid: 23, hours: 0, wk: 0 };
  r.staff.push(p); S.stats.decisions++; return { text: p.name + ' започва: ' + X.role(role).name.toLowerCase() + '.', p: p };
};
X.canFire = function (S, p) { return S.money < X.fireCost(p.role) ? 'Няма пари за обезщетението: ' + G.eur(X.fireCost(p.role)) + '.' : true; };
X.fire = function (S, id) {
  var r = D(S), p = G.byId(r.staff, id); if (!p) return { error: 'Няма такъв човек.' }; var ok = X.canFire(S, p); if (ok !== true) return { error: ok };
  pay(S, X.fireCost(p.role), 'field'); drop(S, p); r.gone = (r.gone && r.gone[0] === S.week ? [S.week, r.gone[1] + 1] : [S.week, 1]);
  if (r.gone[1] > 2) G.fx.apply(S, { unity: -1, ent: -1 }); return { text: p.name + ' напуска с обезщетение.' };
};
function drop(S, p) { var r = D(S); r.staff = r.staff.filter(function (q) { return q !== p; }); }
/* Екипи: вторият и третият се заслужават */
X.TEAM_REQ = [null, { co: 1, org: 0 }, { co: 2, org: 3 }, { co: 3, org: 9 }];
X.canTeam = function (S, n) {
  if (n <= 1) return true; var q = X.TEAM_REQ[n]; if (!q) return 'Най-много три екипа.'; var co = X.count(S, 'coord'), o = 0, k; for (k in S.parties.me.org) o += S.parties.me.org[k];
  var w = []; if (co < q.co) w.push(G.pl(q.co, 'координатор', 'координатора') + ' (имаш ' + co + ')'); if (o < q.org) w.push('общо ' + q.org + ' нива на структурите (имаш ' + o + ')'); return w.length ? 'За екип ' + n + ' трябват ' + w.join(' и ') + '.' : true;
};
X.addTeam = function (S) { var P = D(S).plan, n = P.teams.length + 1, ok = X.canTeam(S, n); if (ok !== true) return { error: ok }; var t = team(n); P.teams.push(t); return { t: t }; };
X.dropTeam = function (S) { var P = D(S).plan; if (P.teams.length < 2) return; var t = P.teams.pop(); X.crew(S, t.id).forEach(function (p) { p.team = 0; }); };
X.assign = function (S, id, tid) { var p = G.byId(D(S).staff, id); if (p) p.team = tid; };
/* Един човек повече или по-малко от дадена роля: влизат най-отпочиналите, излизат най-уморените */
X.move = function (S, tid, role, d) {
  var l = D(S).staff.filter(function (p) { return p.role === role && p.team === (d > 0 ? 0 : tid); }).sort(function (a, b) { return d > 0 ? a.fat - b.fat : b.fat - a.fat; });
  if (!l.length) return { error: d > 0 ? 'Няма свободен човек с тази роля. Наеми още или го вземи от друг екип.' : 'В екипа няма такъв човек.' }; l[0].team = d > 0 ? tid : 0; return {};
};

/* ================= Сметката на един екип =================
   → { n, hours, travel, setup, useful, km, nights, cost:{fuel,hotel,bus,over,total}, stops:[...], pts, warn:[...], stop:'причина'|null } */
X.canStop = function (S, t, rid) {
  if (rid === 32) return 'В чужбина екипите не пътуват. Там гласове носят само рекламата и срещите на лидера.';
  if (t.route.indexOf(rid) >= 0) return true; if (t.route.length >= 3) return 'Един екип минава най-много през 3 района на седмица.';
  var o = D(S).plan.teams.filter(function (x) { return x !== t && x.route.indexOf(rid) >= 0; })[0]; return o ? 'Там вече отива екип ' + o.id + '.' : true;
};
/* Добавя или маха спирка и подрежда маршрута по най-късия път */
X.toggleStop = function (S, t, rid) {
  var i = t.route.indexOf(rid); if (i >= 0) { t.route.splice(i, 1); return {}; } var ok = X.canStop(S, t, rid); if (ok !== true) return { error: ok }; t.route.push(rid); X.order(S, t); return {};
};
X.order = function (S, t) {
  var best = null; (function perm(done, rest) { if (!rest.length) { var b = X.nearBase(S, done[0]), l = X.km(b, done[0]) + X.km(b, done[done.length - 1]), i; for (i = 1; i < done.length; i++) l += X.km(done[i - 1], done[i]); if (!best || l < best.l) best = { l: l, r: done }; return; } rest.forEach(function (x, i) { perm(done.concat(x), rest.filter(function (y, j) { return j !== i; })); }); })([], t.route);
  if (best && best.r.length) t.route = best.r;
};
function mixOf(S, t) { var m = {}, s = 0, off = official(S); X.ACTS.forEach(function (a) { var v = a.id === 'gotv' && !off ? 0 : t.mix[a.id] || 0; m[a.id] = v; s += v; }); X.ACTS.forEach(function (a) { m[a.id] = s ? m[a.id] / s : 0; }); return m; }
X.orgNeed = function (rid, lvl) { return Math.round(30 + 30 * lvl + 3 * G.region(rid).seats); };
X.volCap = function (rid) { return 25 + 8 * G.region(rid).seats; };
X.carsAll = function (S) { var r = D(S); return r.cars + G.sum(r.pre.map(function (p) { return p.n; })); };
function calc(S, t, stock) {
  var r = D(S), crew = X.crew(S, t.id), n = crew.length, o = { t: t, n: n, hours: n * t.hours, travel: 0, setup: 0, useful: 0, km: 0, nights: 0, base: 23, legs: [], cost: { fuel: 0, hotel: 0, bus: 0, over: 0, total: 0 }, stops: [], pts: 0, leaf: 0, leafNeed: 0, warn: [], stop: null, cars: 0 };
  if (!n) { o.stop = 'В екипа няма хора.'; return o; } if (!t.route.length) { o.stop = 'Няма маршрут. Заплатите текат, а никой не пътува.'; return o; }
  var mix = mixOf(S, t); if (!G.sum(Object.keys(mix).map(function (k) { return mix[k]; }))) { o.stop = 'Не е избрана дейност.'; return o; }
  /* път: от най-близката база, през спирките и обратно */
  var b = X.nearBase(S, t.route[0]), pts = [b].concat(t.route, [b]), far = t.route.some(function (x) { return X.km(b, x) > 90; }), i, loop = 0; o.base = b;
  for (i = 1; i < pts.length; i++) { var d = X.km(pts[i - 1], pts[i]); loop += d; o.legs.push(d); }
  o.km = Math.round(far ? loop : loop * 2.5); o.nights = far ? 4 : 0;
  var need = Math.ceil(n / 4), cars = Math.min(need, stock.cars), seat = Math.min(1, cars * 4 / n); o.cars = cars; o.needCars = need; stock.cars -= cars;
  var hp = o.km / 65 * (seat + (1 - seat) * 1.8); o.setup = 3 * n * t.route.length; o.travel = Math.round(hp * n); o.setup = Math.min(o.setup, Math.max(0, o.hours - o.travel)); o.useful = Math.max(0, Math.round(o.hours - o.travel - o.setup));
  var disc = G.mod(S, 'me', 'cost.field');
  o.cost.fuel = Math.round((o.km + 120 * t.route.length) * cars * .14); o.cost.bus = Math.round(o.km * n * (1 - seat) * .08); o.cost.hotel = Math.round(o.nights * n * 32 * disc);
  o.cost.over = Math.round(G.sum(crew.map(function (p) { return Math.max(0, t.hours - 40) * X.role(p.role).pay / 40 * 1.5; }))); o.cost.total = o.cost.fuel + o.cost.bus + o.cost.hotel + o.cost.over;
  if (seat < 1) o.warn.push('Няма места в кола за ' + G.pl(Math.round(n * (1 - seat)), 'човек', 'души') + '. С автобус пътят е почти двойно по-дълъг.');
  if (o.useful < o.hours * .5) o.warn.push('Над половината време отива в път и подготовка. Скъси маршрута или отвори офис наблизо.');
  var fat = G.sum(crew.map(function (p) { return p.fat; })) / n; o.fat = fat; if (fat > 55) o.warn.push('Екипът е уморен (' + Math.round(fat) + ' от 100) и върши ' + Math.round(100 * G.sum(crew.map(X.tired)) / n) + '% от възможното. Седмица под 36 часа помага.');
  if (!o.useful) { o.stop = 'Всички часове отиват за път. Скъси маршрута.'; return o; }
  /* работа по спирки */
  var per = o.useful / t.route.length / n, crowd = 1 / (1 + .025 * (n - 1)), hrs = {}, k; o.crowd = crowd;
  for (k in mix) hrs[k] = mix[k] * per * crowd * G.sum(crew.map(function (p) { return X.power(p) * X.role(p.role).k[k]; }));
  t.route.forEach(function (rid) {
    var g = G.region(rid), vol = r.vol[rid] || 0, vh = Math.min(vol * 4, per * n * 1.2) * .5 * crowd, wear = 1 / (1 + .5 * (r.wear[rid] || 0)), size = Math.pow(8 / g.seats, .5), lvl = S.parties.me.org[rid] || 0, hub = r.off.some(function (x) { return x.rid === rid; }) ? 1.2 : 1;
    var s = { rid: rid, groups: {}, vol: 0, gotv: 0, org: 0, need: 0, lvl: lvl, wear: wear, helpers: Math.round(vh / 2), pts: 0 };
    var hd = (hrs.doors + vh * mix.doors) * wear, hm = (hrs.meet + vh * mix.meet) * wear, use = Math.round((hd + hm + hrs.gotv) * X.LEAF), have = Math.min(use, stock.leaf), lf = use ? .78 + .22 * have / use : 1; stock.leaf -= have; o.leaf += have; o.leafNeed += use;
    var pd = G.RULES.TERRAIN * K.doors * Math.pow(hd / 40, .75) * size * (1.15 - .4 * g.urban) * lf * G.mod(S, 'me', 'act.doors', { region: rid }), pm = G.RULES.TERRAIN * K.meet * Math.pow(hm / 40, .75) * size * (.75 + .4 * g.urban) * lf * G.mod(S, 'me', 'act.meet', { region: rid });
    G.GROUPS.forEach(function (q) { if (g.mix[q.id] > .02) { var v = pd * (REACH.doors[q.id] || 0) + pm * (REACH.meet[q.id] || 0); if (v > .004) s.groups[q.id] = r2(v); } });
    if (lvl < X.ORG_CAP) { s.need = X.orgNeed(rid, lvl); s.org = Math.round((hrs.org + vh * mix.org * .5) * hub); } else if (mix.org > .05) s.full = true;
    var free = Math.max(0, X.volCap(rid) - vol); s.vol = Math.round(Math.min(free, 9 * Math.pow(hrs.vol / 40, .8) * (.4 + S.parties.me.ent / 90) * (.7 + .15 * lvl) * hub));
    if (mix.gotv > 0) { if (lvl > 0) s.gotv = r2(K.gotv * Math.pow((hrs.gotv + vh * mix.gotv) / 40, .75) * size * (.6 + .2 * lvl) * lf * G.mod(S, 'me', 'act.gotv', { region: rid })); else o.warn.push(g.name + ': без структура няма кого да изведеш до урните.'); }
    s.pts = X.nat(S, rid, s.groups); o.pts += s.pts; o.stops.push(s);
  });
  if (o.stops.some(function (s) { return s.full; })) o.warn.push('Структурата на ниво ' + X.ORG_CAP + ' не расте повече от екипи. Насочи часовете другаде.');
  if (o.leafNeed && o.leaf < o.leafNeed * .7) o.warn.push('Листовките не стигат: ' + G.num(o.leaf) + ' от ' + G.num(o.leafNeed) + '. Срещите губят до 22% от ефекта.');
  return o;
}
/* Тежест на точките: колко е една точка в този район за цялата страна */
var WT = null;
X.nat = function (S, rid, groups) {
  if (!WT) { WT = {}; var t = 0; G.REGIONS.forEach(function (r) { WT[r.id] = {}; G.GROUPS.forEach(function (g) { var v = r.voters * r.mix[g.id] * r.tk * g.turn; WT[r.id][g.id] = v; t += v; }); }); G.REGIONS.forEach(function (r) { for (var g in WT[r.id]) WT[r.id][g] /= t; }); }
  var s = 0, k; for (k in groups) s += groups[k] * (WT[rid][k] || 0); return s;
};
/* средни точки в самия район */
X.local = function (s) { X.nat(null, s.rid, {}); var t = 0, k; for (k in WT[s.rid]) t += WT[s.rid][k]; return s.pts / t; };
/* Прогноза на екипите със същия модел, по който седмицата отчита: пробно прибавяне и връщане. П.п. в страната */
X.sim = function (S, stops) {
  if (!stops.length) return 0; var old = {}, og = {}, a = G.Model.national(S), b, gain = G.Engine.diff(S).gain;
  stops.forEach(function (s) { if (!old[s.rid]) { old[s.rid] = S.att[s.rid]; S.att[s.rid] = G.clone(old[s.rid]); og[s.rid] = S.gotv[s.rid].me; } var e = {}, k; for (k in s.groups) e[k] = s.groups[k] * gain * G.mod(S, 'me', 'group.' + k); G.Model.shift(S, 'me', e, { regions: [s.rid] }); if (s.gotv) S.gotv[s.rid].me = c((og[s.rid] || 0) + s.gotv, 0, 30); });
  b = G.Model.national(S); for (var r in old) { S.att[r] = old[r]; if (og[r] === undefined) delete S.gotv[r].me; else S.gotv[r].me = og[r]; } return Math.max(0, b - a);
};
X.pp = function (S, pts) { var p = (S.polls[0] ? S.polls[0].s.me : 3) / 100; return pts * p * (1 - p) * 10; };
/* Целият план: екипите делят коли и листовки по реда си */
X.plan = function (S) {
  var r = D(S), st = { cars: X.carsAll(S), leaf: r.leaf }, o = { teams: r.plan.teams.map(function (t) { return calc(S, t, st); }), idle: X.crew(S, 0).length };
  ['hours', 'travel', 'setup', 'useful', 'km', 'pts', 'leaf', 'leafNeed'].forEach(function (k) { o[k] = G.sum(o.teams.map(function (t) { return t.stop && k !== 'hours' ? 0 : t[k]; })); });
  o.trip = G.sum(o.teams.map(function (t) { return t.stop ? 0 : t.cost.total; })); o.idleHours = o.idle * 40; o.wages = X.wages(S); o.rent = X.rent(S);
  o.org = G.sum(o.teams.map(function (t) { return G.sum(t.stops.map(function (s) { return s.org; })); })); o.vol = G.sum(o.teams.map(function (t) { return G.sum(t.stops.map(function (s) { return s.vol; })); })); o.gotv = G.sum(o.teams.map(function (t) { return G.sum(t.stops.map(function (s) { return s.gotv; })); }));
  o.stopped = o.trip > Math.max(0, S.money); return o;
};
X.wages = function (S) { return G.sum(D(S).staff.map(function (p) { return X.role(p.role).pay; })); };
X.officeRent = function (rid) { return 260 + 25 * G.region(rid).seats; };
X.rent = function (S) { var r = D(S); return r.cars * X.CAR.week + G.sum(r.off.map(function (o) { return X.officeRent(o.rid); })); };
X.vols = function (S) { var v = D(S).vol, s = 0, k; for (k in v) s += v[k]; return Math.round(s); };

/* ================= Шаблони и повторение ================= */
X.TEMPLATES = [
  { id: 'cities', name: 'Градове', icon: 'building-2', mix: { org: 45, doors: 20, meet: 30, vol: 5, gotv: 0 }, about: 'Райони с 11 и повече места. Много хора на едно място, повече срещи.' },
  { id: 'small', name: 'Малки райони', icon: 'tractor', mix: { org: 40, doors: 50, meet: 0, vol: 10, gotv: 0 }, about: 'Райони с до 6 места. По-малко конкуренция за вниманието, повече път.' },
  { id: 'gotv', name: 'До урните', icon: 'vote', mix: { org: 0, doors: 25, meet: 0, vol: 5, gotv: 70 }, about: 'Само последните четири седмици: районите със структура, списъци и телефони.' }
];
X.canTemplate = function (S, id) {
  if (!D(S).staff.length) return 'Първо наеми хора.'; if (id !== 'gotv') return true; if (!official(S)) return 'Започва в последните четири седмици.';
  return G.REGIONS.some(function (r) { return r.seats && S.parties.me.org[r.id] > 0; }) ? true : 'Няма район със структура.';
};
X.template = function (S, id, keep) {
  var ok = X.canTemplate(S, id); if (ok !== true) return { error: ok }; var r = D(S), P = r.plan, T = G.byId(X.TEMPLATES, id), me = S.parties.me, taken = {};
  while (X.addTeam(S).t) { if (P.teams.length >= 3 || r.staff.length < P.teams.length * 4 + 4) break; }
  while (P.teams.length > 1 && (r.staff.length < P.teams.length * 2 || X.canTeam(S, P.teams.length) !== true)) X.dropTeam(S);
  var by = {}, i = 0; if (!keep) { X.ROLES.forEach(function (q) { by[q.id] = r.staff.filter(function (p) { return p.role === q.id; }); }); X.ROLES.forEach(function (q) { by[q.id].forEach(function (p) { p.team = P.teams[i++ % P.teams.length].id; }); }); } else r.staff.forEach(function (p) { if (!p.team) p.team = P.teams[i++ % P.teams.length].id; });
  P.teams.forEach(function (t) { t.route = []; });
  var pool = G.REGIONS.filter(function (g) { return g.seats && (id === 'cities' ? g.seats >= 11 : id === 'small' ? g.seats <= 6 : me.org[g.id] > 0); });
  function val(g) { var v = Math.pow(g.seats, id === 'small' ? .3 : .55) / (1 + .5 * (r.wear[g.id] || 0)); if (id === 'gotv') v *= (.6 + .2 * me.org[g.id]) / (1 + ((S.gotv[g.id] || {}).me || 0) / 12); else v *= 1 + .35 * Math.min(1, (r.prog[g.id] || 0) / X.orgNeed(g.id, me.org[g.id] || 0)) + (me.org[g.id] < 1 ? .25 : 0); return v; }
  P.teams.forEach(function (t) {
    var n = X.crew(S, t.id).length, stops = n >= 6 ? 3 : n >= 3 ? 2 : 1; if (id === 'gotv') stops = Math.min(3, stops + 1);
    for (var j = 0; j < stops; j++) { var best = null; pool.forEach(function (g) { if (taken[g.id]) return; var from = j ? t.route[t.route.length - 1] : X.nearBase(S, g.id), v = val(g) / (1 + X.km(from, g.id) / (j ? 90 : 420)); if (!best || v > best.v) best = { v: v, g: g }; }); if (!best) break; taken[best.g.id] = 1; t.route.push(best.g.id); }
    X.order(S, t);
    t.mix = G.clone(T.mix); var c1 = X.crew(S, t.id), f = c1.length ? G.sum(c1.map(function (p) { return p.fat; })) / c1.length : 0; t.hours = f > 50 ? 32 : 40;
  });
  P.tpl = id; return { text: 'План „' + T.name + '“: ' + G.pl(P.teams.length, 'екип', 'екипа') + '.' };
};
function snap(S) { var r = D(S), o = { w: S.week, teams: G.clone(r.plan.teams), crew: {} }; r.staff.forEach(function (p) { o.crew[p.id] = p.team; }); return o; }
X.canRepeat = function (S) { return D(S).last ? true : 'Още няма минала седмица с план.'; };
X.repeat = function (S) { var r = D(S); if (!r.last) return { error: X.canRepeat(S) }; r.plan.teams = G.clone(r.last.teams); r.staff.forEach(function (p) { p.team = r.last.crew[p.id] || 0; }); return { text: 'Планът от седмица ' + r.last.w + ' е върнат.' }; };

/* ================= Материали, коли, офиси ================= */
function pay(S, n, cat) { sync(S); G.Engine.spend(S, n); var r = D(S); r.real[cat] = (r.real[cat] || 0) + n; r.seen = S.spent; }
X.leafCost = function (i) { var l = X.LEAFLETS[i]; return Math.round(l.n / 1000 * l.p); };
X.buyLeaf = function (S, i) { var l = X.LEAFLETS[i], v = X.leafCost(i); if (v > S.money) return { error: 'Няма достатъчно пари.' }; pay(S, v, 'field'); D(S).leaf += l.n; return { text: 'Поръчани са ' + G.num(l.n) + ' листовки за ' + G.eur(v) + '.' }; };
X.setCars = function (S, n) { D(S).cars = c(n, 0, 10); };
X.carDeal = function (S, kind) { var left = weeksLeft(S), w = kind === 'w4' ? Math.min(4, left) : left; return { weeks: w, week: X.CAR[kind], cost: w * X.CAR[kind] }; };
X.buyCar = function (S, kind) { var d = X.carDeal(S, kind), r = D(S); if (kind === 'end' && d.weeks < 6) return { error: 'Договор до изборите има смисъл поне шест седмици преди тях.' }; if (X.carsAll(S) >= 10) return { error: 'Десет коли стигат за целия щат.' }; if (d.cost > S.money) return { error: 'Няма достатъчно пари.' }; pay(S, d.cost, 'field'); r.pre.push({ n: 1, left: d.weeks }); return { text: 'Кола под наем за ' + G.pl(d.weeks, 'седмица', 'седмици') + ', платена предварително.' }; };
X.officeOpen = function (rid) { return X.officeRent(rid) + 600; };
X.canOffice = function (S, rid) { var r = D(S); if (rid === 32 || !G.region(rid)) return 'Избери район в страната.'; if (rid >= 23 && rid <= 25) return 'Централата вече е в София.'; if (r.off.some(function (o) { return o.rid === rid; })) return 'Там вече има офис.'; if (r.off.length >= 3) return 'Най-много три регионални офиса.'; if (weeksLeft(S) < 4) return 'Договорът е поне за четири седмици, а изборите са по-рано.'; return X.officeOpen(rid) > S.money ? 'Няма пари за откриването: ' + G.eur(X.officeOpen(rid)) + '.' : true; };
X.openOffice = function (S, rid) { var ok = X.canOffice(S, rid); if (ok !== true) return { error: ok }; pay(S, X.officeOpen(rid), 'field'); D(S).off.push({ rid: rid, min: 4 }); G.Engine.log(S, 'building', 'Нов регионален офис: ' + G.region(rid).name + '.', 'up'); return { text: 'Офисът ' + G.v(G.region(rid).name) + ' отваря врати.' }; };
X.closeCost = function (S, rid) { var o = D(S).off.filter(function (x) { return x.rid === rid; })[0]; return o ? Math.max(0, o.min) * X.officeRent(rid) : 0; };
X.closeOffice = function (S, rid) { var v = X.closeCost(S, rid), r = D(S); if (v > S.money) return { error: 'Няма пари за неустойката: ' + G.eur(v) + '.' }; if (v) pay(S, v, 'field'); r.off = r.off.filter(function (x) { return x.rid !== rid; }); return { text: 'Офисът е закрит' + (v ? ' с неустойка ' + G.eur(v) : '') + '.' }; };

/* ================= Резерв и заем ================= */
/* Парите извън касата: резервът и това, което пътува обратно. За дарителите и те са пари */
X.kept = function (S) { var r = D(S); return (r.reserve || 0) + (r.back || 0); };
X.toReserve = function (S, n) { n = Math.round(Math.min(n, S.money)); if (n <= 0) return { error: 'Няма какво да се отдели.' }; S.money -= n; D(S).reserve += n; return { text: G.eur(n) + ' отиват в резерва.' }; };
X.fromReserve = function (S, n) { var r = D(S); n = Math.round(Math.min(n, r.reserve)); if (n <= 0) return { error: 'Резервът е празен.' }; if (S.phase === 'campaign' && S.week >= S.weeks) return { error: 'В последната седмица парите не пристигат преди вота. Ако касата тръгне към минус, резервът сам покрива дупката.' }; r.reserve -= n; r.back += n; return { text: G.eur(n) + ' се връщат в касата в началото на следващата седмица.' }; };
X.weekIncome = function (S) { return G.sum(G.Engine.income(S).filter(function (q) { return q.v > 0; }).map(function (q) { return q.v; })); };
X.loanRate = function (S) { return Math.round(c(.3 + (60 - S.parties.me.trust) * .01 + D(S).loans * .1, .2, .8) * 10) / 10; }; /* % на седмица върху остатъка */
X.loanMax = function (S) { return Math.min(120000, Math.floor(X.weekIncome(S) * 5 / 5000) * 5000); };
X.canLoan = function (S) { if (S.phase !== 'campaign') return 'Само по време на кампанията.'; if (D(S).loan) return 'Банката не дава втори заем, преди да върнеш първия.'; if (weeksLeft(S) < 5) return 'Банката не дава заем в последните четири седмици: срокът е до изборите.'; if (S.parties.me.trust < 35) return 'При доверие под 35 банката отказва.'; if (S.infl < 5) return 'Трябват 5 точки влияние за поръчител.'; return X.loanMax(S) < 10000 ? 'Приходите са твърде малки за заем.' : true; };
X.loanTerms = function (S, sum, weeks) { var rate = X.loanRate(S), fee = Math.round(sum * .03), left = sum, int = 0, p = Math.ceil(sum / weeks), i; for (i = 0; i < weeks; i++) { int += left * rate / 100; left -= Math.min(left, p); } return { rate: rate, fee: fee, principal: p, first: Math.round(p + sum * rate / 100), cost: Math.round(fee + int), get: sum - fee }; };
X.takeLoan = function (S, sum, weeks) { var ok = X.canLoan(S), r = D(S); if (ok !== true) return { error: ok }; sum = c(sum, 10000, X.loanMax(S)); weeks = c(weeks, 4, Math.min(12, weeksLeft(S))); var t = X.loanTerms(S, sum, weeks); S.money += sum - t.fee; G.fx.apply(S, { infl: -5 }); r.loans++; r.loan = { sum: sum, left: sum, weeks: weeks, p: t.principal, rate: t.rate }; G.Engine.log(S, 'landmark', 'Заем от банка: ' + G.eur(sum) + ' за ' + G.pl(weeks, 'седмица', 'седмици') + '.'); return { text: 'В касата влизат ' + G.eur(t.get) + '.' }; };
function due(l) { if (!l) return { p: 0, i: 0 }; return { p: Math.min(l.left, l.p), i: Math.round(l.left * l.rate / 100) }; }
X.repayAll = function (S) { var r = D(S), l = r.loan; if (!l) return { error: 'Няма заем.' }; if (l.left > S.money) return { error: 'Няма достатъчно пари.' }; S.money -= l.left; r.loan = null; return { text: 'Заемът е върнат предсрочно.' }; };

/* Дългът от миналия цикъл: до 60% от касата го гасят веднага, остатъкът става заем за новата кампания. S.m.debt = {owed, sub} пише nextCampaign. */
X.DEBT_MAX = 90000;
X.oldDebt = function (S) {
  var r = D(S), d = S.m.debt || { owed: 0, sub: Math.max(0, S.money) }; delete S.m.debt; if (S.money < 0) { d.owed -= S.money; S.money = 0; } if (d.owed < 1) return;
  var now = Math.round(Math.min(d.owed, S.money * .6)), rest = Math.round(d.owed - now), lost = Math.max(0, rest - X.DEBT_MAX); S.money -= now; rest -= lost;
  if (rest > 0) { var w = Math.max(1, S.weeks - 1); r.loans = 1; r.loan = { sum: rest, left: rest, weeks: w, p: Math.ceil(rest / w), rate: .5 }; }
  if (lost) G.fx.apply(S, { trust: -5 });
  G.Engine.log(S, 'landmark', 'Старият дълг от ' + G.eur(d.owed) + ' идва с теб.' + (now ? ' ' + G.eur(now) + ' отиват направо при кредиторите.' : '') + (rest > 0 ? ' ' + G.eur(rest) + ' стават заем до изборите.' : '') + (lost ? ' Останалото е отписано, а доверието пада.' : ''), 'down');
};

/* ================= Приходи и разходи ================= */
G.on('income', function (S, rows) { /* вика се и само за показване: не променя S */
  var r = S.m.res; if (!r || S.phase !== 'campaign') return; var w = X.wages(S), n = X.rent(S), done = r.ran && r.ran.w === S.week && r.ran.c === S.cycle, trip = 0, l = done ? r.ran.loan : due(r.loan);
  if (r.staff.length) { if (done) { trip = r.ran.trip; w = r.ran.wages; } else { var p = X.plan(S); trip = p.stopped ? 0 : p.trip; } }
  if (w) rows.push({ id: 'crew', name: 'Заплати на терен', v: -w }); if (trip) rows.push({ id: 'trips', name: 'Обиколки', v: -trip }); if (n) rows.push({ id: 'rent', name: 'Офиси и коли', v: -n });
  if (l.p + l.i) rows.push({ id: 'loan', name: 'Вноска по заема', v: -(l.p + l.i) });
});
/* Кой перото му е: за сравнение с целите */
X.CATS = [
  { id: 'field', name: 'Терен', icon: 'map-pinned', about: 'Екипи, обиколки, офиси, листовки, структури и митинги' }, { id: 'people', name: 'Щаб', icon: 'users', about: 'Заплати на ръководните длъжности и партийни дейности' },
  { id: 'tv', name: 'Телевизия', icon: 'tv' }, { id: 'radio', name: 'Радио', icon: 'radio' }, { id: 'boards', name: 'Билборди и плакати', icon: 'signpost' }, { id: 'print', name: 'Печат', icon: 'newspaper' },
  { id: 'web', name: 'Онлайн медии и подкасти', icon: 'podcast' }, { id: 'social', name: 'Социални мрежи', icon: 'share-2', about: 'Заедно с инфлуенсърите' }, { id: 'polls', name: 'Проучвания', icon: 'chart-line' }
];
function adSpent(S) { var m = S.m.media, o = m && m.chSpent, s = 0, k; for (k in o || {}) s += o[k]; return s; }
function catOf(id) { var a = G.Actions.get(id); if (/^poll|^track/.test(id)) return 'polls'; return !a ? 'other' : a.cat === 'field' ? 'field' : a.cat === 'party' ? 'people' : a.cat === 'buy' ? { posters: 'boards', transit: 'boards', mailers: 'print', paper: 'print', film: 'tv', concert: 'field', caravan: 'field', callc: 'field' }[id] || 'people' : 'other'; }
function sync(S, id) { var r = D(S), a = adSpent(S), d = S.spent - r.seen - (a - r.ads); if (Math.abs(d) >= 1) { var k = id ? catOf(id) : 'other'; r.real[k] = (r.real[k] || 0) + d; } r.seen = S.spent; r.ads = a; }
/* → [{id,name,icon,target:%,real:€,share:%,week:€}] */
X.budget = function (S) {
  var r = D(S), m = S.m.media && S.m.media.chSpent || {}, rows = G.Engine.income(S), wk = {}, tT = 0, all = 0; X.CATS.forEach(function (q) { tT += r.budget[q.id] || 0; }); rows.forEach(function (q) { var k = { crew: 'field', trips: 'field', rent: 'field', org: 'field', staff: 'people', track: 'polls' }[q.id]; if (k && q.v < 0) wk[k] = (wk[k] || 0) - q.v; });
  if (G.Media && G.Media.live) G.Media.live(S).forEach(function (a) { var k = a.ch === 'influ' ? 'social' : a.ch === 'pod' ? 'web' : a.ch; wk[k] = (wk[k] || 0) + a.budget; });
  var out = X.CATS.map(function (q) { var v = q.id === 'social' ? (m.social || 0) + (m.influ || 0) : (r.real[q.id] || 0) + (m[q.id] || 0) + (q.id === 'web' ? m.pod || 0 : 0); all += v; return { id: q.id, name: q.name, icon: q.icon, about: q.about, set: r.budget[q.id] || 0, target: tT ? 100 * (r.budget[q.id] || 0) / tT : 0, real: Math.round(v), week: Math.round(wk[q.id] || 0) }; });
  out.forEach(function (q) { q.share = all ? 100 * q.real / all : 0; }); out.total = Math.round(all); out.other = Math.round(r.real.other || 0); return out;
};
/* Прогноза за касата: { pts:[{w,m}], use:[{w,m}], out:седмица|null, outUse, end, endUse, usual } */
X.project = function (S) {
  var r = D(S), rows = G.Engine.income(S), left = weeksLeft(S), fix = 0, ads = 0, track = 0, trip = 0, live = G.Media && G.Media.live ? G.Media.live(S).map(function (a) { return { budget: a.budget, left: a.left }; }) : [];
  rows.forEach(function (q) { if (q.id === 'ads') ads -= q.v; else if (q.id === 'track') track -= q.v; else if (q.id === 'trips') trip -= q.v; else if (q.id !== 'loan') fix += q.v; }); if (r.staff.length) trip = X.plan(S).trip;
  var h = r.hist.slice(-4), usual = h.length ? Math.max(0, Math.round(G.sum(h.map(function (x) { return x.act; })) / h.length)) : 0, l = r.loan && G.clone(r.loan), a = S.money, b = S.money, o = { pts: [{ w: S.week, m: a }], use: [{ w: S.week, m: b }], out: null, outUse: null, usual: usual };
  for (var i = 0; i < left; i++) {
    var d = due(l), ad = 0; if (l) { l.left -= d.p; if (l.left <= 0) l = null; } var on = live.filter(function (x) { return x.left > 0; }), go = G.Media && G.Media.adsFit ? G.Media.adsFit(on, a) : on; go.forEach(function (x) { x.left--; ad += x.budget; }); if (!i) o.wait = on.length - go.length; /* спряна кампания не губи седмица и тръгва, щом има пари */
    var t = S.m.media && S.m.media.track > i ? track : 0, n = fix - ad - (trip > Math.max(0, a) ? 0 : trip) - t - d.p - d.i + (i ? 0 : r.back); a += n; b += n - usual; o.pts.push({ w: S.week + i + 1, m: a }); o.use.push({ w: S.week + i + 1, m: b });
    if (a < 0 && !o.out) o.out = S.week + i; if (b < 0 && !o.outUse) o.outUse = S.week + i;
  }
  o.end = a; o.endUse = b; return o;
};

/* ================= Седмицата ================= */
G.on('newGame', function (S) { S.m.res = base(); });
G.on('afterAction', function (S, d) { if (S.m.res) sync(S, d.id); });
G.on('weekEnd', function (S) { sync(S); }, -100); /* преди рекламите да отчетат седмицата си */
G.on('weekEnd', function (S) {
  G.Engine.mark(S, 'other'); var r = D(S), me = S.parties.me, P = X.plan(S), visited = {}, trip = 0, luck, rep = { w: S.week, hours: 0, travel: 0, useful: 0, trip: 0, pts: 0, lines: [], team: [] }, vm = Math.min(4, X.count(S, 'vmgr'));
  r.hist.push({ w: S.week, act: S.spent - (r.mark || 0), cash: S.money }); if (r.hist.length > 30) r.hist.shift();
  if (r.staff.length) r.last = snap(S);
  if (P.stopped) { G.Engine.log(S, 'bus', 'Няма пари за обиколките. Екипите остават в София на пълна заплата.', 'down'); rep.lines.push('Екипите не тръгнаха: в касата няма пари за път и нощувки.'); }
  var tru = G.Model.national(S);
  P.teams.forEach(function (o) {
    if (!o.n) return; if (o.stop || P.stopped) { rep.lines.push('Екип ' + o.t.id + ': ' + (o.stop || 'не тръгна.')); return; }
    trip += o.cost.total; rep.hours += o.hours; rep.travel += o.travel; rep.useful += o.useful; r.leaf = Math.max(0, r.leaf - o.leaf); luck = G.range(S, .85, 1.15);
    o.stops.forEach(function (s) {
      var g = {}, k, fx = { regions: [s.rid], groups: g }, up = false; for (k in s.groups) g[k] = r2(s.groups[k] * luck); visited[s.rid] = 1;
      if (s.gotv) { fx.gotv = {}; fx.gotv[s.rid] = r2(s.gotv * luck); }
      if (s.need) { r.prog[s.rid] = (r.prog[s.rid] || 0) + s.org; if (r.prog[s.rid] >= s.need) { r.prog[s.rid] = Math.round((r.prog[s.rid] - s.need) * .5); fx.org = {}; fx.org[s.rid] = 1; up = true; r.tot.org++; } }
      if (s.vol) r.vol[s.rid] = Math.min(X.volCap(s.rid), (r.vol[s.rid] || 0) + s.vol);
      var sm = X.sim(S, [s]); G.fx.apply(S, fx, { src: 'res' }); rep.pts += s.pts * luck; r.wear[s.rid] = r2(Math.min(3, (r.wear[s.rid] || 0) + .4 + o.useful / o.stops.length / 120));
      rep.lines.push(G.region(s.rid).name + ': ' + [s.pts > .001 ? '+' + (sm * luck).toFixed(2).replace('.', ',') + ' п.п. в страната' : '', s.vol ? '+' + G.pl(s.vol, 'доброволец', 'доброволци') : '', up ? 'нова структура, ниво ' + (s.lvl + 1) : s.org ? 'структура ' + Math.min(99, Math.round(100 * r.prog[s.rid] / s.need)) + '%' : '', s.gotv ? '+' + s.gotv.toFixed(1).replace('.', ',') + '% мобилизация' : ''].filter(Boolean).join(', ') + '.');
      if (up) G.Engine.log(S, 'network', 'Екипът на терен вдига структурата: ' + G.region(s.rid).name + ', ниво ' + (s.lvl + 1) + '.', 'up');
    });
  });
  var got = G.Model.national(S) - tru;
  /* доброволци: растат от ентусиазъм и структури, губят се от небрежност */
  G.REGIONS.forEach(function (g) { if (!g.seats) return; var v = r.vol[g.id] || 0, lv = me.org[g.id] || 0; if (!v && !lv) return; v += lv * Math.max(0, me.ent - 35) / 32; v -= v * (visited[g.id] ? .04 : .13) * (1 - .12 * vm) * (me.unity < 40 ? 1.5 : 1); r.vol[g.id] = r2(c(v, 0, X.volCap(g.id))); });
  for (var k in r.wear) { r.wear[k] = r2(r.wear[k] * .65); if (r.wear[k] < .03) delete r.wear[k]; } for (k in r.prog) if (!visited[k]) r.prog[k] = Math.round(r.prog[k] * .95);
  /* хората */
  var wages = X.wages(S), gone = [];
  r.staff.forEach(function (p) {
    var o = p.team && P.teams.filter(function (t) { return t.t.id === p.team; })[0], on = o && !o.stop && !P.stopped; p.wk++; p.hours = on ? o.t.hours : 0; p.rid = on ? o.t.route[0] : 23;
    if (on) { p.xp += 1; p.fat = c(p.fat + (o.t.hours - 39) * 2.1 + (o.nights ? 2 : 0), 0, 100); } else { p.xp += .2; p.fat = c(p.fat - 25, 0, 100); }
    if (p.fat > 78 && G.chance(S, (p.fat - 70) / 80)) gone.push(p);
  });
  gone.forEach(function (p) { drop(S, p); G.Engine.log(S, 'door-open', p.name + ' напуска терена от преумора (' + X.role(p.role).name.toLowerCase() + ').', 'down'); });
  /* каса */
  var d = due(r.loan); r.ran = { w: S.week, c: S.cycle, trip: trip, wages: wages, loan: d }; if (r.loan) { S.spent -= d.p; r.seen -= d.p; r.loan.left -= d.p; if (r.loan.left <= 0) { r.loan = null; G.Engine.log(S, 'landmark', 'Заемът е изплатен.', 'up'); } }
  rep.trip = trip; rep.wages = wages; rep.idle = r.staff.filter(function (p) { return !p.hours; }).length; r.tot.hours += rep.hours; r.tot.travel += rep.travel; r.tot.pts = r2(r.tot.pts + rep.pts); r.rep = r.staff.length || rep.lines.length ? rep : null;
  if (rep.useful) G.Engine.log(S, 'bus', 'Обиколки: ' + G.num(rep.useful) + ' полезни часа, ' + G.eur(trip) + ' за път. Около ' + G.sign(got, 2) + ' п.п.', '');
  G.Engine.mark(S, 'field');
}, 20);
/* последен слушател: сметката по пера и резервът, когато всички разходи са ясни */
G.on('weekEnd', function (S) {
  var r = D(S), rows = G.Engine.income(S), net = 0, odd = S.spent - r.seen; if (odd > 0) r.real.other = (r.real.other || 0) + odd;
  rows.forEach(function (q) { net += q.v; if (q.v >= 0 || q.id === 'ads') return; var k = { crew: 'field', trips: 'field', rent: 'field', org: 'field', staff: 'people', track: 'polls' }[q.id] || 'other', v = -q.v; if (q.id === 'loan') v = r.ran.loan.i; r.real[k] = (r.real[k] || 0) + v; });
  if (S.money + net < 0 && r.back > 0) { r.reserve += r.back; r.back = 0; } /* и парите на път пазят от минус */
  if (S.money + net < 0 && r.reserve > 0) { var n = Math.min(r.reserve, -(S.money + net)); r.reserve -= n; S.money += n; G.Engine.log(S, 'piggy-bank', 'Резервът покрива дупка от ' + G.eur(n) + '.', ''); }
}, 1000);
G.on('weekStart', function (S) {
  var r = D(S);
  if (r.cycle !== S.cycle) { /* нова кампания: остават трима най-опитни, половината доброволци и структурите */
    var b = base(); b.cycle = S.cycle; b.id = r.id; b.staff = r.staff.slice().sort(function (x, y) { return y.xp - x.xp; }).slice(0, 3); b.staff.forEach(function (p) { p.fat = 0; p.team = 0; }); for (var k in r.vol) b.vol[k] = Math.round(r.vol[k] * .5); b.budget = r.budget; S.money += r.reserve + r.back; if (r.loan) S.money -= r.loan.left; S.m.res = r = b; X.oldDebt(S);
  }
  r.seen = S.spent; r.ads = adSpent(S); r.mark = S.spent;
  if (r.back) { S.money += r.back; r.back = 0; }
  r.pre = r.pre.filter(function (p) { return --p.left > 0 || S.week === 1; }); r.off.forEach(function (o) { if (o.min > 0) o.min--; });
  while (r.plan.teams.length > 1 && !X.crew(S, r.plan.teams.length).length) X.dropTeam(S);
  if (S.week === S.weeks - R.OFFICIAL_WEEKS + 1 && r.leaf > 0) { var h = Math.round(r.leaf / 2); r.leaf -= h; G.Engine.log(S, 'recycle', 'Партиите вече имат номера в бюлетината. ' + G.num(h) + ' листовки без номер вече не вършат работа.', 'down'); }
  if (r.plan.auto && r.staff.length) { if (official(S) && X.canTemplate(S, 'gotv') === true && r.plan.tpl !== 'gotv') G.Engine.log(S, 'vote', 'Планът на екипите вече е „До урните“: последните седмици хората търсят сигурните гласове.'); X.template(S, official(S) && X.canTemplate(S, 'gotv') === true ? 'gotv' : r.plan.tpl === 'gotv' || !r.plan.tpl ? 'cities' : r.plan.tpl, true); }
}, -5);
/* площадът е подготвен, ако в района работи екип с организатор */
G.addMods(function (S, pid, key, ctx) { if (pid !== 'me' || key !== 'act.rally' || !ctx.region || !S.m.res) return; var r = S.m.res; if (r.plan.teams.some(function (t) { return t.route.indexOf(ctx.region) >= 0 && r.staff.some(function (p) { return p.team === t.id && p.role === 'event'; }); })) return 1.15; });

/* ================= Бот ================= */
X.botOff = false;
G.bot = (G.bot || []).concat(function (S, skill) {
  if (X.botOff || S.phase !== 'campaign') return; var r = D(S), n = r.staff.length, left = weeksLeft(S), i;
  if (!G.chance(S, skill)) { if (skill > 0) return; /* случайна игра */
    if (G.chance(S, .25) && n < 8) X.hire(S, G.pick(S, X.ROLES).id); if (n && G.chance(S, .3)) X.template(S, G.pick(S, X.TEMPLATES).id); if (n && S.money < 5000 && G.chance(S, .4)) X.fire(S, G.pick(S, r.staff).id); return; }
  var pr = X.project(S), short = pr.out && pr.out <= S.week + 1;
  if (S.money < 4000 && short && X.canLoan(S) === true && S.week < S.weeks - G.Engine.till(S, 7)) X.takeLoan(S, Math.min(40000, X.loanMax(S)), Math.min(12, left)); /* мостът през празна каса */
  var want = left < 3 || short || S.week < 2 ? n : S.money > 20000 ? Math.max(n, Math.min(9, 4 + Math.floor(S.week / 3))) : S.money > 12000 ? Math.max(n, 4) : n, line = ['coord', 'agit', 'agit', 'vmgr', 'coord', 'agit', 'event', 'agit', 'coord', 'agit'];
  for (i = n; i < want; i++) if (X.hire(S, line[i % line.length]).error) break; n = r.staff.length; if (!n) return;
  if (S.money < 6000 && short && n > 2) { X.fire(S, r.staff[n - 1].id); n--; }
  if (r.leaf < 3000 && S.money > 12000) X.buyLeaf(S, left > 8 && !official(S) ? 2 : 1); while (X.carsAll(S) < Math.ceil(n / 4) && S.money > 12000) if (X.buyCar(S, left >= 6 ? 'end' : 'w4').error) break;
  if (official(S)) X.template(S, 'gotv'); if (!official(S) || X.canTemplate(S, 'gotv') !== true) X.template(S, S.week % 3 ? 'cities' : 'small');
});
})();
