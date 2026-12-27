/* Животът на хората: редки събития с щаба, лидера и водачите на листи. Болест, мотивация, опит от чужбина, пенсия, смърт.
   Сцените минават през type:'people', kind:'life'. Данни: S.m.lives. Без DOM. */
(function () {
'use strict';
var P = G.People, E = G.Engine, L = G.Lives = {}, c = G.clamp, X = P._;
function D(S) { return G.m(S, 'lives', { t: 0, last: -2, seen: {}, dead: 0 }); }
L.data = D;
/* Възраст: стабилна за името; расте с годините в играта */
function h32(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); return (h ^ h >>> 13) >>> 0; }
L.year = function (S) { return G.Economy.year(S, 0); };
function base(x, kind) { var u = h32(x.name + kind) % 1000 / 1000; return kind === 'staff' ? Math.round(27 + 6 * (x.lvl - 1) * .8 + 26 * u * u + (x.tr === 'mentor' ? 10 : 0)) : kind === 'lead' ? Math.round(42 + 19 * u) : Math.round((x.a === 'c' ? 30 : 38) + 34 * u); }
L.age = function (S, x, kind) { return x.born ? L.year(S) - x.born : base(x, kind); };
function born(S, x, kind) { if (!x.born) x.born = L.year(S) - base(x, kind); }
L.leader = function (S) { var d = D(S); if (!d.lead) { d.lead = { name: S.parties.me.leader }; born(S, d.lead, 'lead'); } d.lead.name = S.parties.me.leader; return d.lead; };
L.leaderAge = function (S) { return L.age(S, L.leader(S), 'lead'); };
/* {n} име, {R} длъжност или район; [м|ж] според рода */
function say(t, x) { return t.replace(/\[([^|\]]*)\|([^\]]*)\]/g, function (m, a, b) { return x.f ? b : a; }).replace(/\{n\}/g, x.name).replace(/\{R\}/g, x.where || ''); }

