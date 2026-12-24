/* За какво още отиват парите: реклама и материали, които не искат време от лидера.
   S.m.buy = {c: цикъл, w: {ключ: умора}, n: {действие: брой за кампанията}}. Повторението на едно и също място омръзва, после се забравя */
(function () {
'use strict';
var X = G.Spend = {}, A = G.Actions.define, R = G.RULES, T = R.TERRAIN;
/* колко по-познато става името: след това и рекламите действат по-силно */
var FAMI = { posters: .012, transit: .025, mailers: .02, concert: .04, paper: .05, caravan: .05, film: .1 };
function D(S) { var d = S.m.buy; if (!d || d.c !== S.cycle) d = S.m.buy = { c: S.cycle, w: {}, n: {} }; return d; }
function peek(S) { var d = S.m.buy; return d && d.c === S.cycle ? d : { w: {}, n: {} }; }
function k(S, id, t) { var d = peek(S), all = 0, x; for (x in d.w) if (x.split('|')[0] === id) all += d.w[x]; var one = d.w[id + '|' + t] || 0; return Math.pow(.6, one) * Math.pow(.93, all - one); }
function used(S, id, t) { var d = D(S), q = id + '|' + t; d.w[q] = (d.w[q] || 0) + 1; d.n[id] = (d.n[id] || 0) + 1; var m = G.Media.data(S), f = G.Media.fam(S); if (FAMI[id]) m.fam = Math.round((f + (1 - f) * FAMI[id]) * 1000) / 1000; }
G.on('weekEnd', function (S) { var d = peek(S); for (var q in d.w) { d.w[q] = Math.round(d.w[q] * 72) / 100; if (d.w[q] < .1) delete d.w[q]; } }, 900);
function loc(S, t, f, mix) { var r = G.region(t), o = {}; G.GROUPS.forEach(function (g) { if (r.mix[g.id] > .02 && mix[g.id]) o[g.id] = Math.round(f * mix[g.id] * 100) / 100; }); return o; }
function nat(f, mix) { var o = {}; G.GROUPS.forEach(function (g) { if (mix[g.id]) o[g.id] = Math.round(f * mix[g.id] * 100) / 100; }); return o; }
function note(S, id, t) { var v = Math.round(100 * k(S, id, t)); return v > 90 ? '' : 'Хората вече са виждали това: ефектът е ' + v + '% от обичайния. Възстановява се за няколко седмици.'; }
function seats(t) { return t ? Math.max(4, G.region(t).seats) : 8; }
var abroad = function (S, t) { return +t === 32 ? 'Само за районите в страната.' : true; };
var ALL = { youth: .8, seniors: 1, families: 1, business: .8, public: .9, regions: 1, lost: .8 };

/* местна реклама: цена според големината на района */
function local(id, name, icon, desc, a, b, f, mix, week, done) {
  A({ id: id, name: name, cat: 'buy', icon: icon, target: 'region', perWeek: week, desc: desc, can: abroad,
    cost: function (S, t) { return { money: Math.round((a + b * seats(t)) / 100) * 100 }; },
    preview: function (S, t) { return { groups: loc(S, t, f * T * k(S, id, t), mix), note: note(S, id, t) }; },
    run: function (S, t) { var z = k(S, id, t) * G.range(S, .85, 1.15); used(S, id, t); return { text: name + ': ' + G.region(t).name + '. ' + done, fx: { groups: loc(S, t, f * T * z, mix), regions: [t] } }; } });
}
local('posters', 'Плакати', 'image', 'Плакати по таблата, стълбовете и витрините в един район. Най-евтиният начин хората да запомнят името ти. Колкото по-познато е то, толкова по-силно действат и рекламите.', 900, 170, 1.1, ALL, 5, 'За една нощ лицето ти е на всяко табло.');
local('transit', 'Реклама по спирки и автобуси', 'bus', 'Виждат я хората, които пътуват всеки ден: ученици, работещи, родители с деца. По-силна е в големите градове.', 2500, 430, 1.75, { youth: 1.4, families: 1.1, business: .7, public: 1.1, lost: 1, seniors: .8, regions: .4 }, 3, 'Който чака автобуса, вече познава лозунга ти.');
local('mailers', 'Брошури по пощенските кутии', 'mail', 'Брошура с програмата във всяка пощенска кутия. Четат я най-вече пенсионерите и хората в малките градове.', 1800, 330, 1.6, { seniors: 1.4, regions: 1.4, families: .9, public: .8, lost: .4, business: .4, youth: .1 }, 3, 'Програмата ти стигна до всяка пощенска кутия.');

A({ id: 'concert', name: 'Концерт на площада', cat: 'buy', icon: 'music', target: 'region', perWeek: 1, can: abroad,
  desc: 'Сцена, озвучаване и известна група, а между песните и няколко думи от теб. Скъпо, но хората идват и вдигат духа на твоите. Вторият концерт на същото място прави по-слабо впечатление.',
  cost: function (S, t) { return { money: Math.round((14000 + 1100 * seats(t)) / 500) * 500 }; },
  preview: function (S, t) { var z = k(S, 'concert', t); return { groups: loc(S, t, 3.8 * T * z, { youth: 1.4, lost: 1.2, families: 1.1, regions: 1, seniors: .7, public: .7, business: .5 }), ent: Math.round(30 * z) / 10, note: note(S, 'concert', t) }; },
  run: function (S, t) { var z = k(S, 'concert', t), f = z * G.range(S, .8, 1.2); used(S, 'concert', t); return { text: 'Концерт: ' + G.region(t).name + '. ' + (f > .8 ? 'Площадът пееше до полунощ.' : 'Дойдоха хора, но по-малко от очакваното.'), fx: { groups: loc(S, t, 3.8 * T * f, { youth: 1.4, lost: 1.2, families: 1.1, regions: 1, seniors: .7, public: .7, business: .5 }), regions: [t], ent: Math.round(30 * z) / 10 }, tone: 'up' }; } });

/* за цялата страна */
A({ id: 'paper', name: 'Вестник на партията', cat: 'buy', icon: 'newspaper', target: 'issue', perWeek: 1,
  desc: 'Половин милион броя с една водеща тема, раздадени в цялата страна. Действа, ако хората харесват позицията ти по темата.',
  cost: { money: 26000 },
  preview: function (S, t) { var s = {}; s[t] = .08; return { groups: paper(S, t, k(S, 'paper', t), true), sal: s, note: note(S, 'paper', t) }; },
  run: function (S, t) { var z = k(S, 'paper', t), s = {}; used(S, 'paper', t); s[t] = .08; return { text: 'Вестникът на партията излезе с тема „' + G.byId(G.ISSUES, t).name + '“.', fx: { groups: paper(S, t, z), sal: s } }; } });
function paper(S, t, z, known) { var o = {}, m = { seniors: 1.3, regions: 1.1, public: 1, families: .8, business: .7, lost: .4, youth: .2 }; for (var g in m) { var v = Math.round(1.6 * z * m[g] * G.Media.reson(S, g, t, known) * 100) / 100; if (v) o[g] = v; } return o; }
A({ id: 'caravan', name: 'Кампаниен автобус', cat: 'buy', icon: 'truck', target: 'none', desc: 'Автобус с твоите цветове обикаля малките градове седмица наред. Кандидатите ти говорят с хората, а ти имаш време за друго. Най-много веднъж на три седмици.',
  cost: { money: 34000 }, can: function (S) { var l = peek(S).bus; return l && S.week - l < 3 ? 'Автобусът още е на път. Пак може след ' + G.pl(3 - (S.week - l), 'седмица', 'седмици') + '.' : true; },
  preview: function (S) { return { groups: nat(1.25 * k(S, 'caravan', ''), { regions: 1.7, seniors: 1.2, families: .8, public: .6, lost: .7 }), ent: 2 }; },
  run: function (S) { var z = k(S, 'caravan', ''); used(S, 'caravan', ''); D(S).bus = S.week; return { text: 'Кампанийният автобус мина през десетки малки градове.', fx: { groups: nat(1.25 * z, { regions: 1.7, seniors: 1.2, families: .8, public: .6, lost: .7 }), ent: 2 }, tone: 'up' }; } });
A({ id: 'film', name: 'Предизборен филм', cat: 'buy', icon: 'film', target: 'none', desc: 'Половин час за теб и хората, заради които влезе в политиката, излъчен по телевизията. Прави се само веднъж в кампанията.',
  cost: { money: 72000 }, can: function (S) { return peek(S).n.film ? 'Филмът вече е излъчен.' : true; },
  preview: function () { return { groups: nat(2.2, ALL), trust: 1.5, ent: 4 }; },
  run: function (S) { used(S, 'film', ''); return { text: 'Предизборният филм беше излъчен. Мнозина го гледаха докрай.', fx: { groups: nat(2.2 * G.range(S, .85, 1.15), ALL), trust: 1.5, ent: 4 }, tone: 'up' }; } });
A({ id: 'callc', name: 'Телефонен център', cat: 'buy', icon: 'phone', target: 'none', perWeek: 1, desc: 'Оператори звънят на твоите избиратели и им напомнят да гласуват. Само през последните четири седмици, в районите със структура.',
  cost: { money: 24000 }, can: function (S) { return !G.Engine.isOfficial(S) ? 'Започва в последните четири седмици.' : !Object.keys(gotv(S)).length ? 'Нямаш структура в нито един район.' : true; },
  preview: function (S) { var n = Object.keys(gotv(S)).length; return 'Повече от твоите хора гласуват ' + G.v(G.pl(n, 'район', 'района')) + ' със структура.'; },
  run: function (S) { return { text: 'Телефонният център се обади на хиляди твои избиратели.', fx: { gotv: gotv(S) }, tone: 'up' }; } });
function gotv(S) { var o = {}, g = S.parties.me.org; for (var r in g) if (g[r] > 0) o[r] = 1.5; return o; }

/* пари срещу време и сили */
A({ id: 'crewup', name: 'Външен екип', cat: 'buy', icon: 'users', target: 'none', perWeek: 1, desc: 'Агенция поема графика, залите и пътуванията за една седмица. Получаваш още една единица време. Всяко следващо наемане е по-скъпо.',
  cost: function (S) { return { money: 14000 + 5000 * (peek(S).n.crewup || 0) }; },
  preview: function () { return 'Още една единица време тази седмица.'; },
  run: function (S) { used(S, 'crewup', ''); S.ap += 1; return { text: 'Външен екип пое графика. Имаш още една единица време.', fx: {}, tone: 'up' }; } });
A({ id: 'driver', name: 'Личен помощник и шофьор', cat: 'buy', icon: 'coffee', target: 'none', perWeek: 1, desc: 'Някой друг кара, носи багажа и отговаря на телефона, а ти почиваш между срещите.',
  cost: { money: 6000 }, can: function (S) { return S.energy >= 95 ? 'Енергията ти и без това е почти пълна.' : true; },
  preview: function () { return { energy: 12 }; }, run: function () { return { text: 'Помощникът и шофьорът ти спестиха много сили.', fx: { energy: 12 } }; } });

/* съвет: пълна каса, която не работи */
X.idle = function (S) { var left = S.weeks - S.week + 1, net = G.sum(G.Engine.income(S).map(function (r) { return r.v; })), keep = 25000 + 9000 * left; return S.week > 2 && S.money + Math.min(0, net) * left > keep ? Math.round((S.money + Math.min(0, net) * left - keep) / 1000) * 1000 : 0; };
})();
