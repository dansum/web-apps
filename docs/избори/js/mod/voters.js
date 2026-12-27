/* Живи избиратели: дванайсет измислени души, които играчът следи през цялата игра. Без DOM.
   Всеки гласува по истинския модел: полезността на партиите за неговата група и район, плюс собствени теми и личен избор,
   който зависи само от числото на играта. Затова се мести само от решенията, не от случайност. */
(function () {
'use strict';
var V = G.Voters = {}, R = G.RULES;
/* iss: лични теми [тема, накъде −2..2]; life: показател на държавата, който усеща; f: жена
   say: [нямаш позиция, съгласие, несъгласие] по първата тема; good/bad: животът при управление */
V.LIST = [
  { id: 'rosi', name: 'Роси', f: 1, age: 34, job: 'медицинска сестра', r: 15, g: 'public', iss: [['health', 2], ['edu', 1]], life: 'health', look: [0, 1, 3, 0],
    bio: 'Работи на смени в областната болница. Две колежки заминаха за Германия миналата година.', worry: 'Няма достатъчно сестри за нощните смени.',
    say: ['Още не съм чула какво мислите за болниците.', 'Искате силни държавни болници. И аз.', 'Ако парите отидат в частните болници, при нас няма да остане кой да работи.'], good: 'В отделението дойдоха две нови сестри.', bad: 'Пак съм сама на нощна смяна.' },
  { id: 'metodi', name: 'Методи', age: 67, job: 'пенсионер, бивш машинист', r: 5, g: 'seniors', iss: [['welfare', 2], ['health', 1.5]], life: 'infl', look: [1, 4, 6, 1],
    bio: 'Карал е влака Видин – София почти четиридесет години. Децата му живеят в София.', worry: 'Пенсията му не стига до края на месеца.',
    say: ['За пенсиите нищо не казвате. Забелязах го.', 'Помислили сте и за пенсиите. Това ми харесва.', 'Пак ще пестите от нас, а сметките растат.'], good: 'Цените вече не скачат. Остават ми и пари за внуците.', bad: 'Хлябът пак поскъпна, а пенсията е същата.' },
  { id: 'ani', name: 'Ани', f: 1, age: 19, job: 'студентка по биология', job2: 'биоложка в лаборатория', r: 23, g: 'youth', iss: [['green', 1.5], ['digital', 2]], life: 'edu', look: [0, 2, 1, 2],
    bio: 'През седмицата учи, а в събота и неделя работи в книжарница.', worry: 'Зимата въздухът в София е мръсен.',
    say: ['Няма ли да кажете нещо за природата?', 'Харесва ми, че искате по-чиста енергия.', 'Пак ли ще горим въглища? Аз искам чист въздух.'], good: 'В университета най-после ремонтираха лабораторията.', bad: 'Преподавателите ни напускат един по един.' },
  { id: 'georgi', name: 'Георги', age: 45, job: 'собственик на автосервиз', r: 27, g: 'business', iss: [['tax', 2], ['digital', 1.5]], life: 'growth', look: [1, 0, 2, 3],
    bio: 'Има четирима работници и двама чираци. С документите се занимава вечер, след работа.', worry: 'Дали ще има пари за заплатите следващия месец.',
    say: ['Какво ще правите с данъците? Още не сте казали.', 'Ниски и ясни данъци. Точно това ми трябва.', 'Ако ми вдигнете данъците, ще трябва да освободя човек.'], good: 'Имам толкова работа, че търся още един работник.', bad: 'Хората отлагат ремонтите. Работата намаля.' },
  { id: 'desi', name: 'Деси', f: 1, age: 38, job: 'касиерка, майка на две деца', r: 16, g: 'families', iss: [['edu', 1.5], ['welfare', 1]], life: 'infl', look: [2, 3, 2, 0],
    bio: 'Двамата с мъжа ѝ работят на различни смени, за да има кой да взема децата от училище.', worry: 'За малкия ѝ син няма място в занималнята.',
    say: ['А за училищата какво ще направите?', 'Повече пари за училището ще помогнат и на моите деца.', 'Искате избор между училища, а в квартала ни има само едно.'], good: 'Цените не скачат. Вече знам колко ще похарча за месеца.', bad: 'На касата хората връщат продукти, защото не им стигат парите.' },
  { id: 'stefan', name: 'Стефан', age: 52, job: 'зърнопроизводител', r: 8, g: 'regions', iss: [['local', 2], ['green', -1.5]], life: 'gap', look: [1, 5, 4, 1],
    bio: 'Обработва земята на баща си и на двайсет съседи. В селото му има само един магазин.', worry: 'Пътят до силоза е целият в дупки.',
    say: ['Излизате ли изобщо извън София? За селата не сте казали нищо.', 'Обещавате пари за нашия край. Ще следя дали ще дойдат.', 'Значи пак всичко отива в големите градове.'], good: 'Пътят до силоза вече е нов.', bad: 'Затвориха и последния магазин в съседното село.' },
  { id: 'elena', name: 'Елена', f: 1, age: 41, job: 'учителка по математика', r: 30, g: 'public', iss: [['edu', 2], ['digital', 1]], life: 'edu', look: [0, 6, 0, 2],
    bio: 'Класна е на 7. клас. Вечер проверява домашни и отговаря на родители.', worry: 'В класа ѝ има 28 деца и нито един помощник.',
    say: ['Чакам да чуя какво ще направите за училищата.', 'Повече пари за училищата. Чакам го от години.', 'Не искам училищата да се борят за ученици като магазини за клиенти.'], good: 'Вече имам помощник в часовете. Децата учат по-спокойно.', bad: 'Трима учители напуснаха и сега поемаме и техните часове.' },
  { id: 'vasko', name: 'Васко', age: 29, job: 'куриер', r: 3, g: 'lost', iss: [['justice', 2], ['order', 1]], life: 'inst', look: [2, 7, 3, 3],
    bio: 'Гласувал е само веднъж, преди много години. Сега чака дело в съда и не вярва на никоя партия.', worry: 'Законът не важи еднакво за всички.',
    say: ['И вие ли няма да кажете нищо за съда?', 'Ако наистина оправите съда, може и да гласувам.', 'Само малки промени в съда? Значи всичко ще си остане същото.'], good: 'Делото ми най-после приключи. Не вярвах, че ще стане.', bad: 'Делото ми се отложи за пети път.' },
  { id: 'iva', name: 'Ива', f: 1, age: 33, job: 'програмистка в Берлин', r: 32, g: 'diaspora', iss: [['justice', 2], ['digital', 2]], life: 'admin', look: [0, 1, 1, 4],
    bio: 'Замина преди девет години. Мисли да се върне и всяко лято гледа обяви за жилища в Пловдив.', worry: 'За един документ от България чака по два месеца.',
    say: ['А съдебната реформа? Още не сте казали какво ще правите.', 'Бърза съдебна реформа. Точно това чакам.', 'Ако съдът се променя толкова бавно, няма да се върна скоро.'], good: 'Подадох документ от телефона. Вече сериозно мисля да се върна.', bad: 'Пак искат удостоверение на хартия, с печат.' },
  { id: 'sabri', name: 'Сабри', age: 48, job: 'строител', r: 9, g: 'regions', iss: [['local', 2], ['welfare', 1]], life: 'gap', look: [1, 0, 6, 0],
    bio: 'Половината година работи в Белгия, другата половина си е у дома.', worry: 'Дъщеря му завършва, а работа в града няма.',
    say: ['Кажете нещо и за малките градове.', 'Щом ще има пари за нашия край, може да се отвори и работа тук.', 'Значи пари само за богатите области? А за нас?'], good: 'Отвориха цех в града. Тази година си останах у дома.', bad: 'Пак заминавам. Тук няма работа.' },
  { id: 'minka', name: 'Минка', f: 1, age: 78, job: 'пенсионерка на село', r: 12, g: 'seniors', iss: [['health', 2], ['order', 1.5]], life: 'health', look: [0, 8, 5, 1],
    bio: 'Живее сама с котка и пет кокошки. Личният лекар идва в селото само във вторник.', worry: 'Линейката стига до селото за четиридесет минути.',
    say: ['За лекарите на село нищо не казвате.', 'Щом мислите за болниците, ще ви изслушам.', 'Частна болница? С моята пенсия не мога да си я позволя.'], good: 'Лекарят вече идва и в петък.', bad: 'Лекарят спря да идва в селото.' },
  { id: 'kalo', name: 'Калоян', age: 24, job: 'барман и музикант', r: 1, g: 'youth', iss: [['order', -1.5], ['europe', 1.5]], life: 'growth', look: [2, 3, 0, 2],
    bio: 'Свири в група с двама приятели и пести за собствено студио.', worry: 'Наемът расте по-бързо от бакшиша.',
    say: ['Още не съм чул какво мислите за личните свободи.', 'Не искате да ни контролирате на всяка крачка. Харесва ми.', 'Повече полиция ли? Аз искам повече свобода, а не повече проверки.'], good: 'Заведенията са пълни, а ние свирим всеки петък.', bad: 'Барът намали смените. Студиото ще почака.' }
];
V.job = function (S, x) { return S.cycle > 1 && x.job2 || x.job; };
V.get = function (id) { return G.byId(V.LIST, id); };
function h32(s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h | 0; }
function luck(S, k) { return G.rnd({ rng: h32((S.seed || 1) + '|folk|' + k) }); }
/* Равномерен жребий между дванайсетте, за да не се окаже случайно, че почти никой не гласува */
function lot(S, id) { var v = luck(S, id + 'vote'), n = 0; V.LIST.forEach(function (y) { if (luck(S, y.id + 'vote') < v) n++; }); return (n + .5) / V.LIST.length; }
function gumbel(u) { return -Math.log(-Math.log(G.clamp(u, .04, .96))); }
/* Колко съвпадат темите: темите на групата, а личните тежат двойно */
function match(S, x, p) {
  var L = G.IDEALS[x.g], t = 0, w = 0; for (var i = 0; i < L.length; i++) { var id = G.ISSUE_IDS[i], a = L[i][0], k = L[i][1]; x.iss.forEach(function (q) { if (q[0] === id) { a = q[1]; k = Math.max(k, 1) * 2; } }); k *= S.salience[id];
    var v = p.issues[id] || 0; t += k * (1 - Math.abs(a - v) / 2 - (Math.abs(a) >= .5 ? .35 * Math.max(0, 1 - Math.abs(v)) : 0)); w += k; } return t / w;
}
/* Съставките на привличането към една партия, в точките на модела */
function parts(S, x, pid) {
  var p = S.parties[pid]; return { iss: R.ISSUE_K * p.issueWeight * match(S, x, p), trust: (p.trust - 50) * .09, seen: ((S.att[x.r][x.g] || {})[pid] || 0), org: (p.reg[x.r] || 0) + G.Model.orgPts(p, x.r),
    team: (p.unity - 60) * .03 + p.momentum + R.T * Math.log(.82 + .36 * p.ent / 100), base: p.base + (p.aff[x.g] || 0) + R.T * gumbel(luck(S, x.id + pid)) };
}
function total(o) { return o.iss + o.trust + o.seen + o.org + o.team + o.base; }
/* {top: най-близката партия, gap: колко точки ни делят (отрицателно = с нас), goes: ще гласува ли, mine} */
V.look = function (S, id) {
  var x = V.get(id), me = parts(S, x, 'me'), best = null, bu = -1e9; S.order.forEach(function (p) { if (p === 'me' || (G.Rivals && G.Rivals.isMerged && p !== 'oth' && G.Rivals.isMerged(S, p))) return; var u = total(parts(S, x, p)); if (u > bu) { bu = u; best = p; } });
  var g = G.byId(G.GROUPS, x.g), rg = G.region(x.r), turn = G.clamp(g.turn * rg.tk * S.turnoutMood + (S.mob[x.g] || 0) / 100, .04, .9), gap = bu - total(me);
  return { id: id, top: gap < 0 ? 'me' : best, rival: best, gap: gap, goes: lot(S, x.id) < turn + (gap < 0 ? .12 : 0), parts: me, near: Math.round(100 / (1 + Math.exp(gap / 14))) };
};
V.STATE = [['with', 'С теб'], ['close', 'Колебае се'], ['hear', 'Слуша те'], ['far', 'Далеч от теб']];
V.state = function (k) { return k.gap < 0 ? 0 : k.gap < 8 ? 1 : k.gap < 20 ? 2 : 3; };
function D(S) { return G.m(S, 'folk', { last: {}, hist: {}, diary: {} }); }
V.data = D;
function snap(S) { var o = {}; V.LIST.forEach(function (x) { var k = V.look(S, x.id); o[x.id] = { gap: k.gap, top: k.top, rival: k.rival, goes: k.goes, parts: k.parts }; }); return o; }
V.snap = snap;
/* Какво мисли по първата си тема */
V.says = function (S, id) { var x = V.get(id), q = x.iss[0], v = S.parties.me.issues[q[0]] || 0; var o = Math.abs(v) < .5 ? { k: 0, t: x.say[0] } : v * q[1] > 0 ? { k: 1, t: x.say[1] } : { k: -1, t: x.say[2] }, n = V.state(V.look(S, id)); if (n === 0 && o.k < 1) o.t += o.k ? ' За други неща обаче сте прави, затова съм с вас.' : ' Засега обаче съм с вас.'; if (n === 3 && o.k > 0) o.t += ' Засега обаче предпочитам друга партия.'; return o; };
var WHY = {
  iss: [['Позициите ви вече са по-близо до моите.', 'Това, което говорите напоследък, ми допада.'], ['Не ми харесва това, което говорите напоследък.', 'По важните за мен теми вече мислим различно.']],
  trust: [['Започвам да ви вярвам.', 'Личи си, че се държите почтено.'], ['Вече не ви вярвам както преди.', 'Говорите много, но ви вярвам все по-малко.']],
  seen: [['Напоследък ви виждам и ви чувам по-често.', 'Все повече хора около мен говорят за вас.', 'Вече знам кои сте и какво искате.', 'Съседите ми ви споменаха тази седмица.', 'Чух ви да говорите. Не беше скучно.', 'Не ви познавах, а сега слушам какво казвате.'], ['Отдавна не съм ви чувал нищо. Почти ви забравих.', 'Напоследък никъде ви няма.', 'Другите партии се чуват повече от вас.', 'Тази седмица никой не ви спомена.']],
  org: [['Вече имате хора и в нашия край.', 'Вашите хора минаха по нашата улица.'], ['Май затворихте клуба си тук.', 'Вече не виждам вашите хора наоколо.']],
  team: [['Личи си, че работите добре заедно.', 'Изглеждате като отбор, който върви напред.'], ['Помежду си не се разбирате, а искате да ви слушам.', 'Изглеждате уморени.']],
  rival: [['Разочаровах се от „{p}“.', 'Вече се колебая дали да подкрепя „{p}“.'], ['В „{p}“ разбират по-добре хората като мен.', 'Слушам все повече „{p}“.']]
};
/* Най-силната причина за промяната между две снимки */
V.reason = function (S, id, a, b) {
  var best = 'rival', top = (a.gap - b.gap) - (total(b.parts) - total(a.parts)), k; for (k in WHY) if (k !== 'rival') { var d = b.parts[k] - a.parts[k]; if (Math.abs(d) > Math.abs(top) && d * (a.gap - b.gap) > 0) { top = d; best = k; } }
  var up = a.gap > b.gap, L = WHY[best][up ? 0 : 1], t = L[Math.abs(h32(id + S.week + S.cycle)) % L.length]; if (V.get(id).f) t = t.replace('чувал', 'чувала'); return { k: best, up: up, t: (b.rival === 'oth' ? (up ? t.replace(/„\{p\}“/g, 'другите партии').replace(/^други/, 'Други') : t.replace(/„\{p\}“/g, 'другите партии')) : t.replace('{p}', S.parties[b.rival].name)).replace(/„„/g, '„').replace(/““/g, '“') };
};
/* Ако промяната идва главно от едно решение, човекът казва точно кое */
function decided(S, id, mv) { var q = ((D(S).dec || {})[id] || []).filter(function (x) { return x.d * mv > 0; }).sort(function (x, y) { return Math.abs(y.d) - Math.abs(x.d); })[0]; return q && Math.abs(q.d) > Math.abs(mv) * .45 ? { k: 'dec', t: (mv > 0 ? 'Харесва ми какво решихте за „' : 'Не ми харесва какво решихте за „') + q.h + '“.' } : null; }
function note(S, id, a, b) {
  var d = D(S), L = d.diary[id] = d.diary[id] || [], from = V.state(a), to = V.state(b), mv = a.gap - b.gap; if (from === to && Math.abs(mv) < 1.6) return null;
  var w = decided(S, id, mv) || V.reason(S, id, a, b), e = { c: S.cycle, w: S.week - 1, up: mv > 0 ? 1 : 0, k: w.k, t: w.t, s: from === to ? -1 : to }; L.unshift(e); if (L.length > 14) L.length = 14; return e;
}
V.week = function (S) {
  var d = D(S), now = snap(S), moved = []; if (S.week > 1 && d.c === S.cycle) V.LIST.forEach(function (x) { if (!d.last[x.id]) return; var e = note(S, x.id, d.last[x.id], now[x.id]); if (e) moved.push({ id: x.id, d: d.last[x.id].gap - now[x.id].gap, e: e }); });
  d.c = S.cycle; d.last = now; V.LIST.forEach(function (x) { var h = d.hist[x.id] = d.hist[x.id] || []; h.push([S.cycle, S.week, Math.round(100 / (1 + Math.exp(now[x.id].gap / 14)))]); if (h.length > 40) h.shift(); });
  d.dec = {}; moved.sort(function (a, b) { return Math.abs(b.d) - Math.abs(a.d); }); d.moved = moved.slice(0, 3).map(function (m) { return { id: m.id, up: m.d > 0, t: m.e.t }; });
};
G.on('newGame', V.week, 90); G.on('weekStart', function (S) { if (S.week > 1) V.week(S); }, 940);
V.count = function (S) { var n = [0, 0, 0, 0]; V.LIST.forEach(function (x) { n[V.state(V.look(S, x.id))]++; }); return n; };
/* Кой се премести от едно решение: до трима, най-силните */
V.moved = function (S, a) { var b = snap(S); return V.LIST.map(function (x) { return { id: x.id, d: Math.round((a[x.id].gap - b[x.id].gap) * 100) / 100 }; }).filter(function (m) { return Math.abs(m.d) >= .25; }).sort(function (p, q) { return Math.abs(q.d) - Math.abs(p.d); }).slice(0, 3); };
var choose0 = G.Events.choose;
G.Events.choose = function (S, it, i) { var a = S.phase === 'campaign' ? snap(S) : null, r = choose0(S, it, i); if (a && r && !r.error) { r.folk = V.moved(S, a); var d = D(S), h = (G.Events.text ? G.Events.text(S, G.Events.get(it.id).head, it.c) : G.Events.get(it.id).head).replace(/[„“]/g, ''); d.dec = d.dec || {}; r.folk.forEach(function (m) { (d.dec[m.id] = d.dec[m.id] || []).push({ d: m.d, h: h }); }); } return r; };
/* В управлението: животът спрямо началото на мандата */
V.life = function (S, id) { var x = V.get(id), v = S.m.government; if (!v || !v.start || !S.m.state) return null; var I = G.Government.ind(x.life), d = (S.m.state.ind[x.life] - v.start[x.life]) * (I.low ? -1 : 1), lim = I.d ? .3 : 2; return { ind: I, k: d > lim ? 1 : d < -lim ? -1 : 0, mood: v.appr ? v.appr[x.g] : 50, t: d > lim ? x.good : d < -lim ? x.bad : v.prom && v.prom.some(function (y) { var l = y.done === 'kept' && y.law && G.Government.law(y.law); return l && l.ind && l.ind[x.life]; }) ? 'Обещаното е направено. При мен промяната още е малка, но я има.' : 'Засега при мен всичко е както преди.' }; };

/* ---- Кое на какво влияе: тема → група → резултат ---- */
V.links = function (S) {
  var me = S.parties.me, out = [], gw = {}, W = 0; G.GROUPS.forEach(function (g) { var n = 0; G.REGIONS.forEach(function (r) { n += r.voters * r.mix[g.id] * G.clamp(g.turn * r.tk * S.turnoutMood + (S.mob[g.id] || 0) / 100, .04, .9); }); gw[g.id] = n; W += n; });
  G.GROUPS.forEach(function (g) { gw[g.id] = 100 * gw[g.id] / W; var L = G.IDEALS[g.id], s = 0; L.forEach(function (x, i) { s += x[1] * S.salience[G.ISSUE_IDS[i]]; });
    L.forEach(function (x, i) { var id = G.ISSUE_IDS[i], v = me.issues[id] || 0, f = 1 - Math.abs(x[0] - v) / 2; out.push({ i: id, g: g.id, w: 100 * x[1] * S.salience[id] / s, none: Math.abs(v) < .5, k: Math.abs(v) < .5 ? 0 : f >= .5 ? 1 : f < .25 ? -1 : 0, want: Math.abs(x[0]) < .5 ? 0 : x[0] > 0 ? 1 : -1, lvl: G.Learn.level(S, G.Learn.areaOf(id)) }); }); });
  return { list: out, weight: gw };
};
})();