/* ---- Текстове. Всеки се вижда най-много веднъж в една игра ---- */
var T = {
  s_ill: ['{n} припадна на стълбите пред щаба. Лекарите искат операция и няколко месеца възстановяване.', 'Изследванията на {n} не са добри. Лечението започва веднага и ще продължи с месеци.', '{n} счупи крак в планината. Ще е в гипс с месеци и не може да пътува.', '{n} кашля от седмици. Оказа се тежка пневмония, която се лекува дълго.', '{n} идва при теб с медицинско направление. „Сърцето ми иска почивка. Лекарят каза месеци, не дни.“', 'Лекарят е казал на {n} да спре работа заради болки в гърба. Възстановяването ще е дълго.'],
  s_down: ['{n} все по-често закъснява. „Вече не знам защо го правя“, казва ти на тръгване.', 'Майката на {n} е болна и някой трябва да е до нея. В щаба [той|тя] е само наполовина.', '{n} не е [виждал|виждала] децата си будни от две седмици. Умората [му|ѝ] вече личи и в работата.', '{n} прочете какво пишат за [него|нея] в мрежите. От вчера не отговаря на обаждания.', 'На {n} не [му|ѝ] харесва накъде върви партията. Мисли дали да не напусне.', '{n} работи без почивен ден от месец. Колегите [му|ѝ] започнаха да поправят грешките [му|ѝ].'],
  s_up: ['Непозната жена спря {n} на улицата и благодари за работата ви. Оттогава [той|тя] работи за двама.', '{n} вече е [дядо|баба]. Носи бонбони за целия щаб и три нови идеи.', '{n} се върна от кратка почивка и подреди за един ден работата за цяла седмица.', 'Млад доброволец каза на {n}, че е влязъл в политиката заради [него|нея]. Оттогава [той|тя] не спира.', '{n} отказа добре платена работа в частна фирма. „Тук ми е по-интересно“, казва.'],
  c_ill: ['{n}, водач на листата в район {R}, е в болница. Лечението ще продължи няколко месеца.', '{n} от район {R} се обади от болницата. Операцията е минала добре, но няма да може да обикаля с месеци.', 'Водачът на листата в район {R} пропусна три срещи. {n} призна, че се лекува и не може да обикаля.', '{n} катастрофира на път за среща в район {R}. Жив[|а] е, но възстановяването ще продължи месеци.'],
  c_down: ['{n}, водач в район {R}, спря да ходи по срещите. „Хората ме питат едно и също, а аз нямам отговор.“', 'В район {R} семейството на {n} не иска да чува повече за политика. Водачът на листата се колебае.', '{n} от район {R} не вярва, че листата [му|ѝ] ще вземе място. Обикаля все по-малко.'],
  c_up: ['{n} обикаля район {R} с велосипед и записва всяка дупка по пътя. Местните вече [го|я] чакат.', 'Бившите ученици на {n} сами организираха среща в район {R}. Оттогава [той|тя] обикаля с нови сили.', '{n} помогна на едно село в район {R} да си върне автобуса. Оттогава телефонът [му|ѝ] не спира.'],
  l_ill: ['Гласът ти изчезна по средата на реч. Лекарят казва да почиваш поне две-три седмици, иначе ще е по-лошо.', 'Стана ти лошо в колата между две срещи. Лекарят казва, че сърцето ти е преуморено.', 'Мислеше, че е настинка, а се оказа пневмония. Лекарят иска да останеш в болницата.'],
  l_down: ['Събуждаш се без сили. Вече повтаряш същата реч за десети път и думите не ти значат нищо.', 'Вкъщи те питат кога ще се прибереш за вечеря. Не знаеш какво да отговориш.', 'След поредната среща седиш в празната зала и се питаш дали някой те чу.'],
  l_up: ['Възрастен човек стисна ръката ти на пазара и каза: „Този път ще гласувам.“ Отдавна не ти е било толкова леко.', 'Намираш снимка от първата ви партийна среща. Тогава бяхте седем души, а днес сте много повече.', 'Първи свободен ден от седмици. Спиш до девет и се връщаш с ясна глава.'],
  s_ret: ['{n} е на {A} години и иска да се пенсионира. „Искам да имам време за внуците и за градината.“', '{n} е на {A} и подава молба за пенсия. Казва, че е време да дойде някой по-млад.', 'На {A} години {n} иска да спре. „Започнах, когато лепяхме плакатите с четка. Тази кампания ми е последната.“'],
  c_ret: ['{n}, водач на листата в район {R}, е на {A} години и се отказва от политиката. Иска да го съобщи без шум.', '{n} от район {R} навърши {A}. „Дадох каквото можах. Нека застане някой друг.“', '{n} е на {A} години и вече не иска да обикаля район {R}. Предлага да помогне при избора на нов водач.'],
  l_ret: ['Вече си на {A} години. Семейството ти иска да спреш, а в партията питат кой ще е следващият лидер.', 'Навърши {A}. Лекарят, семейството и най-старият ти приятел казват едно и също: време е да спреш.'],
  s_dead: ['Тази нощ почина {n}. Беше на {A} години. В щаба [го|я] обичаха.', 'Семейството на {n} се обади рано сутринта. [Починал|Починала] е в съня си, на {A} години.', '{n} почина след дълго боледуване, на {A} години. До последно е [питал|питала] как върви работата.'],
  c_dead: ['Почина {n}, водач на листата в район {R}. Беше на {A} години. Хората в района скърбят.', '{n} от район {R} почина внезапно на {A} години. Хората оставят цветя пред клуба ви.'],
  l_dead: ['Тази нощ почина {n}. Партията изгуби своя лидер на {A} години. Партийният съвет се събира, за да избере приемник.']
};
/* Добри практики: кого засяга, какъв ключ усилва и колко */
L.PRAX = [
  { id: 'calls', k: 'act.doors', m: 1.14, t: '{n} се върна от кампания в чужбина. Там доброволците посещават първо съседите си и записват какво ги тревожи.', name: 'съседи посещават съседи' },
  { id: 'gotv', k: 'act.gotv', m: 1.18, t: '{n} видя в друга страна как партия помага на възрастни хора да стигнат до секцията: кола, час и име на шофьора.', name: 'превоз до секцията' },
  { id: 'open', k: 'trust.gain', m: 1.12, t: '{n} разказва за партия в чужбина, която всяка вечер публикува за какво е дала пари.', name: 'разходите се виждат всяка вечер' },
  { id: 'small', k: 'income.donors', m: 1.18, t: '{n} носи пример от чужбина: много малки дарения и лично благодарствено писмо за всяко.', name: 'малки дарения с лично писмо' },
  { id: 'video', k: 'act.ads', m: 1.14, t: '{n} гледа в чужбина как снимат реклами с истински хора и без сценарий. Излизат по-евтино и ги гледат докрай.', name: 'реклами с истински хора' },
  { id: 'listen', k: 'act.meet', m: 1.14, t: '{n} беше на среща в чужбина, на която политикът мълча един час и само записваше. Залата остана до края.', name: 'срещи, на които първо се слуша' },
  { id: 'local', k: 'cost.org', m: .86, t: '{n} видя партийни клубове в чужбина, които делят помещение с читалище и библиотека. Наемът е наполовина.', name: 'клуб под един покрив с читалището' },
  { id: 'calm', k: 'event.loss', m: .86, t: '{n} се учи в чужбина как се отговаря на криза: първо факт, после извинение, накрая план.', name: 'план за отговор при криза' }
];
G.addMods(function (S, pid, key) { if (pid !== 'me') return; var d = S.m.lives, m = 1; if (!d) return; (d.prax || []).forEach(function (x) { var p = G.byId(L.PRAX, x.id); if (p && p.k === key && x.c >= S.cycle) m *= 1 + (p.m - 1) * x.q; }); if (key === 'energy.rest' && d.sick > 0) m *= .7; return m; });

