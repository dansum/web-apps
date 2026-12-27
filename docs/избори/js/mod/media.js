/* Медии: проучвания, реклама, безплатна медия, линия на посланието, програма, обещания и сметка. Публично: G.Media */
(function () {
'use strict';
var R = G.RULES, M = G.Media = {}, clamp = G.clamp;
function r1(n) { return Math.round(n * 10) / 10; }
function r2(n) { return Math.round(n * 100) / 100; }
function gx(id) { return G.byId(G.GROUPS, id); }
function ix(id) { return G.byId(G.ISSUES, id); }

/* Тегло на групата сред реално гласуващите (публична статистика, сбор 1) и дял на района */
M.W = {}; M.RW = {};
(function () { var t = 0, v = 0; G.GROUPS.forEach(function (g) { M.W[g.id] = 0; G.REGIONS.forEach(function (r) { M.W[g.id] += r.voters * r.mix[g.id] * r.tk * g.turn; }); t += M.W[g.id]; });
  G.GROUPS.forEach(function (g) { M.W[g.id] /= t; }); G.REGIONS.forEach(function (r) { v += r.voters; }); G.REGIONS.forEach(function (r) { M.RW[r.id] = r.voters / v; }); })();
M.avg = function (groups) { var s = 0; for (var g in groups) s += groups[g] * (M.W[g] || 0); return s; };

/* ================= Състояние ================= */
M.data = function (S) {
  return G.m(S, 'media', { t: 1, cycle: S.cycle, lean: {}, pending: [], nextFree: 1, reg: {}, grp: {}, know: {}, track: 0, ads: [], adId: 1, wear: {}, line: null, sig: { on: 0, off: 0 },
    habit: {}, lastPress: -9, turns: [], pledges: [], covers: [], aff: {}, capPaid: 0, capWarn: 0, lastHole: -9, lastFree: '', asked: [] });
};
G.on('newGame', function (S) {
  var m = M.data(S);
  M.HOUSES.forEach(function (h) { m.lean[h.id] = {}; S.order.forEach(function (p) { m.lean[h.id][p] = r2((h.lean[p] || 0) + G.gauss(S) * .35); }); });
  /* началните представи на щаба за групите: груби и на места грешни */
  G.GROUPS.forEach(function (g) { m.know[g.id] = { q: 0, i: {} }; G.ISSUE_IDS.forEach(function (i, k) { var d = G.IDEALS[g.id][k]; m.know[g.id].i[i] = [half(d[0] + G.gauss(S) * .65), Math.round(clamp(d[1] * (1 + G.gauss(S) * .3), .3, 2.4) * 10) / 10]; }); });
  S.parties.me.aff = G.clone(S.parties.me.aff);
}, -20);
function half(n) { return clamp(Math.round(n * 2) / 2, -2, 2); }
function newCycle(S, m) {
  m.holeT = 0; m.fam = r2(M.fam(S) * .4); m.cycle = S.cycle; S.polls = []; m.ads = []; m.chSpent = {}; m.pending = []; m.track = 0; m.wear = {}; m.line = null; m.sig = { on: 0, off: 0 }; m.nextFree = m.t; m.capPaid = 0; m.capWarn = 0; m.lastHole = m.t; m.lastPress = m.t - 9;
  m.pastPledges = m.pledges; m.pledges = []; m.covers = []; m.turns = []; sync(S);
}

/* ================= Проучвания ================= */
M.HOUSES = [
  { id: 'mera', name: 'Везна', n: 1000, cost: 8500, wait: 1, lean: { me: -.2 }, about: 'Лице в лице по домовете. Бавно, но не надценява никоя партия. Първото ѝ проучване за годината е голямо: по 80 души във всеки район.' },
  { id: 'puls', name: 'Пулс 7', n: 800, cost: 3800, wait: 0, lean: { prog: 1.6, eco: 1, me: .9, nova: .6, hora: -1.9, reg: -1.4, red: -.6 }, about: 'Онлайн панел. Бързо и евтино, но възрастните хора почти не участват.' },
  { id: 'kompas', name: 'Компас груп', n: 1000, cost: 5500, wait: 0, lean: { red: 1.4, hora: 1.3, reg: .7, me: -1.1, prog: -.9, eco: -.7, nova: -.5 }, about: 'Домашни телефони. Надценява старите партии с верни избиратели.' },
  { id: 'agora', name: 'Агора данни', n: 2400, cost: 17000, wait: 1, lean: {}, about: 'Голяма смесена извадка. Най-точно и най-скъпо.' }
];
M.house = function (id) { return G.byId(M.HOUSES, id) || { id: 'own', name: 'Собствено следене', n: 700, lean: {}, about: 'Дневни обаждания, поръчани от щаба.' }; };
M.moe = function (n) { return r1(98 / Math.sqrt(n)); };
/* истински дялове → извадка с грешка */
function sample(S, truth, n, lean) {
  var k = G.Engine.diff(S).noise * G.mod(S, 'me', 'poll.error'), o = {}, t = 0;
  S.order.forEach(function (p) { var q = clamp(truth[p], .1, 99); o[p] = Math.max(.1, q + k * (G.gauss(S) * Math.sqrt(q * (100 - q) / n) * 1.15 + (lean ? (lean[p] || 0) * Math.min(1, q / 5 + .2) : 0))); t += o[p]; });
  S.order.forEach(function (p) { o[p] = r1(o[p] * 100 / t); }); return o;
}
/* kind: nat | all (с райони) | grp ; opt.regs = списък райони */
function field(S, hid, o) {
  var m = M.data(S), h = M.house(hid), c = G.Model.compute(S), n = Math.round((o.n || h.n) * G.mod(S, 'me', 'act.poll')), lean = m.lean[hid];
  var p = { w: S.week, c: S.cycle, t: m.t, house: hid, name: h.name, n: n, moe: M.moe(n), own: !!o.own, kind: o.kind || 'nat' };
  if (p.kind !== 'regs') p.s = sample(S, c.share, n, lean);
  if (o.kind === 'grp') { p.grp = {}; p.gn = o.gn || 320; G.GROUPS.forEach(function (g) { p.grp[g.id] = sample(S, c.grp[g.id], p.gn, lean); }); }
  if (o.kind === 'all' || o.kind === 'regs') { p.reg = {}; p.rn = o.rn || 400; (o.regs || G.REGIONS.map(function (r) { return r.id; })).forEach(function (r) { p.reg[r] = sample(S, c.reg[r].share, p.rn, lean); }); }
  return p;
}
function publish(S, p) {
  var m = M.data(S), k;
  for (k in p.reg || {}) m.reg[k] = { w: p.w, c: p.c, t: p.t, n: p.rn, moe: M.moe(p.rn), name: p.name, s: p.reg[k] };
  for (k in p.grp || {}) m.grp[k] = { w: p.w, c: p.c, t: p.t, n: p.gn, moe: M.moe(p.gn), name: p.name, s: p.grp[k] };
  if (p.s) { delete p.reg; delete p.grp; S.polls.unshift(p); S.polls.sort(function (a, b) { return b.t - a.t; }); if (S.polls.length > 60) S.polls.length = 60; }
  /* най-новото проучване носи всички известни районни и групови данни; regW/grpW казват от коя седмица са */
  S.polls.forEach(function (q, i) { if (i) { delete q.reg; delete q.regW; delete q.grp; delete q.grpW; } });
  var top = S.polls[0]; if (!top) return;
  if (Object.keys(m.reg).length) { top.reg = {}; top.regW = {}; top.rn = {}; for (k in m.reg) { top.rn[k] = m.reg[k].n || 400; top.reg[k] = m.reg[k].s; top.regW[k] = m.reg[k].w; } }
  if (Object.keys(m.grp).length) { top.grp = {}; top.grpW = {}; for (k in m.grp) { top.grp[k] = m.grp[k].s; top.grpW[k] = m.grp[k].w; } }
}
function say(S, p) {
  if (p.kind === 'regs') { var ks = Object.keys(p.reg); return 'Районно проучване: ' + (ks.length > 2 ? G.pl(ks.length, 'район', 'района') : ks.map(function (r) { return G.region(+r).name + ' ' + G.pct(p.reg[r].me); }).join(', ')) + '.'; }
  return '„' + p.name + '“: ' + G.pct(p.s.me) + ' за партията (±' + String(r1(ownMoe(p, 'me'))).replace('.', ',') + ' п.п.).';
}
function ownMoe(p, pid) { var q = clamp(p.s[pid], .5, 99); return 196 * Math.sqrt(q * (100 - q) / 1e4 / p.n) * 1.15; }
M.age = function (S, d) { return Math.max(0, M.data(S).t - d.t); };
M.ageText = function (S, d) { var a = M.age(S, d); return a === 0 ? 'от тази седмица' : a === 1 ? 'от миналата седмица' : 'отпреди ' + G.pl(a, 'седмица', 'седмици'); };
function order(S, hid, o) {
  var m = M.data(S), h = M.house(hid), p = field(S, hid, o), w = o.wait === undefined ? h.wait : o.wait;
  if (w && S.week + w <= S.weeks) { m.pending.push({ due: m.t + w, p: p }); return { text: 'Поръчано проучване: „' + h.name + '“. Резултатът идва след ' + G.pl(w, 'седмица', 'седмици') + '.', fx: { xp: 1 } }; }
  var txt = say(S, p); publish(S, p); return { text: txt, fx: { xp: 1 } };
}
var A = G.Actions.define;
A({ id: 'poll', name: 'Национално проучване', cat: 'media', icon: 'chart-line', target: 'none', perWeek: 2, desc: 'Поръчваш на агенция. Всяка има своя цена, скорост и отклонение; избираш я в „Медии и данни“. По подразбиране: „Везна“.',
  cost: function (S, t) { return { money: (G.byId(M.HOUSES, t) || M.HOUSES[0]).cost }; },
  run: function (S, t) { return order(S, (G.byId(M.HOUSES, t) || M.HOUSES[0]).id, { own: true }); } });
M.regCost = function (n) { return Math.round(2400 * Math.pow(n, .82)); };
/* t: номер на район, масив от номера или 'all' */
A({ id: 'poll_reg', name: 'Районно проучване', cat: 'media', icon: 'map-pinned', target: 'region', perWeek: 3, desc: '400 души в район. Показва къде си близо до още едно място. Няколко района наведнъж излизат по-евтино на брой.',
  cost: function (S, t) { return { money: M.regCost(t === 'all' ? 32 : Array.isArray(t) ? Math.max(1, t.length) : 1) }; },
  preview: function (S, t) { var d = M.data(S).reg[t]; return d ? 'Последни данни: ' + M.ageText(S, d) : 'Още няма данни за района'; },
  can: function (S, t) { return Array.isArray(t) && !t.length ? 'Избери поне един район.' : true; },
  run: function (S, t) { var p = field(S, 'mera', { kind: t === 'all' ? 'all' : 'regs', n: 3200, regs: t === 'all' ? null : Array.isArray(t) ? t : [t], own: true }), txt = say(S, p); publish(S, p); return { text: txt, fx: { xp: 1 } }; } });
A({ id: 'poll_grp', name: 'Проучване по групи', cat: 'media', icon: 'users-round', target: 'none', perWeek: 1, desc: 'По 320 души във всяка от осемте групи. Показва кой те подкрепя и кой те подминава.',
  cost: { money: 9500 }, run: function (S) { var p = field(S, 'mera', { kind: 'grp', n: 2200, own: true }), txt = say(S, p); publish(S, p); return { text: 'Проучване по групи. ' + txt, fx: { xp: 1 } }; } });
A({ id: 'focus', name: 'Фокус група', cat: 'media', icon: 'scan-eye', target: 'group', perWeek: 2, desc: 'Десет души, един модератор и много кафе. Разкрива какво иска групата по всяка тема и колко ѝ е важно. Прави прогнозите за програмата и рекламата по-точни.',
  cost: { money: 3200, energy: 2 },
  preview: function (S, t) { var q = M.data(S).know[t].q; return q ? 'Вече има данни. Второ изследване ги уточнява.' : 'Досега: само груба оценка'; },
  can: function (S, t) { return t && M.data(S).know[t].q >= 2 ? 'Знаеш достатъчно за тази група.' : true; },
  run: function (S, t) { var k = M.data(S).know[t], e = (k.q ? .12 : .3) * Math.max(.4, G.mod(S, 'me', 'poll.error')); k.q++;
    G.ISSUE_IDS.forEach(function (i, n) { var d = G.IDEALS[t][n]; k.i[i] = [half(d[0] + G.gauss(S) * e), r1(clamp(d[1] * (1 + G.gauss(S) * e * .5), .2, 2.5))]; });
    var top = G.ISSUE_IDS.slice().sort(function (a, b) { return k.i[b][1] - k.i[a][1]; })[0];
    return { text: 'Фокус група „' + gx(t).name + '“: най-важна е темата „' + ix(top).name + '“ (' + lean(top, k.i[top][0]) + ').', fx: { xp: 3 } }; } });
function lean(i, v) { return Math.abs(v) < .5 ? 'искат баланс' : v > 0 ? ix(i).hi : ix(i).lo; }
M.TRACK = { weeks: 4, cost: 5200 };
A({ id: 'track', name: 'Следене на тенденции', cat: 'media', icon: 'activity', target: 'none', desc: 'Собствено проучване всяка седмица за 4 седмици, 700 души. Сега плащаш подготовката, а после по 5200 € в края на всяка седмица.',
  cost: { money: 2500 }, can: function (S) { return M.data(S).track > 1 ? 'Следенето вече върви.' : true; }, run: function (S) { M.data(S).track = M.TRACK.weeks; return { text: 'Щабът започва да следи тенденциите всяка седмица.', fx: { xp: 1 } }; } });

/* Среден резултат от проучванията (това, което играчът може да знае). adj: махни измерения наклон на агенциите */
M.trend = function (S, t, adj) {
  var m = M.data(S), out = {}, now = t === undefined ? m.t : t, L = adj ? M.houseLean(S) : null;
  S.order.forEach(function (pid) {
    var W = 0, v = 0, n = 0, hs = {};
    S.polls.forEach(function (p) { var a = now - p.t; if (a < 0 || a > 14 || p.t > now) return; var w = p.n * Math.exp(-a / 2.5), d = L && L[p.house] ? L[p.house].d[pid] : 0; W += w; v += w * (p.s[pid] - d); n += w; hs[p.house] = 1; });
    if (!W) return; v /= W; v = Math.max(.1, v);
    var q = clamp(v, .8, 99), sys = Math.min(1.1, .25 + q * .06) / Math.sqrt(Object.keys(hs).length), sd = Math.sqrt(q * (100 - q) / n * 1.3 + sys * sys) * G.Engine.diff(S).noise;
    out[pid] = { v: v, sd: sd, lo: Math.max(0, v - 1.96 * sd), hi: v + 1.96 * sd };
  });
  return Object.keys(out).length ? out : null;
};
/* Измерен наклон: средно отклонение на агенцията от останалите около същата седмица */
M.houseLean = function (S) {
  var o = {};
  S.polls.forEach(function (p) {
    var ref = {}, W = 0; S.polls.forEach(function (q) { if (q.house === p.house) return; var a = Math.abs(q.t - p.t); if (a > 4) return; var w = q.n * Math.exp(-a / 1.5); W += w; S.order.forEach(function (k) { ref[k] = (ref[k] || 0) + w * q.s[k]; }); });
    var h = o[p.house] = o[p.house] || { n: 0, k: 0, name: p.name, d: {} }; h.n++; if (!W) return; h.k++;
    S.order.forEach(function (k) { h.d[k] = (h.d[k] || 0) + p.s[k] - ref[k] / W; });
  });
  for (var h in o) S.order.forEach(function (k) { o[h].d[k] = o[h].k ? o[h].d[k] / (o[h].k + 1) : 0; });
  return o;
};
/* Вероятност дялът да е над x според проучванията */
M.chance = function (e, x) { var z = (e.v - x) / e.sd, t = 1 / (1 + .2316419 * Math.abs(z)), d = .3989423 * Math.exp(-z * z / 2), p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
/* „Ами ако“: дялове → мандати (национално) и възможни мнозинства */
M.whatIf = function (shares) {
  var v = {}, k; for (k in shares) if (k !== 'oth' && shares[k] >= R.THRESHOLD) v[k] = shares[k];
  var seats = G.Model.hare(v, R.SEATS), ids = Object.keys(v).sort(function (a, b) { return seats[b] - seats[a]; }), wins = [];
  for (var mask = 1; mask < (1 << ids.length); mask++) { var s = 0, min = 999, set = []; ids.forEach(function (p, i) { if (mask >> i & 1) { s += seats[p]; min = Math.min(min, seats[p]); set.push(p); } }); if (s >= R.MAJORITY && s - min < R.MAJORITY && set.length <= 4) wins.push({ set: set, seats: s }); }
  wins.sort(function (a, b) { return a.set.length - b.set.length || b.seats - a.seats; }); return { seats: seats, passed: ids, wins: wins };
};

/* ================= Отклик на темата ================= */
M.ideal = function (S, g, i, known) { return known ? M.data(S).know[g].i[i] : G.IDEALS[g][G.ISSUE_IDS.indexOf(i)]; };
/* колко се харесва позицията на партията по темата: около -1,3..1,3 */
M.reson = function (S, g, i, known) { var d = M.ideal(S, g, i, known), st = S.parties.me.issues[i]; return Math.sqrt(d[1]) * (1 - Math.abs(d[0] - st) / 1.6) * (.6 + .2 * Math.abs(st)); };
/* темата на деня: за каквото говорят всички, изявата стига по-далеч */
M.hot = function (S, i) { var m = G.sum(G.ISSUE_IDS.map(function (x) { return S.salience[x]; })) / G.ISSUE_IDS.length; return clamp(.5 + .5 * S.salience[i] / (m || 1), .7, 1.6); };
function reach(S, i, k, map, known) { var o = {}; k *= M.hot(S, i); G.GROUPS.forEach(function (g) { var a = map ? map[g.id] || 0 : 1, v = r2(k * a * M.reson(S, g.id, i, known)); if (v) o[g.id] = v; }); return o; }

/* ================= Реклами ================= */
/* reach: охват по групи; ref: бюджет на седмица за добро присъствие в цялата страна; spill: колко хора извън целта я виждат */
M.CHANNELS = [
  { id: 'tv', name: 'Телевизия', icon: 'tv', amp: 1.55, ref: 26000, min: 8000, prod: 6000, spill: .75, geo: false, reach: { youth: .25, seniors: 1.15, families: .85, business: .55, public: .8, regions: 1, lost: .8, diaspora: .1 }, about: 'Най-широк охват сред възрастните. Скъпа е и я гледат всички, дори несъгласните.' },
  { id: 'radio', name: 'Радио', icon: 'radio', amp: .85, ref: 9000, min: 1500, prod: 1000, spill: .6, geo: true, reach: { youth: .3, seniors: .6, families: .9, business: .9, public: .6, regions: .85, lost: .5, diaspora: 0 }, about: 'Хората в колите и магазините. Евтино за районни кампании.' },
  { id: 'boards', name: 'Билборди', icon: 'signpost', amp: .75, ref: 12000, min: 2000, prod: 2500, spill: .9, geo: true, reach: { youth: .7, seniors: .5, families: .9, business: .8, public: .7, regions: .5, lost: .7, diaspora: 0 }, about: 'Помнят се лесно, казват малко. Почти не се насочват към група.' },
  { id: 'social', name: 'Клипове за социалните мрежи', icon: 'share-2', amp: 1.15, ref: 12000, min: 1000, prod: 800, spill: .15, geo: false, reach: { youth: 1.15, seniors: .25, families: .85, business: .75, public: .65, regions: .5, lost: .8, diaspora: 1.2 }, about: 'Екип, който снима и публикува от профилите на партията. Плащаш за производство, а не за показване: от октомври 2025 г. Facebook и Instagram не приемат платена политическа реклама в ЕС, Google също. Омръзва бързо.', tire: 1.6 },
  { id: 'print', name: 'Печат', icon: 'newspaper', amp: .6, ref: 6000, min: 1000, prod: 600, spill: .5, geo: true, reach: { youth: .05, seniors: 1, families: .3, business: .7, public: .9, regions: .8, lost: .2, diaspora: .1 }, about: 'Малко, но верни читатели, които гласуват. Омръзва бавно.', tire: .6 },
  { id: 'influ', name: 'Инфлуенсъри', icon: 'sparkles', amp: 1.2, ref: 11000, min: 3000, prod: 500, spill: .25, geo: false, reach: { youth: 1.35, seniors: .05, families: .55, business: .3, public: .2, regions: .3, lost: 1, diaspora: .9 }, about: 'Силни сред младите. Но ако някой от тях сгафи, ще обвинят и теб.', risk: 1.5 },
  { id: 'web', name: 'Новинарски сайтове', icon: 'panels-top-left', amp: 1.05, ref: 14000, min: 2000, prod: 900, spill: .45, geo: false, reach: { youth: .7, seniors: .35, families: .9, business: 1.1, public: 1, regions: .5, lost: .7, diaspora: 1.1 }, about: 'Банери и платени статии, отбелязани като политическа реклама. Стигат до хората, които четат новини от телефона.' },
  { id: 'pod', name: 'Подкасти', icon: 'podcast', amp: .95, ref: 8000, min: 1500, prod: 700, spill: .2, geo: false, reach: { youth: 1, seniors: .1, families: .7, business: 1.2, public: .9, regions: .25, lost: .6, diaspora: 1 }, about: 'Водещият чете рекламата ти със свои думи. Малко слушатели, но слушат внимателно.', tire: .8 }
];
M.TONES = [
  { id: 'pos', name: 'Позитивен', icon: 'sun', about: 'Казваш какво ще направиш. Не вреди на никого, но и не вдига шум.' },
  { id: 'con', name: 'Контраст', icon: 'swords', about: 'Ти срещу избран съперник. По-силно, но разваля отношенията и носи риск. При доверие под 45 се обръща срещу теб.' },
  { id: 'fear', name: 'Страх', icon: 'siren', about: 'Работи сред тревожните групи, отблъсква младите и образованите и всяка седмица отнема доверие.' }
];
var FEAR = { seniors: 1.5, regions: 1.45, lost: 1.5, families: 1.1, youth: -.4, business: .35, public: .2, diaspora: .3 };
/* Последните 4 седмици: неуговореното време е по-скъпо и ограничено. Договореното преди това върви на нормална цена.
   FAM: познатост 0–1, трупа се от седмиците с реклама. PRESS: бюджет, при който хората започват да се отегчават. */
var LATE = { price: 2, amp: 1, room: .5 }, FAM = { lo: 1.1, hi: 1.9, up: .09, ref: 16000, keep: .95 }, PRESS = 64000;
M.LATE = LATE;
M.fam = function (S) { var m = M.data(S); if (typeof m.fam !== 'number') { var t = 0, k; for (k in m.chSpent || {}) t += m.chSpent[k]; m.fam = r2(1 - Math.exp(-t / 90000)); } return m.fam; };
/* Каква част от бюджета е договорена на нормална цена. Кампания без поле res (стар запис) се смята за договорена. */
M.booked = function (S, c) { return c.res !== undefined ? Math.min(c.res, c.budget) : c.id || !M.late(S) ? c.budget : 0; };
/* Свободно рекламно време в канала за нови поръчки през последните 4 седмици, € на седмица; Infinity преди това */
M.room = function (S, ch) { if (!M.late(S)) return Infinity; var u = 0; M.live(S).forEach(function (a) { if (a.ch === ch) u += a.budget - M.booked(S, a); }); return Math.max(0, Math.round((M.channel(ch).ref * LATE.room * LATE.price * M.adPrice(S) - u) / 100) * 100); };
function roomText(S, ch) { var v = M.room(S, ch), h = M.channel(ch); return v >= h.min ? h.name + ': останало е рекламно време за ' + G.eur(v) + ' на седмица. Останалото е запазено по-рано.' : h.name + ': рекламното време до изборите е продадено. То се запазва преди последните четири седмици.'; }
M.late = function (S, w) { return (w || S.week) > S.weeks - R.OFFICIAL_WEEKS; };
M.adPrice = function (S) { return G.mod(S, 'me', 'cost.media') * G.mod(S, 'me', 'cost.ads'); };
M.channel = function (id) { return G.byId(M.CHANNELS, id); };
M.live = function (S) { return M.data(S).ads.filter(function (a) { return !a.stop; }); };
/* Ефект за една седмица. o: {known, week, wear, extra} ; extra = кампанията още не е в списъка */
M.adWeek = function (S, c, o) {
  o = o || {}; var m = M.data(S), ch = M.channel(c.ch), live = M.live(S), others = live.filter(function (a) { return a.id !== c.id; }), late = M.late(S, o.week);
  function worth(a) { var b = M.booked(S, a); return b + (a.budget - b) / (late ? LATE.price : 1); } /* бюджет по нормални цени */
  var same = 0, press = 0, own = worth(c), price = M.adPrice(S); others.forEach(function (a) { var v = worth(a); if (a.ch === c.ch) same += v; press += v; }); press = (press + own) / price;
  var geo = ch.geo && c.regions && c.regions.length ? G.sum(c.regions.map(function (r) { return M.RW[r]; })) : 1;
  var ref = ch.ref * Math.max(.035, Math.pow(geo, .85)) * price, B = same + own, fam = o.fam === undefined ? M.fam(S) : o.fam, crowd = 1 / (1 + Math.pow(press / PRESS, 2));
  var f = ch.amp * (1 - Math.exp(-B / ref)) * own / B * (late ? LATE.amp : 1) * (FAM.lo + FAM.hi * fam) * crowd;
  var key = c.ch + '|' + c.issue, wear = o.wear === undefined ? m.wear[key] || 0 : o.wear, tired = Math.exp(-.11 * (ch.tire || 1) * wear);
  var chs = {}, iss = {}; chs[c.ch] = 1; iss[c.issue] = 1; others.forEach(function (a) { if (a.issue === c.issue) chs[a.ch] = 1; iss[a.issue] = 1; });
  var syn = 1 + .12 * Math.min(3, Object.keys(chs).length - 1), thin = Object.keys(iss).length > 2 ? .85 : 1, line = m.line ? m.line.issue === c.issue ? 1 + .25 * m.line.disc / 100 : .92 : 1;
  f *= tired * syn * thin * line * G.mod(S, 'me', 'act.ads', { channel: c.ch, issue: c.issue });
  var groups = {}, me = S.parties.me, all = !c.groups || !c.groups.length;
  G.GROUPS.forEach(function (g) {
    var aim = all ? .8 : c.groups.indexOf(g.id) >= 0 ? 1.7 : ch.spill * .7, r = M.reson(S, g.id, c.issue, o.known), t = 1;
    if (c.tone === 'con') t = me.trust < 45 ? .55 : 1.2;
    if (c.tone === 'fear') { t = Math.abs(FEAR[g.id]); if (FEAR[g.id] < 0) r = -Math.abs(r); }
    var v = r2(f * ch.reach[g.id] * aim * r * (r < 0 ? 1.15 : 1) * t); if (v) groups[g.id] = v;
  });
  var fx = { groups: groups, sal: {} }; fx.sal[c.issue] = r2(Math.min(.16, .1 * f)); if (ch.geo && geo < 1) fx.regions = c.regions.slice();
  if (ch.risk) fx.risk = ch.risk;
  if (c.tone === 'con' && S.parties[c.rival]) { var hit = {}, rel = {}, rv = {}; for (var k in groups) if (groups[k] > 0) hit[k] = r2(-groups[k] * .45); rel[c.rival] = -3; rv[c.rival] = { groups: hit }; fx.rivals = rv; fx.rel = rel; fx.risk = (fx.risk || 0) + 2; if (me.trust < 45) fx.trust = -.8; }
  if (c.tone === 'fear') { fx.trust = -1.2; fx.risk = (fx.risk || 0) + 2.5; fx.sal.order = r2((fx.sal.order || 0) + .06); }
  return { fx: fx, tired: tired, syn: syn, line: line, thin: thin, geo: geo, late: late, fam: fam, crowd: crowd, booked: M.booked(S, c) };
};
/* Прогноза за целия срок по това, което щабът знае. Връща и грешка на прогнозата */
M.adForecast = function (S, c) {
  var m = M.data(S), wear = m.wear[c.ch + '|' + c.issue] || 0, tot = {}, k, q = 0, qn = 0, w = Math.min(c.weeks, S.weeks - S.week + 1), first = null, gain = G.Engine.diff(S).gain, fam = M.fam(S), wk = c.budget + G.sum(M.live(S).map(function (a) { return a.budget; }));
  for (var i = 0; i < w; i++) { var r = M.adWeek(S, c, { known: true, week: S.week + i, wear: wear + i, fam: fam }); fam = famNext(S, fam, wk); if (!first) first = r; for (k in r.fx.groups) { var v = r.fx.groups[k]; tot[k] = (tot[k] || 0) + v * (v > 0 ? gain * G.mod(S, 'me', 'group.' + k) : 1); } }
  (c.groups && c.groups.length ? c.groups : G.GROUPS.map(function (g) { return g.id; })).forEach(function (g) { q += Math.min(1, m.know[g].q); qn++; });
  var pts = M.avg(tot) * first.geo, cost = w * c.budget + prodCost(S, c), e = M.trend(S), p = (e ? e.me.v : 4) / 100;
  return { groups: tot, weeks: w, first: first, points: pts, pp: pts * p * (1 - p) * 10, cost: cost, cpp: pts > .01 ? cost / pts : Infinity, err: .45 - .28 * q / qn };
};
function famNext(S, f, spent) { return r2(f * FAM.keep + (1 - f * FAM.keep) * FAM.up * Math.min(1, spent / FAM.ref / M.adPrice(S))); }
function prodCost(S, c) { return Math.round(M.channel(c.ch).prod * M.adPrice(S)); }
M.prodCost = prodCost;
M.freshCost = function (S, a) { return Math.round(prodCost(S, a) * .7 + a.budget * .3); };
M.capLeft = function (S) { return R.SPEND_CAP - S.spent; };
M.adCan = function (S, c) {
  var ch = M.channel(c.ch); if (S.phase !== 'campaign') return 'Само по време на кампанията.'; if (S.queue.length) return 'Първо реши чакащата ситуация.';
  if (!c.issue) return 'Избери тема.'; if (c.budget < ch.min) return 'Най-малкият бюджет за този канал е ' + G.eur(ch.min) + ' на седмица.';
  if (c.tone === 'con' && !S.parties[c.rival]) return 'Избери съперник за контраста.'; if (M.live(S).length >= 5) return 'Щабът може да води най-много 5 кампании едновременно.';
  if (prodCost(S, c) + c.budget > S.money) return 'Няма пари за изработката и първата седмица.'; if (c.budget > M.room(S, c.ch)) return roomText(S, c.ch); return true;
};
M.adStart = function (S, c) {
  var ok = M.adCan(S, c); if (ok !== true) return { error: ok }; var m = M.data(S), ch = M.channel(c.ch);
  var a = { id: m.adId++, ch: c.ch, issue: c.issue, tone: c.tone || 'pos', rival: c.tone === 'con' ? c.rival : null, groups: (c.groups || []).slice(0, 3), regions: ch.geo ? (c.regions || []).slice() : [], budget: Math.round(c.budget), weeks: c.weeks, left: c.weeks, res: M.late(S) ? 0 : Math.round(c.budget), ran: 0, points: 0, spent: prodCost(S, c) };
  G.Engine.spend(S, a.spent); paid(S, a.ch, a.spent); m.ads.push(a); S.stats.decisions++;
  var t = 'Тръгва реклама: ' + ch.name.toLowerCase() + ', тема „' + ix(c.issue).name + '“.', fx = { rel: {} }; if (a.rival && G.Rivals && G.Rivals.breakPact) { t += G.Rivals.breakPact(S, a.rival, fx); G.fx.apply(S, fx); } G.Engine.log(S, ch.icon, t); return { text: t };
};
M.adStop = function (S, id) { var m = M.data(S); m.ads = m.ads.filter(function (a) { return a.id !== id; }); };
M.adRefresh = function (S, id) { var m = M.data(S), a = G.byId(m.ads, id); if (!a) return { error: 'Няма такава кампания.' }; var c = M.freshCost(S, a); if (c > S.money) return { error: 'Няма достатъчно пари.' }; G.Engine.spend(S, c); a.spent += c; paid(S, a.ch, c); var k = a.ch + '|' + a.issue; m.wear[k] = r2((m.wear[k] || 0) * .3); return { text: 'Нови послания и нови кадри. Умората от рекламата намалява.' }; };

/* Рекламният бюджет като ресурс: ред за всеки канал. week: €/седмица сега, total: похарчено общо, share: дял от седмичния бюджет,
   sat: насищане 0–100, cpp: цена на точка, next: цена на следващата точка (при +1000 €), kind: 'mass' | 'social' */
M.KINDS = { mass: 'Масови медии', social: 'Социални мрежи' };
M.defaultAd = function (S, ch, budget) { var m = M.data(S), best = null; if (!m.line) G.ISSUE_IDS.forEach(function (i) { var v = M.avg(reach(S, i, 1, ch.reach, true)); if (!best || v > best.v) best = { i: i, v: v }; }); return { ch: ch.id, issue: m.line ? m.line.issue : best.i, tone: 'pos', groups: [], regions: [], budget: budget, weeks: Math.max(1, S.weeks - S.week + 1) }; };
M.budget = function (S) {
  var m = M.data(S), live = M.live(S), all = G.sum(live.map(function (a) { return a.budget; })), gain = G.Engine.diff(S).gain, late = M.late(S);
  function pts(c) { var e = M.adWeek(S, c, { known: true }), o = {}, k; for (k in e.fx.groups) o[k] = e.fx.groups[k] * (e.fx.groups[k] > 0 ? gain * G.mod(S, 'me', 'group.' + k) : 1); return M.avg(o) * e.geo; }
  return M.CHANNELS.map(function (h) {
    var on = live.filter(function (a) { return a.ch === h.id; }), week = G.sum(on.map(function (a) { return a.budget; })), p = G.sum(on.map(pts)), probe = on.length ? on.slice().sort(function (a, b) { return b.budget - a.budget; })[0] : M.defaultAd(S, h, h.min), add = on.length ? 1000 : 0;
    var d = add ? pts(Object.assign({}, probe, { budget: probe.budget + add })) - pts(probe) : pts(probe), cost = add || h.min, ref = h.ref * M.adPrice(S), eff = G.sum(on.map(function (a) { var b = M.booked(S, a); return b + (a.budget - b) / (late ? LATE.price : 1); }));
    return { channel: h.id, name: h.name, icon: h.icon, kind: h.id === 'social' || h.id === 'influ' ? 'social' : 'mass', week: week, total: Math.round((m.chSpent || {})[h.id] || 0), share: all ? 100 * week / all : 0, sat: Math.round(100 * (1 - Math.exp(-eff / ref))),
      points: r2(p), cpp: p > .005 ? Math.round(week / p) : null, next: d > .0005 ? Math.round(cost / d) : null, min: h.min, max: Math.round(Math.min(h.ref * 3, week + M.room(S, h.id)) / 500) * 500, start: on.length ? 0 : prodCost(S, { ch: h.id }), ads: on.length };
  });
};
/* Нов седмичен бюджет за канал. Вървящите кампании се мащабират; ако няма такива, тръгва обща кампания по водещата тема до изборите. 0 спира канала */
M.setBudget = function (S, id, v) {
  var h = M.channel(id); if (!h) return { error: 'Няма такъв канал.' }; if (S.phase !== 'campaign') return { error: 'Само по време на кампанията.' };
  v = Math.max(0, Math.round((+v || 0) / 100) * 100); var on = M.live(S).filter(function (a) { return a.ch === id; }), was = G.sum(on.map(function (a) { return a.budget; })); if (v === was) return {};
  if (!v) { on.forEach(function (a) { M.adStop(S, a.id); }); return { text: h.name + ': рекламата спира.' }; }
  if (v < h.min) return { error: h.name + ': най-малко ' + G.eur(h.min) + ' на седмица или нула.' };
  if (!on.length) return M.adStart(S, M.defaultAd(S, h, v));
  if (v - was > M.room(S, id)) return { error: roomText(S, id) };
  /* всяка кампания иска поне минимума: ако парите не стигат, остават най-силните */
  var fit = Math.max(1, Math.floor(v / h.min)), cut = 0; if (on.length > fit) { var pw = {}; on.forEach(function (a) { var e = M.adWeek(S, a, { known: true }); pw[a.id] = M.avg(e.fx.groups) * e.geo; }); on.sort(function (a, b) { return pw[b.id] - pw[a.id] || b.budget - a.budget; }); on.slice(fit).forEach(function (a) { M.adStop(S, a.id); cut++; }); on = on.slice(0, fit); was = G.sum(on.map(function (a) { return a.budget; })); }
  var spare = v - h.min * on.length, over = G.sum(on.map(function (a) { return Math.max(0, a.budget - h.min); })), left = v, late = M.late(S);
  on.forEach(function (a, i) { a.budget = i === on.length - 1 ? left : h.min + Math.floor(spare * (over ? Math.max(0, a.budget - h.min) / over : 1 / on.length) / 100) * 100; left -= a.budget; if (!late) a.res = a.budget; });
  return { text: h.name + ': ' + G.eur(v) + ' на седмица.' + (cut ? ' Парите не стигат за минимума на всяка кампания, затова ' + (cut === 1 ? 'най-слабата кампания спира.' : G.pl(cut, 'кампания спира', 'по-слаби кампании спират') + '.') : '') };
};
function paid(S, id, n) { var m = M.data(S); m.chSpent = m.chSpent || {}; m.chSpent[id] = (m.chSpent[id] || 0) + n; }

/* Кои кампании ще тръгнат при тази каса: по реда си, докато парите стигат. list: [{budget}] */
M.adsFit = function (list, cash) { return list.filter(function (a) { if (a.budget > cash) return false; cash -= a.budget; return true; }); };
function ranNow(S, m) { return m.ranAt === S.cycle * 100 + S.week; }
/* Кампании, които тази седмица ще стоят, ако касата остане същата */
M.adsWait = function (S) { var l = M.live(S), f = M.adsFit(l, S.money); return l.filter(function (a) { return f.indexOf(a) < 0; }); };
G.on('income', function (S, rows) {
  var m = M.data(S), run = ranNow(S, m) ? M.live(S).filter(function (a) { return !a.paused; }) : M.adsFit(M.live(S), S.money), ads = G.sum(run.map(function (a) { return a.budget; }));
  if (ads) rows.push({ id: 'ads', name: 'Реклами', v: -ads }); if (m.track > 0) rows.push({ id: 'track', name: 'Следене на тенденции', v: -M.TRACK.cost });
});
G.on('weekEnd', function (S) {
  var m = M.data(S), seen = {}, sum = 0, spent = 0, names = [], live = M.live(S).slice(), fit = M.adsFit(live, S.money);
  live.forEach(function (a) { a.paused = fit.indexOf(a) < 0; }); m.ranAt = S.cycle * 100 + S.week; G.Engine.mark(S, 'other');
  if (live.some(function (a) { return a.paused; })) G.Engine.log(S, 'pause', 'Няма пари за всички реклами. Спрените тръгват отново, щом касата стигне.', 'down');
  var run = live.filter(function (a) { return !a.paused; }), eff = run.map(function (a) { return M.adWeek(S, a); });
  run.forEach(function (a, i) {
    var e = eff[i]; G.fx.apply(S, e.fx, { src: 'ads' }); a.last = e.fx.groups; var p = M.avg(e.fx.groups) * e.geo; a.points = r2(a.points + p); a.ran++; a.spent += a.budget; paid(S, a.ch, a.budget); a.left--; sum += p; spent += a.budget; (function (n) { if (names.indexOf(n) < 0) names.push(n); })(M.channel(a.ch).name.toLowerCase());
    seen[a.ch + '|' + a.issue] = 1; if (m.line) m.sig[a.issue === m.line.issue ? 'on' : 'off'] += .7;
  });
  for (var k in m.wear) if (!seen[k]) m.wear[k] = r2(m.wear[k] * .72); for (k in seen) m.wear[k] = (m.wear[k] || 0) + 1;
  m.adLast = run.length ? { spent: spent, points: r2(sum), n: run.length } : null;
  if (run.length) G.Engine.log(S, 'tv', 'Реклами (' + names.join(', ') + '): ' + G.eur(spent) + '. ' + (sum > .5 ? 'Хората ги забелязват.' : sum > .1 ? 'Има отзвук, но скромен.' : sum > -.05 ? 'Почти никой не ги помни.' : 'Дразнят повече хора, отколкото печелят.'), sum > .1 ? 'up' : sum < -.05 ? 'down' : '');
  m.fam = famNext(S, M.fam(S), spent); G.Engine.mark(S, 'ads');
  weekLine(S, m); G.Engine.mark(S, 'prog');
});

/* ================= Линия на посланието ================= */
M.lineCost = function (S) { var m = M.data(S), l = m.line; if (!l) return {}; if (G.Engine.early(S)) return { ent: -1 }; var n = l.changes + 1; return { trust: -1.5 * n, ent: -2 * n, unity: -2 }; };
M.setLine = function (S, i) {
  var m = M.data(S), l = m.line; if (l && l.issue === i) return; var fx = M.lineCost(S); G.fx.apply(S, fx);
  m.line = { issue: i, since: S.week, disc: l ? (G.Engine.early(S) ? 20 : 5) : 30, changes: l ? l.changes + (!G.Engine.early(S) ? 1 : 0) : 0 }; m.sig = { on: 0, off: 0 }; S.stats.decisions++;
  G.Engine.log(S, 'target', (l ? 'Щабът сменя водещата тема: „' : 'Водеща тема на кампанията: „') + ix(i).name + '“.', l && !G.Engine.early(S) ? 'down' : ''); return { fx: fx };
};
M.lineFx = function (S, known) { var l = M.data(S).line; if (!l) return null; var fx = { groups: reach(S, l.issue, .32 * l.disc / 100, null, known), sal: {} }; fx.sal[l.issue] = r2(.13 * l.disc / 100); return fx; };
function weekLine(S, m) {
  var l = m.line; if (!l) return; var s = m.sig; l.disc = Math.round(clamp(l.disc + (s.on > 0 && s.on >= s.off ? 9 : s.off > 0 ? -11 : -4), 0, 100)); G.fx.apply(S, M.lineFx(S)); m.sig = { on: 0, off: 0 };
}
G.on('afterAction', function (S, d) { var m = M.data(S), a = G.Actions.get(d.id); if (!m.line || !a) return; if (a.target === 'issue' && d.target) m.sig[d.target === m.line.issue ? 'on' : 'off'] += 1; });

/* ================= Безплатна медия ================= */
M.SHOWS = [
  { id: 'morning', name: '„Добро утро, избиратели“', icon: 'coffee', risk: 'нисък', diff: -.1, k: .8, reach: { seniors: 1.1, families: .9, regions: .9, public: .6, lost: .3, youth: .1, business: .3 }, about: 'Приятелско сутрешно предаване с лесни въпроси и широка, по-възрастна публика.' },
  { id: 'podcast', name: '„Без грим“', icon: 'podcast', risk: 'среден', diff: 0, k: 1.05, energy: -5, reach: { youth: 1.3, lost: 1, diaspora: 1.1, families: .4, business: .4 }, about: 'Подкаст от 90 минути. Няма къде да се скриеш, но публиката е млада и търпелива.' },
  { id: 'hot', name: '„Горещият стол“', icon: 'flame', risk: 'висок', diff: .13, k: 1.55, reach: { business: 1.1, public: 1, diaspora: .8, seniors: .7, families: .7, regions: .5, lost: .7, youth: .4 }, about: 'Вечерно политическо предаване. Водещата помни всяка твоя стара дума. Гледат го и другите медии.' }
];
/* [въпрос при позиция lo, въпрос при позиция hi, точен отговор] */
var Q = {
  tax: ['По-високи данъци за богатите. Колко души точно ще платят и колко ще избягат с фирмите си?', 'Ниски данъци обещават всички. Коя услуга ще спре, когато приходите паднат?', 'Показваш таблица: кой плаща, колко и от коя година.'],
  welfare: ['Строг бюджет звучи добре в кабинет. Какво ще кажете на човек с минимална пенсия?', 'Щедри пенсии, добре. Кой работещ ще ги плаща след десет години?', 'Даваш числото за една пенсия и за целия бюджет.'],
  health: ['Повече частни услуги. А какво прави човек, който няма с какво да плати?', 'Повече държавни болници, но лекарите не стигат и за сегашните. Откъде ще дойдат?', 'Обясняваш пътя на един пациент стъпка по стъпка.'],
  edu: ['Конкуренция между училищата. Какво става с единственото училище в малкия град?', 'Още пари за училищата. Как ще разберем, че децата учат по-добре?', 'Даваш пример от едно училище и мярка, която всеки може да провери.'],
  order: ['Повече свободи, казвате. А кога за последно вървяхте вечер в квартал без лампи?', 'Повече полиция. Кой ще пази гражданите, ако самата полиция сгреши?', 'Посочваш три мерки и как ще се отчита всяка.'],
  justice: ['Малки, постепенни стъпки. Хората чакат от години. Още колко?', 'Дълбока реформа за един мандат. С чии гласове в парламента?', 'Изброяваш стъпките и колко гласа иска всяка от тях.'],
  local: ['Пари там, където има растеж. Това ли е краят на малките градове?', 'Повече пари за изоставащите области. Колко пъти вече ги е изяждало лошото строителство?', 'Назоваваш областите и първия проект във всяка.'],
  green: ['Въглища и евтин ток. А когато токът от тях стане скъп?', 'Бърз зелен преход. Какво ще работи миньорът в понеделник?', 'Показваш сметката за ток на едно домакинство днес и след пет години.'],
  europe: ['Повече суверенитет. От кой общ европейски проект точно ще се откажем?', 'По-дълбока интеграция. Кое решение ще спрем да вземаме сами?', 'Обясняваш с пример какво се решава у нас и какво общо.'],
  digital: ['Гишета и запазен щат. Наистина ли опашките са услуга?', 'По-малък щат. Колко души ще загубят работата си и къде?', 'Отваряш телефона и показваш услугата, която имаш предвид.']
};
var SPECIAL = {
  hole: 'Събрахме обещанията ви. Не достигат {hole} на година. Откъде ще дойдат?',
  uturn: 'Преди време говорехте друго по темата „{issue}“. Кога сгрешихте: тогава или сега?',
  fear: 'Рекламите ви плашат хората. Това ли е най-доброто, което имате?',
  vague: 'По темата „{issue}“ не се разбира какво искате. Може ли с едно изречение?',
  clash: 'Обещавате „{pledge}“, а програмата ви казва друго. Кое от двете е вярно?',
  risk: 'Около партията се говори все повече за скандали. Какво още не знаем?'
};
M.holeText = function (h) { return G.num(Math.round(h / 10) * 10) + '\u00a0млн.\u00a0€'; };
/* избира въпрос: слабите места привличат журналистите, най-вече в „Горещият стол“ */
M.itvQuestion = function (S, it) {
  var m = M.data(S), b = M.programBudget(S), pool = [], hot = it.show === 'hot' ? 1.8 : it.show === 'morning' ? .5 : 1;
  function add(k, w, arg) { if (m.asked.indexOf(k + (arg || '')) < 0) pool.push({ k: k, w: w, arg: arg }); }
  if (b.hole > 200 && m.t - m.lastHole >= 4) add('hole', hot * Math.min(4, b.hole / 250)); var u = m.turns[m.turns.length - 1]; if (u && u.w > 3) add('uturn', 2.5 * hot, u.i);
  if (M.live(S).some(function (a) { return a.tone === 'fear'; })) add('fear', 2 * hot); if (S.risk > 35) add('risk', 2 * hot);
  m.pledges.forEach(function (p) { if (!M.pledgeFits(S, p.id)) add('clash', 3 * hot, p.id); });
  add('issue', 3, it.issue); G.ISSUE_IDS.forEach(function (i) { if (i !== it.issue) add('issue', .5 * S.salience[i], i); });
  var q = pool.length ? G.weighted(S, pool, function (x) { return x.w; }) : { k: 'issue', arg: it.issue }; if (q.k === 'issue' && !S.parties.me.issues[q.arg]) q = { k: 'vague', arg: q.arg };
  if (q.k === 'hole') m.lastHole = m.t;   m.asked.push(q.k + (q.arg || '')); if (m.asked.length > 7) m.asked.shift(); it.q = q.k; it.arg = q.arg;
};
M.itvText = function (S, it) {
  if (it.q === 'issue') return Q[it.arg][S.parties.me.issues[it.arg] < 0 ? 0 : 1];
  var p = it.q === 'clash' ? M.pledge(it.arg) : null, i = ix(it.arg); return SPECIAL[it.q].replace('{hole}', M.holeText(M.programBudget(S).hole)).replace('{issue}', i ? i.name : '').replace('{pledge}', p ? p.name : '');
};
function topRival(S, issue) { var e = S.polls[0], best = null; G.RIVALS.forEach(function (r) { var p = S.parties[r.id]; if (!p) return; var v = (e ? e.s[r.id] : 10) + (issue ? 5 * Math.abs(p.issues[issue] - S.parties.me.issues[issue]) : 0) - (S.parties.me.rel[r.id] || 0) * .1; if (!best || v > best[1]) best = [r.id, v]; }); return best[0]; }
/* Подходи с шанс и ефект. Шансът зависи от предаването, въпроса, силите на лидера и от това колко пъти си ползвал същия подход */
M.itvOptions = function (S, it) {
  var m = M.data(S), sh = G.byId(M.SHOWS, it.show), k = sh.k * G.Actions.form(S) * (it.k || 1), wk = it.q !== 'issue' && it.q !== 'vague', b = M.programBudget(S), topic = it.q === 'issue' || it.q === 'vague' ? it.arg : it.issue, lead = m.line ? m.line.issue : it.issue;
  var skill = (G.mod(S, 'me', 'act.debate') - 1) * .35 + (G.Actions.form(S) - 1) * .5 - sh.diff, known = 0; for (var g in sh.reach) if (m.know[g] && m.know[g].q) known += .04;
  var rv = it.rival || (it.rival = topRival(S, topic)), o = [];
  function add(id, icon, label, text, p, good, bad) { o.push({ id: id, icon: icon, label: label, text: text, p: clamp(p + skill - .09 * (m.habit[id] || 0), .08, .93), good: good, bad: bad }); }
  function neg(v) { var x = {}; for (var g in sh.reach) x[g] = r2(-v * k * sh.reach[g]); return x; }
  function flat(v) { var x = {}; for (var g in sh.reach) x[g] = r2(v * k * sh.reach[g]); return x; }
  add('facts', 'calculator', 'Отговори с числа', it.q === 'issue' ? Q[it.arg][2] : it.q === 'hole' ? 'Вадиш сметката и показваш всеки източник на пари.' : 'Отговаряш с дати, числа и документи.',
    .6 + known + (it.show === 'morning' ? -.12 : 0) + (it.q === 'hole' ? (m.covers.length ? .02 : -.22) - Math.min(.2, b.hole / 5000) : it.q === 'clash' || it.q === 'risk' ? -.15 : it.q === 'vague' ? -.12 : 0),
    { groups: reach(S, topic, 1 * k, sh.reach, true), trust: wk ? 2 : 0, xp: 3 }, { groups: neg(.3), trust: -1.5 });
  add('honest', 'hand-heart', 'Честно признание', it.q === 'vague' ? 'Казваш, че щабът още спори, и обясняваш защо.' : it.q === 'issue' ? 'Признаваш кой ще загуби от мярката и какво му предлагаш.' : 'Казваш какво е сгрешено и какво правиш по въпроса.',
    .74 + (wk ? .1 : 0) + (it.show === 'podcast' ? .08 : 0), { groups: flat(.22), trust: wk ? 2 : 1, xp: 2 }, { ent: -4, groups: neg(.3) });
  var sal = {}; sal[lead] = .18;
  add('bridge', 'target', 'Премини към своята тема', 'Отговаряш с едно изречение и се връщаш на „' + ix(lead).name + '“.', .72 + (it.show === 'hot' ? -.2 : it.show === 'morning' ? .06 : 0) - (wk ? .16 : 0) - (topic === lead && !wk ? .3 : 0),
    { groups: reach(S, lead, 0.85 * k, sh.reach, true), sal: sal, xp: 2 }, { trust: -2.5, ent: -1 });
  var rel = {}, rr = {}; rel[rv] = -7; rr[rv] = { trust: -3 };
  add('attack', 'sword', 'Контраатака', 'Обръщаш въпроса към „' + S.parties[rv].name + '“: те какво направиха?', .52 + (it.show === 'hot' ? .12 : 0) + (S.parties.me.trust - 50) / 150 - (it.show === 'morning' ? .1 : 0),
    { groups: { lost: r2(1.1 * k), families: r2(.4 * k), diaspora: r2(.4 * k) }, rivals: rr, rel: rel, ent: 2, xp: 2 }, { trust: -2.5, risk: 4, rel: rel }); if (G.Rivals && G.Rivals.pact && G.Rivals.pact(S, rv)) o[o.length - 1].text += ' Това нарушава договорката ви.';
  if (it.q === 'hole') { var cut = M.cutOption(S); if (cut) add('cut', 'minus', 'Отстъпи пред камерите', cut.text, 1.2, { trust: 1, ent: -4, unity: -3 }, {}); }
  return o;
};
M.cutOption = function (S) { var best = null; COST_KEYS.forEach(function (i) { var st = S.parties.me.issues[i], to = st > 0 ? Math.ceil(st) - 1 : st < 0 ? Math.floor(st) + 1 : 0, d = cost(i, st) - cost(i, to); if (st && d > 0 && (!best || d > best.d)) best = { i: i, to: to, d: d }; }); return best && { i: best.i, to: best.to, text: 'Сваляш обещанията по „' + ix(best.i).name + '“ с една степен. Разходите по програмата намаляват ' + G.s(M.holeText(best.d)) + '. Губиш хората, които искат тези разходи.' + cutPledge(S, best) }; };
/* Обещания, които остават без опора след отстъпката */
function cutPledge(S, b) { var C = { parties: { me: { issues: Object.assign({}, S.parties.me.issues) } } }; C.parties.me.issues[b.i] = b.to; var l = M.data(S).pledges.filter(function (p) { return M.pledgeFits(S, p.id) && !M.pledgeFits(C, p.id); }).map(function (p) { return '„' + M.pledge(p.id).name + '“'; }); return l.length ? ' Отслабва и ' + (l.length > 1 ? 'обещанията ' : 'обещанието ') + l.join(', ') + '.' : ''; }
/* Истинският отзвук ползва истинските нагласи, затова може да изненада */
M.itvAnswer = function (S, it, id) {
  var m = M.data(S), o = G.byId(M.itvOptions(S, it), id), sh = G.byId(M.SHOWS, it.show), ok = G.chance(S, o.p), fx = G.clone(ok ? o.good : o.bad), k = sh.k * G.Actions.form(S) * (it.k || 1), topic = it.q === 'issue' || it.q === 'vague' ? it.arg : it.issue, lead = m.line ? m.line.issue : it.issue;
  if (ok && id === 'facts') fx.groups = reach(S, topic, 1 * k, sh.reach); if (ok && id === 'bridge') { fx.groups = reach(S, lead, 0.85 * k, sh.reach); if (m.line) m.line.disc = Math.min(100, m.line.disc + 5); }
  if (id === 'cut') { var c = M.cutOption(S); fx.stance = {}; fx.stance[c.i] = c.to; }
  if (id === 'attack' && G.Rivals && G.Rivals.breakPact) G.Rivals.breakPact(S, it.rival, fx);
  if (sh.energy && !it.forced) fx.energy = (fx.energy || 0) + sh.energy;
  G.fx.apply(S, fx); sync(S); if (id !== 'cut') { for (var h in m.habit) m.habit[h] = r2(m.habit[h] * .6); m.habit[id] = (m.habit[id] || 0) + 1; } S.stats.decisions++;
  var T = { facts: [M.programBudget(S).hole > 1000 ? 'Казваш го толкова уверено, че водещата не вади калкулатора. Дупката си остава.' : 'Числата издържат. Клипът обикаля мрежата.', 'Едно от числата е грешно и водещата го забелязва първа.'], honest: ['Публиката оценява, че не увърташ.', 'Звучи така, сякаш и ти не знаеш какво да правиш. Екипът клюмва.'], bridge: ['На другия ден всички цитират точно твоята тема.', '„Това не беше въпросът.“ Залата се смее.'], attack: ['Съперникът прекарва седмицата в обяснения.', 'Изглежда като бягство от въпроса.'], cut: ['Програмата вече струва по-малко. Партията мърмори, но икономистите одобряват.', 'Отстъпваш, но никой не разбра от какво. Дупката в сметката остава.'] }[id][ok ? 0 : 1];
  G.Engine.log(S, 'mic', (it.forced ? 'Въпрос за парите: ' : 'Интервю ' + G.v(sh.name) + ': ') + T, ok ? 'up' : 'down'); return { ok: ok, text: T, fx: fx };
};
G.scenes.interview = {
  title: function (S, it) { return it.forced ? 'Журналистите смятат обещанията' : 'Интервю'; }, icon: 'mic',
  render: function (root, S, it, done) { G.scenes.interview.auto(S, it, .5); done(); },
  auto: function (S, it, skill) {
    if (!it.show) it.show = G.rnd(S) < skill ? (S.parties.me.trust > 50 && S.energy > 45 ? 'hot' : 'podcast') : G.pick(S, M.SHOWS).id; if (!it.q) M.itvQuestion(S, it);
    var o = M.itvOptions(S, it), ch = G.rnd(S) < skill ? o.slice().sort(function (a, b) { return val(b) - val(a); })[0] : G.pick(S, o); M.itvAnswer(S, it, ch.id);
    function val(x) { return x.p * v(x.good) + (1 - x.p) * v(x.bad); } function v(fx) { return M.avg(fx.groups || {}) + (fx.trust || 0) * .09 + (fx.ent || 0) * .02 - (fx.risk || 0) * .02; }
    G.Engine.done(S);
  }
};
A({ id: 'interview', name: 'Интервю', cat: 'media', icon: 'mic', target: 'issue', perWeek: 2, desc: 'Три предавания с различен риск и един неудобен въпрос. Избираш темата, която искаш да прокараш, а водещите търсят слабото ти място. Второ интервю за седмицата има наполовина по-слаб отзвук.',
  cost: { ap: 1, energy: 10 }, preview: function (S, t) { return { groups: reach(S, t, .22, null, true) }; },
  run: function (S, t) { G.Engine.push(S, { type: 'interview', issue: t, k: S.used.interview > 1 ? .55 : 1 }); return { fx: { groups: reach(S, t, .22), xp: 2 } }; } });
function pressK(S) { return clamp(.35 + .2 * (M.data(S).t - M.data(S).lastPress), .4, 1.2) * G.Actions.form(S); }
A({ id: 'press', name: 'Пресконференция', cat: 'media', icon: 'newspaper', target: 'issue', perWeek: 1, desc: 'Поставя темата в новините за седмицата. Ако викаш медиите твърде често, журналистите спират да идват.',
  cost: { ap: 1, energy: 6, money: 1200 }, preview: function (S, t) { var sal = {}; sal[t] = r2(.35 * pressK(S)); return { groups: reach(S, t, .6 * pressK(S), null, true), sal: sal }; },
  run: function (S, t) { var m = M.data(S), k = pressK(S) * G.range(S, .75, 1.25), sal = {}; sal[t] = r2(.35 * pressK(S)); m.lastPress = m.t;
    return { text: 'Пресконференция за „' + ix(t).name + '“. ' + (k > .85 ? 'Темата води новините.' : k > .55 ? 'Кратко отразяване.' : 'Залата е полупразна.'), fx: { groups: reach(S, t, .6 * k), sal: sal, momentum: k > .95 ? .4 : 0, xp: 3 }, tone: k > .85 ? 'up' : '' }; } });
var READ = { public: 1.2, business: 1.2, diaspora: 1, seniors: .8, youth: .4, families: .5, regions: .3, lost: .1 };
A({ id: 'article', name: 'Статия с подпис', cat: 'media', icon: 'pen-line', target: 'issue', perWeek: 1, desc: 'Дълъг текст за хората, които четат докрай: лекари, учители, предприемачи. Малко гласове, но повече доверие.',
  cost: { ap: 1, energy: 4 }, preview: function (S, t) { return { groups: reach(S, t, .55, READ, true), trust: 1 }; },
  run: function (S, t) { return { text: 'Статия на лидера за „' + ix(t).name + '“.', fx: { groups: reach(S, t, .55 * G.Actions.form(S), READ), trust: G.chance(S, .5) ? 1 : 0, infl: 1, xp: 5 } }; } });
function checkP(S, t) { var r = S.parties[t]; return clamp(.5 + (S.parties.me.trust - 50) / 110 + (55 - (r ? r.trust : 50)) / 160 - .12 * (S.used.factcheck || 0) + (S.infl - 20) / 400, .15, .88); }
A({ id: 'factcheck', name: 'Проверка на факти', cat: 'media', icon: 'search-check', target: 'rival', perWeek: 1, desc: 'Екипът проверява твърденията на съперник и публикува източниците. Ако екипът сгреши, в новините ще говорят за твоята грешка.',
  cost: { ap: 1, energy: 3, money: 1800 }, preview: function (S, t) { return 'Шанс около ' + Math.round(checkP(S, t) * 100) + '%. Успех: доверието в съперника −4. Провал: твоето −3.'; },
  run: function (S, t) { var ok = G.chance(S, checkP(S, t)), rel = {}, rv = {}; rel[t] = ok ? -9 : -5; if (ok) rv[t] = { trust: -4, momentum: -.4 }; var n = S.parties[t].name;
    return { text: ok ? 'Проверката се оказа точна: „' + n + '“ обяснява старите си числа.' : 'Проверката съдържа грешка. „' + n + '“ я размахва по телевизията.', tone: ok ? 'up' : 'down', fx: ok ? { trust: 1, rivals: rv, rel: rel, groups: { public: .4, youth: .3, diaspora: .4 }, xp: 4 } : { trust: -3, rel: rel, xp: 1 } }; } });

/* ================= Програма ================= */
/* Ориентировъчна годишна цена на една степен, млн. €: [към lo, към hi]. Плюс = пести. Условни числа за играта */
var FISC = { tax: [450, -650], welfare: [500, -800], health: [200, -500], edu: [150, -450], order: [50, -300], justice: [0, -60], local: [250, -450], green: [-200, -400], europe: [-100, 0], digital: [-200, 250] }, COST_KEYS = G.ISSUE_IDS;
var AX = { tax: [2, 0], welfare: [-2, 0], health: [-1.5, 0], edu: [-1, 0], order: [0, -2.5], justice: [0, .5], local: [-.5, 0], green: [0, 1], europe: [0, 1.5], digital: [1, .5] };
function cost(i, v) { return -(v < 0 ? FISC[i][0] : FISC[i][1]) * Math.abs(v); }
M.issueCost = function (i, v) { return -cost(i, v); };
M.PLEDGES = [
  { id: 'pension', name: 'Минимална пенсия над линията на бедност', icon: 'coffee', issue: 'welfare', side: 1, cost: 650, groups: { seniors: 4, regions: 1.5, business: -1.6, youth: -.5 }, gov: 'Изисква пари още в първия бюджет. Без тях пенсионерите си тръгват първи.' },
  { id: 'teachers', name: 'Учителска заплата от 125% от средната', icon: 'graduation-cap', issue: 'edu', side: 1, cost: 380, groups: { public: 3.6, families: 1, business: -.8 }, gov: 'Расте заедно със средната заплата: всяка година струва повече.' },
  { id: 'kinder', name: 'Място в градина и ясла за всяко дете', icon: 'baby', issue: 'edu', side: 0, cost: 420, groups: { families: 3.4, youth: 1, seniors: -.5 }, gov: 'Строежът отнема две години. Ако закъснее, семействата помнят.' },
  { id: 'hospital', name: 'Болница на не повече от 45 минути', icon: 'heart-pulse', issue: 'health', side: 1, cost: 520, groups: { regions: 3.4, seniors: 1.6, business: -1 }, gov: 'Трябват не само стени, а и лекари. Синдикатите ще искат своето.' },
  { id: 'taxpeace', name: 'Никакъв нов данък цял мандат', icon: 'percent', issue: 'tax', side: 0, cost: 250, groups: { business: 4, families: .8, public: -1.6 }, gov: 'Връзва ти ръцете: дупка в бюджета се затваря само със съкращения.' },
  { id: 'phone', name: 'Всяка услуга от телефона до две години', icon: 'smartphone', issue: 'digital', side: 1, cost: 160, groups: { youth: 2.2, diaspora: 3, business: 1.2, seniors: -1.6, regions: -1, public: .4 }, gov: 'Чиновниците ще се бавят и всеки, който отвори телефона си, ще го забележи.' },
  { id: 'audit', name: 'Пълна проверка на големите поръчки', icon: 'scale', issue: 'justice', side: 1, cost: 60, groups: { lost: 3.4, diaspora: 2, regions: -1.4, business: -.8 }, rel: { reg: -12, red: -6 }, gov: 'Партньорите ти може да се окажат в списъка. Коалицията ще се тресе.' },
  { id: 'homes', name: '10 000 достъпни жилища под наем', icon: 'home', issue: 'welfare', side: 1, cost: 460, groups: { youth: 3.6, families: 1.6, business: -1.2, regions: -.6 }, gov: 'Общините трябва да дадат терени. Първите ключове са след средата на мандата.' },
  { id: 'screen', name: 'Покана за преглед за всеки над 45 години', icon: 'heart-pulse', issue: 'health', side: 1, cost: 150, groups: { seniors: 2.8, families: 1, public: .4, business: -.6, youth: -.6 }, gov: 'По-ранното откриване на болести намалява смъртността, но за толкова прегледи ще трябват още лекари.' },
  { id: 'longday', name: 'Градини, отворени до 20 часа', icon: 'baby', issue: 'edu', side: 0, cost: 180, groups: { families: 3, business: 1, youth: .6, public: -1.8 }, gov: 'Учителите ще искат добра добавка за вечерните часове.' },
  { id: 'parttime', name: 'По-кратък работен ден за родителите', icon: 'timer', issue: 'welfare', side: 1, cost: 50, groups: { families: 2.8, youth: 1.2, public: .8, business: -2.6 }, gov: 'Фирмите ще се съпротивляват. Ще трябва и ясно правило кои родители имат това право и за колко време.' },
  { id: 'firstjob', name: 'Първа работа без осигуровки за фирмата', icon: 'briefcase', issue: 'tax', side: 0, cost: 150, groups: { youth: 3, business: 1.8, seniors: -.8, lost: -.9 }, gov: 'Синдикатите ще следят дали фирмите не сменят младите хора всяка година.' }
];
M.COVERS = [
  { id: 'grey', name: 'Сива икономика и контрабанда', icon: 'search', v: 350, groups: { business: -.5, regions: -.7 }, about: 'Всички го обещават, затова икономистите признават само половината.', real: .5 },
  { id: 'staff', name: 'По-малко администрация', icon: 'building-2', v: 420, groups: { regions: -1.6, seniors: -.6, business: .6 }, about: 'Спестява истински пари, но истински хора губят работата си.' },
  { id: 'excise', name: 'Акцизи върху хазарта и цигарите', icon: 'dices', v: 300, groups: { lost: -1.3, regions: -.7, families: -.3 }, about: 'Бързи приходи. Плащат ги предимно по-бедните.' },
  { id: 'capex', name: 'По-малко строежи', icon: 'hard-hat', v: 450, groups: { regions: -2, business: -.9 }, about: 'Ремонтите на пътища се отлагат и кметовете са недоволни.' },
  { id: 'profit', name: 'Данък върху свръхпечалбите', icon: 'banknote', v: 900, groups: { business: -2.6, diaspora: -.4, lost: .5 }, about: 'Банки и енергийни фирми плащат веднъж, после наемат адвокати.' },
  { id: 'debt', name: 'Нов държавен дълг', icon: 'landmark', v: 800, groups: { business: -2, youth: -1, diaspora: -.8 }, about: 'Най-лесното днес. Лихвите плаща следващият кабинет, може би твоят.', debt: true }
];
M.pledge = function (id) { return G.byId(M.PLEDGES, id); };
M.pledgeFits = function (S, id) { var p = M.pledge(id), st = S.parties.me.issues[p.issue]; return p.side > 0 ? st >= 1 : st >= 0; };
/* Сметка: {rows:[{name,v}], balance, hole} в млн. € на година */
M.programBudget = function (S, over) {
  var m = M.data(S), st = Object.assign({}, S.parties.me.issues, over && over.issues), rows = [], bal = 0;
  G.ISSUE_IDS.forEach(function (i) { var v = -cost(i, st[i]); if (Math.abs(v) >= 1) rows.push({ kind: 'issue', id: i, name: ix(i).name, v: v }); bal += v; });
  ((over && over.pledges) || m.pledges.map(function (p) { return p.id; })).forEach(function (id) { var p = M.pledge(id); rows.push({ kind: 'pledge', id: id, name: p.name, v: -p.cost }); bal -= p.cost; });
  ((over && over.covers) || m.covers).forEach(function (id) { var c = G.byId(M.COVERS, id), v = c.v * (c.real || 1); rows.push({ kind: 'cover', id: id, name: c.name, v: v }); bal += v; });
  if (G.Economy) G.Economy.data(S).spot.forEach(function (x) { var v = (x.l.b || 0) * 1280; if (Math.abs(v) >= 1) rows.push({ kind: 'word', id: x.id, name: x.name, v: v }); bal += v; });
  return { rows: rows, balance: Math.round(bal), hole: Math.max(0, Math.round(-bal)) };
};
/* Трайният ефект на обещанията и покритията стои в parties.me.aff; m.aff помни каква част е наша */
function sync(S) {
  var m = M.data(S), want = {}, me = S.parties.me, g, gain = G.Engine.diff(S).gain; if (!m.aff) m.aff = {};
  m.pledges.forEach(function (p) { var d = M.pledge(p.id), k = p.k * (M.pledgeFits(S, p.id) ? 1 : .35); for (var g in d.groups) want[g] = (want[g] || 0) + d.groups[g] * (d.groups[g] > 0 ? k * gain : 1); });
  m.covers.forEach(function (id) { var c = G.byId(M.COVERS, id); for (var g in c.groups) want[g] = (want[g] || 0) + c.groups[g]; });
  for (g in m.aff) me.aff[g] = r2((me.aff[g] || 0) - m.aff[g]); m.aff = {}; for (g in want) { m.aff[g] = r2(want[g]); me.aff[g] = r2((me.aff[g] || 0) + m.aff[g]); }
  m.hole = M.programBudget(S).hole;
}
M.stanceCost = function (S, i, to) {
  var m = M.data(S), from = S.parties.me.issues[i], d = Math.abs(to - from), fx = { stance: {}, ax: [r2(AX[i][0] * (to - from)), r2(AX[i][1] * (to - from))] }; fx.stance[i] = to;
  var again = m.turns.filter(function (t) { return t.i === i && t.w > 3; }).length;
  if (S.week === 1 && S.cycle === 1) return { fx: fx, d: d, cheap: 2 }; if (G.Engine.early(S)) { fx.unity = -d; return { fx: fx, d: d, cheap: 1 }; }
  var k = 1 + .5 * again + (G.Engine.isOfficial(S) ? .4 : 0); fx.trust = -r1(2.2 * Math.pow(d, 1.35) * k); fx.unity = -r1(1.5 * d * k); fx.ent = -r1(1.5 * d); return { fx: fx, d: d, cheap: 0 };
};
/* Оценка за промяната в точки по групи, по това, което знае щабът */
M.stanceDelta = function (S, i, to, known) {
  var o = {}, from = S.parties.me.issues[i]; G.GROUPS.forEach(function (g) { var w = 0, d = M.ideal(S, g.id, i, known); G.ISSUE_IDS.forEach(function (x) { w += M.ideal(S, g.id, x, known)[1] * S.salience[x]; });
    o[g.id] = r2(R.ISSUE_K * d[1] * S.salience[i] * (Math.abs(d[0] - from) - Math.abs(d[0] - to)) / 2 / w + (S.soft > 2 && G.Model.KEY[g.id].i === i ? R.ISSUE_K * G.Model.KEY_K * (G.Model.keyMiss(g.id, from) - G.Model.keyMiss(g.id, to)) : 0)); }); return o;
};
M.setStance = function (S, i, to) {
  var me = S.parties.me, from = me.issues[i]; to = clamp(to, -2, 2); if (to === from) return; var c = M.stanceCost(S, i, to), hold = G.Engine.early(S) ? G.Model.national(S) : 0; G.fx.apply(S, c.fx); if (!c.cheap) { var m = M.data(S); m.turns.push({ w: S.week, i: i, from: from, to: to }); }
  sync(S); if (hold) G.Model.hold(S, 'me', hold); /* в началото хората още не знаят старата програма: новата не носи готови гласове */
  G.Engine.mark(S, 'prog'); S.stats.decisions++; G.Engine.log(S, ix(i).icon, 'Позиция по „' + ix(i).name + '“: ' + M.stanceText(i, to) + (c.cheap ? '.' : '. Медиите го наричат завой.'), c.cheap ? '' : 'down'); return c;
};
M.stanceText = function (i, v) { var a = Math.abs(v); return a < .5 ? 'баланс' : (a >= 1.5 ? 'твърдо за ' : 'по-скоро за ') + quote(v > 0 ? ix(i).hi : ix(i).lo); };
function quote(s) { return '„' + s + '“'; }
M.pledgeK = function (S) { return S.week <= G.Engine.till(S, 8) ? 1 : G.Engine.isOfficial(S) ? .55 : .8; };
/* Обещанието се обявява пред хората: иска време, а всяко следващо звучи по-малко убедително */
M.pledgeCost = function (S) { var n = M.data(S).pledges.length; return { ap: 1, fx: n ? { trust: n > 1 ? -3 : -1.5 } : {} }; };
M.canPledge = function (S, id) { var m = M.data(S), c = M.pledgeCost(S); return G.byId(m.pledges, id) ? 'Това обещание вече е в програмата.' : m.pledges.length >= 3 ? 'Вече имаш 3 знакови обещания. Откажи се от едно, за да дадеш друго.' : S.queue.length ? 'Първо реши чакащата ситуация.' : S.ap < c.ap ? 'Обещанието се обявява пред хората и иска 1 единица време, а тази седмица времето ти свърши.' : true; };
/* Предимството в управлението: колко тримесечия искат n обещания и колко има до срока */
M.pledgeWork = function (n) { return { need: n * 4, have: 8 }; };
M.addPledge = function (S, id) { var m = M.data(S), p = M.pledge(id), pc = M.pledgeCost(S); if (M.canPledge(S, id) !== true) return false; S.ap -= pc.ap; G.fx.apply(S, pc.fx);
  m.pledges.push({ id: id, text: p.name, issue: p.issue, cost: p.cost, groups: p.groups, w: S.week, c: S.cycle, k: M.pledgeK(S) }); sync(S); G.fx.apply(S, { rel: p.rel }); G.Engine.mark(S, 'prog'); S.stats.decisions++; G.Engine.log(S, 'scroll-text', 'Знаково обещание: „' + p.name + '“.', 'up'); return true; };
M.dropCost = function (S) { return G.Engine.early(S) ? { ent: -2 } : { trust: G.Engine.isOfficial(S) ? -7 : -4.5, ent: -4 }; };
M.dropPledge = function (S, id) { var m = M.data(S), p = M.pledge(id); if (!G.byId(m.pledges, id)) return; m.pledges = m.pledges.filter(function (x) { return x.id !== id; }); G.fx.apply(S, M.dropCost(S)); sync(S); G.Engine.log(S, 'scroll-text', 'Партията се отказва от обещанието „' + p.name + '“.', 'down'); };
M.toggleCover = function (S, id) { var m = M.data(S), i = m.covers.indexOf(id); if (i >= 0) { m.covers.splice(i, 1); if (!G.Engine.early(S)) G.fx.apply(S, { trust: -1 }); } else { if (m.covers.length >= 4) return false; m.covers.push(id); } sync(S); return true; };

/* ================= Начало на седмицата ================= */
/* Таван на разходите: в началото на всяка седмица и веднъж след последната, преди да започне броенето */
function capCheck(S, m) {
  var over = S.spent - R.SPEND_CAP, part = S.spent / R.SPEND_CAP;
  if (over > 0 && over > m.capPaid + 500) { var fine = Math.round((over - m.capPaid) * .4), first = !m.capPaid; m.capPaid = over; S.money -= fine; G.fx.apply(S, { trust: first ? -9 : -4, risk: first ? 25 : 10, ent: -3 }); G.Engine.log(S, 'triangle-alert', '' + (S.phase === 'election' ? 'Последната сметка излиза в деня на вота: разходите' : 'Разходите') + ' са над законовия таван. Следват глоба от ' + G.eur(fine) + ' и лоши заглавия.', 'down'); }
  else if (over <= 0 && part > .75) { var lv = part > .9 ? 2 : 1; if (m.capWarn < lv) { m.capWarn = lv; G.Engine.log(S, 'triangle-alert', 'Счетоводството предупреждава: похарчени са ' + G.pct(part * 100, 0) + ' от законовия таван.', 'down'); } }
}
G.on('phase', function (S, ph) { var m = M.data(S); if (ph === 'election') capCheck(S, m); if (ph !== 'campaign') { m.ads = []; m.track = 0; m.pending = []; } else if (m.cycle !== S.cycle) newCycle(S, m); });
G.on('weekStart', function (S) {
  var m = M.data(S); if (m.cycle !== S.cycle) newCycle(S, m); if (S.week > 1 || S.cycle > 1) m.t++;
  m.ads.filter(function (a) { return a.left <= 0; }).forEach(function (a) { G.Engine.log(S, M.channel(a.ch).icon, 'Рекламата приключи: ' + M.channel(a.ch).name.toLowerCase() + ', „' + ix(a.issue).name + '“, общо ' + G.eur(a.spent) + '.'); });
  m.ads = m.ads.filter(function (a) { return a.left > 0; });
  /* проучвания */
  m.pending = m.pending.filter(function (x) { if (x.due > m.t) return true; G.Engine.log(S, 'chart-line', 'Готово проучване. ' + say(S, x.p)); publish(S, x.p); return false; });
  if (m.track > 0 && S.week > 1) { publish(S, field(S, 'own', { n: 700, own: true })); m.track--; if (!m.track) G.Engine.log(S, 'activity', 'Договорът за следене на тенденциите изтече.'); }
  if (m.t >= m.nextFree) {
    var h = S.polls.length ? G.pick(S, M.HOUSES.filter(function (x) { return x.id !== m.lastFree; })) : M.HOUSES[0], p = field(S, h.id, S.polls.length ? {} : { kind: 'all', n: 80 * G.REGIONS.length, rn: 80 }); m.lastFree = h.id; var t = say(S, p); if (p.kind === 'all') p.note = 'голяма извадка за старта, по 80 души във всеки район'; publish(S, p);
    G.Engine.log(S, 'chart-line', 'Публикувано проучване. ' + t + (p.note ? ' Това е ' + p.note + '.' : '')); m.nextFree = m.t + (G.Engine.isOfficial(S) ? 1 : G.weighted(S, [1, 2, 3], function (x) { return x === 2 ? 3 : 1; }));
  }
  capCheck(S, m);
  /* дупка в сметката на програмата */
  m.hole = M.programBudget(S).hole;
  if (S.week > 3 && m.hole > 200 && G.chance(S, clamp(m.hole / 2600, .06, .5) * (G.Engine.isOfficial(S) ? 1.4 : 1))) {
    if (m.t - m.lastHole > 4) { m.lastHole = m.t; G.Engine.push(S, { type: 'interview', show: 'hot', q: 'hole', issue: 'tax', forced: true }); }
    else if ((m.holeT || 0) < 6) { var a = topRival(S, 'tax'), tl = Math.min(2, .5 + m.hole / 1800); m.holeT = (m.holeT || 0) + tl; /* най-много 6 точки доверие за кампания: после всички вече знаят */ G.fx.apply(S, { trust: -tl, groups: { business: -.5 } }); G.Engine.log(S, 'calculator', '„' + S.parties[a].name + '“ пита откъде ще дойдат ' + M.holeText(m.hole) + ' за програмата ти.', 'down'); }
  }
}, -10);

/* ================= Бот ================= */
M.score = function (S, over) { var b = M.programBudget(S, over).hole; return -Math.max(0, b - 150) / 900; };
function botPledge(S, skill) { var m = M.data(S), bp = null; if (skill <= 0 || S.ap < 1) return; M.PLEDGES.forEach(function (p) { if (G.byId(m.pledges, p.id) || !M.pledgeFits(S, p.id)) return; var v = M.avg(p.groups) + M.score(S, { pledges: m.pledges.map(function (x) { return x.id; }).concat(p.id) }) - M.score(S); if (v > .1 && (!bp || v > bp.v)) bp = { v: v, id: p.id }; }); if (bp) M.addPledge(S, bp.id); }
G.bot = (G.bot || []).concat(function (S, skill) {
  if (S.phase !== 'campaign') return; var m = M.data(S), k;
  if (S.week > 1 && S.week <= 3) botPledge(S, skill);
  if (S.week === 1) {
    if (skill <= 0) { for (k = 0; k < 3; k++) M.setStance(S, G.pick(S, G.ISSUE_IDS), G.int(S, -1, 1)); M.addPledge(S, G.pick(S, M.PLEDGES).id); M.setLine(S, G.pick(S, G.ISSUE_IDS)); }
    else {
      for (k = 0; k < 8; k++) { var best = null; G.ISSUE_IDS.forEach(function (i) { [-1, 1].forEach(function (d) { var to = S.parties.me.issues[i] + d, is = {}; if (Math.abs(to) > 2) return; is[i] = to; var v = M.avg(M.stanceDelta(S, i, to, true)) + M.score(S, { issues: is }) - M.score(S); if (v > .04 && (!best || v > best.v)) best = { v: v, i: i, to: to }; }); }); if (!best || G.rnd(S) > .4 + skill * .6) break; M.setStance(S, best.i, best.to); }
      botPledge(S, skill);
      for (k = 0; k < 2; k++) { var bc = null; M.COVERS.forEach(function (c) { if (m.covers.indexOf(c.id) >= 0) return; var v = M.avg(c.groups) + M.score(S, { covers: m.covers.concat(c.id) }) - M.score(S); if (v > .05 && (!bc || v > bc.v)) bc = { v: v, id: c.id }; }); if (bc) M.toggleCover(S, bc.id); }
      M.setLine(S, G.ISSUE_IDS.slice().sort(function (a, b) { return M.avg(reach(S, b, 1, null, true)) - M.avg(reach(S, a, 1, null, true)); })[0]);
    }
  }
  /* реклама според парите */
  var keep = 14000, busy = G.sum(M.live(S).map(function (a) { return a.budget; })), free = (S.money - keep - busy) * (S.week > S.weeks - 7 ? .45 : .28), rest = S.weeks - S.week + 1;
  if (skill <= 0) { if (S.money > 15000 && G.chance(S, .25)) { var ch = G.pick(S, M.CHANNELS); M.adStart(S, { ch: ch.id, issue: G.pick(S, G.ISSUE_IDS), tone: G.chance(S, .8) ? 'pos' : G.pick(S, M.TONES).id, rival: G.pick(S, G.RIVALS).id, groups: [G.pick(S, G.GROUPS).id], budget: ch.min, weeks: 3 }); } return; }
  for (k = 0; k < 2 && free > 1000 && M.live(S).length < 4; k++) {
    var top = null, issues = m.line ? [m.line.issue] : G.ISSUE_IDS; if (G.chance(S, .3)) issues = issues.concat(G.pick(S, G.ISSUE_IDS));
    M.CHANNELS.forEach(function (c) { if (c.min > free || M.room(S, c.id) < c.min) return; issues.forEach(function (i) { var gs = G.GROUPS.map(function (g) { return g.id; }).sort(function (a, b) { return M.reson(S, b, i, true) * M.W[b] * c.reach[b] - M.reson(S, a, i, true) * M.W[a] * c.reach[a]; }).slice(0, 3);
      [[], gs].forEach(function (t) { var x = { ch: c.id, issue: i, tone: 'pos', groups: t, regions: [], budget: Math.round(clamp(free, c.min, c.ref * 1.1, M.room(S, c.id))), weeks: rest <= 7 ? rest : 3 }, f = M.adForecast(S, x), v = f.cpp * (1 + (1 - skill) * G.rnd(S)); if (f.points > 0 && (!top || v < top.v)) top = { v: v, x: x }; }); }); });
    if (!top || top.v > 90000) break; if (M.adStart(S, top.x).error) break; free -= top.x.budget;
  }
});
})();