/* ---- Кого засяга ---- */
var KIND = { s: 'staff', c: 'cand', l: 'lead' };
function find(S, it) { var p = P.data(S), o; if (it.w === 's') o = G.byId(p.staff, it.sid); else if (it.w === 'c') { o = p.cands[it.rid]; if (o && o.name !== it.name) o = null; } else o = L.leader(S); if (!o) return null; o = Object.create(o); o.where = it.w === 'c' ? G.region(it.rid).name : ''; return o; }
function raw(S, it) { return it.w === 's' ? G.byId(P.data(S).staff, it.sid) : it.w === 'c' ? P.data(S).cands[it.rid] : L.leader(S); }
function txt(S, it) { var x = find(S, it); return !x ? '' : say(it.k === 'prax' ? G.byId(L.PRAX, it.v).t : T[it.w + '_' + it.k][it.v], x).replace(/\{A\}/g, L.age(S, x, KIND[it.w])); }
/* Неизползван текст от този вид или -1 */
function fresh(S, key) { var d = D(S), L0 = T[key], a = []; L0.forEach(function (t, i) { if (!d.seen[key + i]) a.push(i); }); return a.length ? G.pick(S, a) : -1; }
function push(S, it) {
  var d = D(S), key = it.w + '_' + it.k; if (it.k === 'prax') { var a = L.PRAX.filter(function (p) { return !d.seen['p' + p.id]; }); if (!a.length) return false; it.v = G.pick(S, a).id; d.seen['p' + it.v] = 1; } else { it.v = fresh(S, key); if (it.v < 0) return false; d.seen[key + it.v] = 1; }
  it.type = 'people'; it.kind = 'life'; d.last = d.t; var x = raw(S, it); if (it.w === 'c') it.name = x.name; it.who = x.name; it.f = !!x.f; if (it.k === 'dead') d.dead++; E.push(S, it); return true;
}
var TITLE = { ill: ['Болест в екипа', 'heart-pulse'], down: ['Без желание за работа', 'battery-medium'], up: ['Нови сили', 'sparkles'], prax: ['Добра идея от чужбина', 'globe'], ret: ['Време за пенсия', 'sun'], dead: ['Загуба', 'heart'] }, LT = { ill: 'Тялото ти иска почивка', down: 'Умората ти личи', up: 'Отново имаш сили', prax: TITLE.prax[0], ret: 'Време ли е да спреш?', dead: 'Партията губи своя лидер' };
var scene0 = P.scene, ch0 = P.choices;
P.scene = function (S, it) { if (it.kind !== 'life') return scene0(S, it); var x = find(S, it), t = TITLE[it.k]; if (!x) return { title: 'Партията', icon: 'users', text: 'Темата вече не е актуална.' }; return { title: it.w === 'l' ? LT[it.k] : t[0], icon: t[1], text: txt(S, it), life: { name: it.who, f: it.f, lead: it.w === 'l' } }; };

/* ---- Помощни ---- */
function gov(S) { return S.phase === 'government'; }
function spirit(S, n, not) { P.data(S).staff.forEach(function (h) { if (h !== not) h.morale = c(h.morale + n, 0, 100); }); }
function time(S) { if (gov(S)) { var V = S.m.government; V.ap = Math.max(0, V.ap - 1); } else S.ap = Math.max(0, S.ap - 1); }
function candK(S, rid, k) { var x = P.data(S).cands[rid]; x.full = Math.round(x.full * 100) / 100; X.rescale(S, rid, k); }
/* Нов водач на мястото на стария: щабът избира най-добрия от местните */
function replace(S, rid) { var old = P.data(S).cands[rid], o = P.options(S, rid).filter(function (z) { return !old || z.name !== old.name && !P.where(S, z.id).length; }).sort(function (a, b) { return P.value(S, b) - P.value(S, a); })[0]; X.setCand(S, rid, null); if (!o) return ''; X.setCand(S, rid, X.mk(S, rid, o, 'local', .7)); return o.name; }
function newLead(S, rid) { var n = replace(S, rid); return n ? ' Новият водач на листата е ' + n + '.' : ' Листата засега е без водач.'; }
function weeks(S) { return G.int(S, 6, 12); }
L.awayText = function (h) { return h.away > 12 ? 'около ' + G.pl(Math.round(h.away / 4.3), 'месец', 'месеца') : 'още ' + G.pl(Math.ceil(h.away), 'седмица', 'седмици'); };

/* ---- Приемник на лидера ---- */
L.heirs = function (S) {
  var p = P.data(S), o = [], s = p.staff.filter(function (h) { return !h.away && L.age(S, h, 'staff') < 62; }).sort(function (a, b) { return b.lvl - a.lvl; })[0], cs = p.cands, best = null, r;
  for (r in cs) { var x = cs[r]; if (x.id !== 'leader' && x.src !== 'none' && x.a !== 'n' && !x.away && L.age(S, x, 'cand') < 62 && (!best || x.known + x.pop / 20 > best.x.known + best.x.pop / 20)) best = { x: x, r: +r }; }
  if (s) o.push({ id: 's', sid: s.id, name: s.name, f: s.f, age: L.age(S, s, 'staff'), about: 'Познава партията отвътре и умее да организира. Избирателите обаче още не ' + (s.f ? 'я' : 'го') + ' познават.', st: { org: 7, int: 5, deb: 4, cha: 3, sta: 5 } });
  if (best) o.push({ id: 'c', rid: best.r, name: best.x.name, f: best.x.f, age: L.age(S, best.x, 'cand'), about: 'Водач на листата в район ' + G.region(best.r).name + '. Хората ' + (best.x.f ? 'я' : 'го') + ' харесват, но щабът ще трябва да помага с организацията.', st: { cha: 7, deb: 5, org: 3, int: 5, sta: 4 } });
  var f = h32('dep' + S.seed + ':' + S.cycle) % 2 === 1, nm = X.nameAt(S, 77, f); o.push({ id: 'n', name: nm, f: f, age: 36, about: 'Дълго е ' + (f ? 'била заместничка' : 'бил заместник') + ' на лидера. Няма големи слабости, но и няма голям опит.', st: { cha: 5, deb: 5, org: 5, int: 6, sta: 6 } });
  return o;
};
/* Новият лидер носи своите сили и половината от наученото; върховете в дървото се губят срещу половината опит */
L.succeed = function (S, h) {
  var p = P.data(S), d = D(S), old = S.parties.me.leader, back = 0, lost = []; P.STATS.forEach(function (s) { var a = p.stats[s.id], b = h.st[s.id]; p.stats[s.id] = c(b + (a > b ? Math.floor((a - b) / 2) : 0), 1, 10); }); p.prac = {};
  P.SKILLS.forEach(function (k) { if (k.t < 3 || !p.skills[k.id]) return; delete p.skills[k.id]; back += Math.round(k.cost / 2); lost.push(k.name); }); S.xp += back;
  if (h.id === 's') { var x = G.byId(p.staff, h.sid); if (x) X.leave(S, x); } if (h.id === 'c' && p.cands[h.rid]) { /* новият лидер води и старата си листа */ X.setCand(S, h.rid, null); X.setCand(S, h.rid, X.mk(S, h.rid, Object.assign(P.leaderOpt(S), { name: h.name, f: h.f }), 'leader')); }
  S.parties.me.leader = h.name; p.bg = null; for (var r in p.cands) if (p.cands[r].id === 'leader') { p.cands[r].name = h.name; p.cands[r].f = h.f; }
  d.lead = { name: h.name, f: h.f, born: L.year(S) - h.age }; d.sick = 0; d.strain = 0; (d.past = d.past || []).push({ n: old, y: L.year(S) });
  E.log(S, 'star', 'Нов лидер на партията: ' + h.name + '.'); return h.name + ' е новият лидер и от днес играеш ' + (h.f ? 'като нея' : 'като него') + '. Партията помни основното, на което се е научила.' + (lost.length ? ' Губиш върховите умения (' + lost.join(', ') + '), но получаваш ' + back + ' опит.' : '');
};

/* ---- Избори ---- */
P.choices = function (S, it) {
  if (it.kind !== 'life') return ch0(S, it); var x = raw(S, it), o = [], w = it.w, d = D(S), me = S.parties.me, g = gov(S);
  function ch(label, desc, fx, go, dis, icon) { o.push({ label: label, desc: desc, fx: fx, go: go, dis: dis, icon: icon }); } function poor(n) { return S.money < n && 'В касата няма ' + G.eur(n) + '.'; } function m(a, b) { return it.f ? b : a; }
  if (!x || !find(S, it)) { o.push({ label: 'Продължи', desc: '', fx: null, go: function () { return ''; }, icon: 'arrow-right' }); return o; }
  var n = it.who, rid = it.rid;
  if (w === 's' && it.k === 'ill') {
    var pay = Math.round(x.pay * 4 / 100) * 100;
    ch('Пази мястото и плащай заплатата', 'Мястото стои празно, докато ' + 'се върне' + '. Останалите виждат как се отнасяш с хората си.', { unity: 2 }, function () { x.away = weeks(S); x.long = 1; x.sub = 0; spirit(S, 5, x); return n + ' започва лечение. Връща се след ' + G.pl(x.away, 'седмица', 'седмици') + '.'; }, false, 'heart');
    ch('Вземи временен заместник', 'Работата продължава, но на най-ниското ниво. Струва ' + G.eur(pay) + '.', { money: -pay, unity: 1 }, function () { x.away = weeks(S); x.long = 1; x.sub = 1; return 'Заместникът идва още утре. ' + n + ' се лекува и ще се върне след ' + G.pl(x.away, 'седмица', 'седмици') + '.'; }, poor(pay), 'user-plus');
    ch('Освободи ' + m('го', 'я'), 'Можеш веднага да търсиш друг човек. Останалите в щаба ще го запомнят.', { unity: -3, trust: -1 }, function () { X.leave(S, x); spirit(S, -9); return n + ' разбира в болницата, че вече няма работа. На другия ден в щаба почти не се говори.'; }, false, 'door-open');
  } else if (w === 's' && it.k === 'down') {
    ch('Дай ' + m('му', 'ѝ') + ' две седмици почивка', 'Мястото стои празно за малко, после духът се вдига.', null, function () { x.away = 2; x.sub = 0; x.morale = c(x.morale + 30, 0, 100); return n + ' изключва телефона. Връща се след две седмици с много по-добър дух.'; }, false, 'sun');
    ch('Поговорете на четири очи', 'Често помага, но не винаги. Отнема ти сили.', { energy: -10 }, function () { if (G.chance(S, .7)) { x.morale = c(x.morale + 18, 0, 100); return 'Говорите до късно. ' + n + ' остава с нови сили.'; } x.morale = c(x.morale - 5, 0, 100); return 'Разговорът не тръгна. ' + n + ' каза „добре“, но не звучеше добре.'; }, false, 'message-circle');
    ch('Остави нещата така', 'Може да мине и от само себе си.', null, function () { if (G.chance(S, .3)) { x.morale = c(x.morale + 6, 0, 100); return 'След няколко дни ' + n + ' отново се шегува с колегите. Мина от само себе си.'; } x.morale = c(x.morale - 22, 0, 100); return n + ' работи все по-малко. Духът ' + m('му', 'ѝ') + ' е ' + Math.round(x.morale) + ' от 100.'; }, false, 'hourglass');
  } else if (w === 's' && it.k === 'up') {
    ch('Дай ' + m('му', 'ѝ') + ' по-трудна задача', 'Трупа опит бързо.', null, function () { x.morale = c(x.morale + 14, 0, 100); x.xp += 6; return n + ' се справя с нещо, което никой не искаше да поеме. Опитът ' + m('му', 'ѝ') + ' расте.'; }, false, 'trending-up');
    ch('Нека вдъхнови останалите', 'Целият щаб печели по малко.', { unity: 1 }, function () { x.morale = c(x.morale + 8, 0, 100); spirit(S, 8, x); return 'На сутрешното събрание ' + n + ' разказва какво се случи. Духът на целия щаб се вдига.'; }, false, 'users');
  } else if (w === 'c' && it.k === 'ill') {
    ch('Нека остане водач и да се лекува', 'Листата губи част от силата си, но хората оценяват лоялността.', { trust: 1, unity: 1 }, function () { x.away = weeks(S); x.long = 1; candK(S, rid, .4); return 'Името на ' + n + ' остава първо. Срещите в района поемат доброволците.'; }, false, 'heart');
    ch('Избери друг водач', 'Щабът предлага друг местен човек. Няма време за пълна подготовка.', { unity: -1 }, function () { return n + ' се оттегля, за да се лекува.' + newLead(S, rid); }, false, 'refresh-cw');
    if (!g) ch('Обикаляй района вместо ' + m('него', 'нея'), 'Отнема време и сили, но листата почти не отслабва.', { energy: -12 }, function () { time(S); x.away = weeks(S); x.long = 1; candK(S, rid, .8); return 'Ти поемаш най-важните срещи в район ' + G.region(rid).name + '. Хората питат за ' + n + ' и ти носят писма за ' + m('него', 'нея') + '.'; }, S.ap < 1 && 'Тази седмица нямаш свободно време.', 'map-pinned');
  } else if (w === 'c' && it.k === 'down') {
    ch('Отиди при ' + m('него', 'нея'), 'Един разговор на място често помага.', { energy: -8 }, function () { if (G.chance(S, .75)) { candK(S, rid, 1); return 'Обикаляте заедно цял ден. ' + n + ' остава и утре има пет срещи.'; } candK(S, rid, .7); return n + ' те изслуша, но не се промени. Листата в района отслабва.'; }, false, 'message-circle');
    ch('Прати пари и хора', 'Струва ' + G.eur(4000) + '.', { money: -4000 }, function () { candK(S, rid, 1); return 'Двама души от щаба поемат графика. ' + n + ' отново има време за хората.'; }, poor(4000), 'coins');
    ch('Избери друг водач', 'Щабът предлага друг местен човек.', { unity: -2 }, function () { return n + ' не изглежда изненадан' + m('', 'а') + '.' + newLead(S, rid); }, false, 'refresh-cw');
  } else if (w === 'c' && it.k === 'up') {
    ch('Изпрати камера', 'Нека цялата страна го види. Струва ' + G.eur(2500) + '.', { money: -2500, trust: 1, ent: 2 }, function () { return 'Клипът от район ' + G.region(rid).name + ' обикаля страната.'; }, poor(2500), 'film');
    ch('Остави ' + m('го', 'я') + ' да работи', 'Листата в района става по-силна.', null, function () { x.full = Math.round((x.full + .35) * 100) / 100; candK(S, rid, x.src === 'staff' ? .8 : 1); return n + ' става още по-силен водач в район ' + G.region(rid).name + '.'; }, false, 'map-pinned');
  } else if (w === 'l' && it.k === 'ill') {
    ch('Послушай лекаря', g ? 'Това тримесечие ще имаш по-малко време.' : 'Три седмици ще имаш по-малко време. После си отново във форма.', { energy: 15 }, function () { d.sick = g ? 0 : 2; d.strain = 0; time(S); return 'Почиваш, а щабът работи по твоите бележки. ' + (g ? 'След месец се връщаш.' : 'Още две седмици времето ти ще е с 1 единица по-малко.'); }, false, 'bed');
    ch('Кажи открито за болестта', 'Хората ценят честността. И така ще имаш по-малко време.', { trust: 2, momentum: -.4 }, function () { d.sick = g ? 0 : 1; d.strain = 0; time(S); return 'Получаваш хиляди писма. Част от тях са от хора, които няма да гласуват за теб.'; }, false, 'mic');
    ch('Продължи, все едно нищо не е станало', 'Нищо не отлагаш. Болестта може да се върне по-тежка.', { energy: -25 }, function () { d.strain = (d.strain || 0) + 1; if (G.chance(S, .45)) { if (!g) d.sick = 4; time(S); G.fx.apply(S, { trust: -1 }); return 'Седмица по-късно си в болница и всички го знаят. Ще ти трябва повече време, отколкото лекарят поиска в началото.'; } return 'Този път здравето ти издържа.'; }, false, 'zap');
  } else if (w === 'l' && it.k === 'down') {
    ch('Вземи си свободен ден', 'Губиш малко време, но се връщаш с повече сили.', { energy: 25 }, function () { time(S); return 'Един ден без телефон. На сутринта речта отново звучи като твоя.'; }, false, 'sun');
    ch('Върни се при хората, с които започна', 'Срещаш се със старите членове на партията.', { energy: -8, unity: 3, ent: 3 }, function () { return 'Седите до полунощ в първия ви клуб. Някой помни защо започнахте.'; }, false, 'users');
    ch('Продължи по графика', 'Не губиш време, но умората остава.', { energy: -20, ent: -2 }, function () { return 'Срещата минава, но хората в залата виждат умората ти.'; }, false, 'hourglass');
  } else if (w === 'l' && it.k === 'up') {
    ch('Работи с нови сили', 'Повече енергия.', { energy: 30 }, function () { return 'Графикът е същият, но вече ти е по-леко.'; }, false, 'battery-charging');
    ch('Разкажи го на хората', 'Хората помнят личните истории.', { ent: 4, momentum: .3 }, function () { return 'Разказваш го на следващата среща, без да четеш. Залата утихва.'; }, false, 'mic');
  } else if (it.k === 'prax') {
    var q = G.byId(L.PRAX, it.v), add = function (k) { (d.prax = d.prax || []).push({ id: q.id, q: k, c: S.cycle + (g ? 1 : 0) }); }, till = g ? 'до края на следващата кампания' : 'до края на кампанията';
    ch('Въведете го навсякъде', 'Действа с пълна сила ' + till + '. Струва ' + G.eur(6000) + '.', { money: -6000, xp: 3 }, function () { add(1); return 'Новата практика („' + q.name + '“) вече работи в цялата партия ' + till + '.'; }, poor(6000), 'globe');
    ch('Опитайте на едно място', 'Действа наполовина, но е по-евтино. Струва ' + G.eur(1000) + '.', { money: -1000, xp: 5 }, function () { add(.5); return 'Първите резултати са добри. Останалите структури искат същото.'; }, poor(1000), 'map-pinned');
    ch('Сега не е моментът', 'Нищо не се променя.', null, function () { if (w === 's') x.morale = c(x.morale - 8, 0, 100); return n + ' прибира бележките си. „Може би следващия път.“'; }, false, 'x');
  } else if (w === 's' && it.k === 'ret') {
    ch('Изпрати ' + m('го', 'я') + ' с празник', 'Мястото се освобождава. Струва ' + G.eur(1500) + '.', { money: -1500, unity: 3 }, function () { X.leave(S, x); spirit(S, 6); return 'Целият щаб идва. ' + n + ' си тръгва с букет и с тефтера си.'; }, poor(1500), 'sun');
    ch('Помоли ' + m('го', 'я') + ' да обучи останалите', 'Мястото се освобождава, но щабът трупа опит. Струва ' + G.eur(3000) + '.', { money: -3000 }, function () { X.leave(S, x); P.data(S).staff.forEach(function (h) { h.xp += 3; }); return 'Две седмици ' + n + ' разказва всичко, което знае. Целият щаб трупа опит.'; }, poor(3000), 'graduation-cap');
    ch('Помоли ' + m('го', 'я') + ' да остане още малко', 'Може да се съгласи, но духът ' + m('му', 'ѝ') + ' ще падне.', null, function () { if (G.chance(S, .55)) { x.morale = c(x.morale - 10, 0, 100); return n + ' се съгласява да остане засега.'; } X.leave(S, x); return n + ' се усмихва и отказва. Утре вече няма да дойде.'; }, false, 'hourglass');
  } else if (w === 'c' && it.k === 'ret') {
    ch('Благодари ' + m('му', 'ѝ') + ' пред всички', 'Щабът избира нов водач на листата.', { trust: 1, unity: 1 }, function () { return 'Залата става на крака за ' + n + '.' + newLead(S, rid); }, false, 'heart-handshake');
    ch('Помоли ' + m('го', 'я') + ' за последни избори', 'Може да се съгласи.', { infl: -4 }, function () { if (G.chance(S, .5)) { x.noRet = 1; return n + ' се съгласява: „Но да е за последно.“'; } return n + ' отказва учтиво.' + newLead(S, rid); }, S.infl < 4 && 'Нужни са 4 точки влияние.', 'handshake');
  } else if (w === 'l' && (it.k === 'ret' || it.k === 'dead')) {
    L.heirs(S).forEach(function (h) { ch(h.name + ', ' + h.age + ' г.', h.about, it.k === 'dead' ? { unity: -5, trust: 1, ent: 4 } : { unity: -2, trust: 2 }, function () { var t = L.succeed(S, h); return it.k === 'dead' ? 'Партията се сбогува с ' + n + '. ' + t : 'Предаваш ръководството спокойно и навреме. ' + t; }, false, 'star'); });
    if (it.k === 'ret') ch('Още не е време', 'Оставаш лидер. С възрастта рискът за здравето расте.', { ent: 1 }, function () { d.stay = (d.stay || 0) + 1; return 'Оставаш начело. Семейството ти приема решението, макар и неохотно.'; }, false, 'x');
  } else if (it.k === 'dead') {
    var gone = function () { if (w === 's') { X.leave(S, x); return ''; } return newLead(S, rid); };
    ch('Спрете работа за два дни', 'Губиш време. Хората имат нужда да се сбогуват.', { unity: 5 }, function () { time(S); if (w === 's') spirit(S, 4, x); return 'Два дни няма срещи и съобщения. Всички сте на погребението.' + gone(); }, false, 'heart');
    ch('Помогнете на семейството', 'Партията поема разходите. Струва ' + G.eur(3000) + '.', { money: -3000, unity: 3 }, function () { return 'Правите го, без да го съобщавате. Семейството благодари с кратко писмо.' + gone(); }, poor(3000), 'hand-heart');
    ch('Продължете по графика', 'Не губиш време. Не всички ще го приемат.', { unity: -4, trust: -1 }, function () { spirit(S, -10, x); return 'Вечерта митингът започва с минута мълчание. Част от хората не идват.' + gone(); }, false, 'arrow-right');
  }
  return o;
};

/* ---- Кога се случва ---- */
/* В клас и в сценарий само със ситуации на автора такива събития няма */
L.on = function (S) { var sc = G.Meta && G.Meta.scenario(S), own = G.Editor && G.Editor.of(S); return !!S.m.people && !(sc && sc.cls && S.cycle === 1) && !(own && own.only && S.cycle === 1); };
L.pool = function (S) {
  var p = P.data(S), d = D(S), o = [], g = gov(S), la = L.leaderAge(S), old = function (a, from) { return c((a - from) / 12, .15, 1); };
  function add(it, w) { if (it.k === 'prax' ? L.PRAX.some(function (q) { return !d.seen['p' + q.id]; }) : T[it.w + '_' + it.k].some(function (t, i) { return !d.seen[it.w + '_' + it.k + i]; })) o.push([it, w]); }
  function mk(w, k, y) { return w === 's' ? { w: w, k: k, sid: y.id } : w === 'c' ? { w: w, k: k, rid: y } : { w: w, k: k }; }
  var st = p.staff.filter(function (h) { return !h.away; }), n = st.length || 1;
  st.forEach(function (h) { var a = L.age(S, h, 'staff'); add(mk('s', 'ill', h), 3 / n * (a > 50 ? 1.5 : 1)); add(mk('s', 'down', h), 3 / n * (h.morale < 50 ? 1.8 : 1)); add(mk('s', 'up', h), 3 / n); add(mk('s', 'prax', h), 2 / n); if (a >= 62) add(mk('s', 'ret', h), 3 / n * (g ? 1.5 : .7)); if (a >= 60 && d.dead < S.cycle) add(mk('s', 'dead', h), .7 / n * old(a, 58)); });
  var cs = P.LISTS.filter(function (r) { var x = p.cands[r]; return x && x.src !== 'none' && x.id !== 'leader' && x.name && !x.away && P.where(S, x.id).length === 1 && !p.staff.some(function (h) { return h.name === x.name; }); }), W = G.sum(cs.map(function (r) { return G.region(r).seats; })) || 1;
  cs.forEach(function (r) { var x = p.cands[r], a = L.age(S, x, 'cand'), z = G.region(r).seats / W; add(mk('c', 'ill', r), 2 * z); if (!g) { add(mk('c', 'down', r), 1.6 * z); add(mk('c', 'up', r), 1.8 * z); } add(mk('c', 'prax', r), 1.2 * z); if (a >= 64 && !x.noRet) add(mk('c', 'ret', r), 3 * z * (g ? 1.5 : .7)); if (a >= 62 && d.dead < S.cycle) add(mk('c', 'dead', r), 1.2 * z * old(a, 60)); });
  if (!(d.sick > 0)) add(mk('l', 'ill'), S.energy < 35 && !g ? 2.4 : 1); if (!g) add(mk('l', 'down'), S.energy < 45 ? 1.6 : .6); if (!g) add(mk('l', 'up'), 1); add(mk('l', 'prax'), 1);
  if (la >= 64 && (g || S.week <= 2)) add(mk('l', 'ret'), 1 + (la - 64) * .3); if (g && d.dead < S.cycle && (la >= 68 || d.strain > 1 && la >= 55)) add(mk('l', 'dead'), .25 + (la - 60) * .05 + .5 * (d.strain || 0));
  return o;
};
L.roll = function (S, chance, gap) { var d = D(S); if (!L.on(S) || d.t - d.last < gap || !G.chance(S, chance)) return false; var o = L.pool(S); if (!o.length) return false; return push(S, G.clone(G.weighted(S, o, function (x) { return x[1]; })[0])); };
L.force = function (S, it) { return push(S, it); }; L.texts = T;
/* Минава време: болните се връщат, понякога се пенсионират, много рядко умират */
function pass(S, n) {
  var p = P.data(S), d = D(S), ev = null; d.t += n; L.leader(S);
  p.staff.forEach(function (h) { born(S, h, 'staff'); if (!(h.away > 0)) return; h.away -= n; if (h.away > 0) return; var a = L.age(S, h, 'staff'), long = !!h.long; delete h.away; delete h.sub; delete h.long;
    if (!ev && L.on(S) && a >= 58 && long && d.dead < S.cycle && G.chance(S, .12)) { ev = { w: 's', k: 'dead', sid: h.id }; return; }
    h.morale = c(h.morale + 10, 0, 100); E.log(S, 'user-plus', h.name + ' отново е на работа.', 'up'); });
  P.LISTS.forEach(function (r) { var x = p.cands[r]; if (!x || x.src === 'none' || !x.name) return; born(S, x, 'cand'); if (!(x.away > 0)) return; x.away -= n; if (x.away > 0) return; delete x.away; X.rescale(S, r, 1); E.log(S, 'user-plus', x.name + ' отново обикаля район ' + G.region(r).name + '.', 'up'); });
  return ev && push(S, ev);
}
G.on('weekStart', function (S) {
  if (!S.m.people) return; var d = D(S); if (d.sick > 0 && S.week > 1) { d.sick--; S.ap = Math.max(1, S.ap - 1); E.log(S, 'bed', 'Лидерът още се възстановява. Тази седмица имаш с 1 единица време по-малко.', 'down'); }
  if (S.week === 1) d.sick = 0; if (S.week === 1 && S.cycle === 1) { pass(S, 0); return; }
  if (pass(S, 1) || S.week < 2 || S.queue.length > 3) return; L.roll(S, .12, 3);
}, 950);
var happen0 = G.Government.happen;
G.Government.happen = function (S, all) { happen0(S, all); var V = S.m.government; if (!S.m.people || V.stage !== 'play' || pass(S, 13)) return; if (S.queue.length < 2) L.roll(S, .2, 20); };
})();
