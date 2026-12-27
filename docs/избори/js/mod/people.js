/* Партия: лидер и умения, щаб, водачи на листи, вътрешни течения. Данни: S.m.people. Без DOM. */
(function () {
'use strict';
var P = G.People = {}, E = G.Engine, c = G.clamp;
function D(S) { return S.m.people; }
function gen(o, m, f) { return o.f ? f : m; }
P.data = D; P.gen = gen;

/* ---- Имена (съгласувани по род, без фамилиите на съперниците) ---- */
var MN = 'Александър Ангел Антон Атанас Валентин Венцислав Владимир Георги Даниел Димитър Добромир Емил Живко Захари Ивайло Илия Йордан Калин Красимир Любен Мартин Методи Милен Найден Огнян Павел Петко Радослав Росен Светослав Симеон Стефан Тихомир Филип Христо Цветан Явор Ясен Любомир Веселин Борислав'.split(' ');
var FN = 'Албена Анелия Боряна Весела Виолета Галина Гергана Десислава Диана Евгения Елена Жана Зорница Ива Илияна Йоана Камелия Катерина Лидия Лилия Магдалена Маргарита Милена Мирослава Надежда Невена Нели Петя Радостина Ралица Росица Светла Силвия Снежана Таня Теодора Христина Цвета Яна Веселина Биляна'.split(' ');
var LN = 'Балкански Бакалов Белчев Вълков Габровски Гайдаров Гочев Грънчаров Дамянов Дюлгеров Еленков Жеков Загорски Златев Казанджиев Калчев Каракашев Клисуров Кожухаров Колибаров Куюмджиев Манчев Маринчев Момчев Мутафов Налбантов Орловски Палазов Пашов Пенчев Разсолков Ралчев Русков Самоковлиев Сапунджиев Свещаров Сербезов Славчев Стоилов Тахчиев Узунов Фурнаджиев Харизанов Чакъров Юруков Ябълков Чорбаджиев'.split(' ');
function last(f, n) { return f ? (/ски$/.test(n) ? n.slice(0, -1) + 'а' : n + 'а') : n; }
function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h | 0; }
/* k-то име за тази игра: двойките не се повтарят */
function nameAt(S, k, f) { var fr = { rng: hash('n' + S.seed + ':' + S.cycle) }, L = G.shuffle(fr, LN), F = G.shuffle(fr, f ? FN : MN), l = k % L.length; return F[(k + Math.floor(k / L.length)) % F.length] + ' ' + last(f, L[l]); }

/* ---- Лидер ---- */
P.STATS = [
  { id: 'cha', name: 'Харизма', icon: 'star', about: 'По-силни митинги и срещи, чар в дебата.', grows: 'митинги, срещи, медии' },
  { id: 'deb', name: 'Дебат', icon: 'swords', about: 'Аргументи и атака в дебатите.', grows: 'дебати, срещи, медии' },
  { id: 'org', name: 'Организация', icon: 'network', about: 'По-евтини структури, по-силно обикаляне и извеждане на вота.', grows: 'структури, обикаляне, събрания' },
  { id: 'int', name: 'Почтеност', icon: 'shield-check', about: 'Доверието расте по-бързо, рискът от скандал расте по-бавно, а в дебата си по-спокоен.', grows: 'проверки, преговори и седмици без рискови ходове; рисковите ходове я свалят' },
  { id: 'sta', name: 'Издръжливост', icon: 'battery-charging', about: 'Повече енергия всяка седмица и повече спокойствие в дебата.', grows: 'обикаляне и почивка, преди да останеш без енергия' }
];
P.BACKGROUNDS = [
  { id: 'mayor', name: 'Кмет на малък град', icon: 'landmark', plus: 'Организация +2, симпатии в малките градове', minus: 'Дебат −1', st: { org: 2, deb: -1 }, fx: { groups: { regions: 1.5 } } },
  { id: 'press', name: 'Журналист', icon: 'newspaper', plus: 'Харизма +1, Дебат +2', minus: 'Организация −1, прагматиците в партията са недоволни', st: { cha: 1, deb: 2, org: -1 }, mood: { prag: -6 } },
  { id: 'judge', name: 'Съдия', icon: 'gavel', plus: 'Почтеност +2, Дебат +1, доверие +3', minus: 'Харизма −1', st: { int: 2, deb: 1, cha: -1 }, fx: { trust: 3 } },
  { id: 'firm', name: 'Предприемач', icon: 'briefcase', plus: 'Организация +1, 25 000 € в касата', minus: 'Почтеност −1, учителите и лекарите не са убедени', st: { org: 1, int: -1 }, fx: { money: 25000, groups: { business: 1.2, public: -1 } } },
  { id: 'teach', name: 'Учител', icon: 'graduation-cap', plus: 'Харизма +1, Почтеност +1, учителите и семействата слушат', minus: 'Бизнесът се съмнява, 5000 € по-малко', st: { cha: 1, int: 1 }, fx: { money: -5000, groups: { public: 1.2, families: .8, business: -1 } } },
  { id: 'sport', name: 'Спортист', icon: 'medal', plus: 'Издръжливост +2, Харизма +1', minus: 'Дебат −1', st: { sta: 2, cha: 1, deb: -1 }, fx: { groups: { youth: 1 } } }
];
P.setBackground = function (S, id) { var p = D(S), b = G.byId(P.BACKGROUNDS, id); if (!b || p.bg) return false; p.bg = id; for (var k in b.st) p.stats[k] = c(p.stats[k] + b.st[k], 1, 10); for (k in b.mood || {}) mood(S, k, b.mood[k]); G.fx.apply(S, b.fx, { src: 'people' }); E.log(S, b.icon, 'Биографията на лидера: ' + b.name.toLowerCase() + '.'); return true; };
/* От HARD нагоре всяко следващо ниво иска двойно повече упражнения */
P.HARD = 6;
P.need = function (v) { return (5 + v * 1.5) * (v >= P.HARD ? 2 : 1); };
P.practice = function (S, st, n) { var p = D(S); if (!p || p.stats[st] === undefined) return; p.prac[st] = (p.prac[st] || 0) + n;
  var nd = P.need(p.stats[st]); if (p.prac[st] >= nd && p.stats[st] < 10) { p.prac[st] -= nd; p.stats[st]++; E.log(S, 'trending-up', G.byId(P.STATS, st).name + ' на лидера вече е на ниво ' + p.stats[st] + '.', 'up'); }
  if (p.prac[st] <= -(5 + p.stats[st] * 1.5) && p.stats[st] > 1) { p.prac[st] = 0; p.stats[st]--; E.log(S, 'trending-down', G.byId(P.STATS, st).name + ' на лидера пада до ' + p.stats[st] + '.', 'down'); } };

P.BRANCHES = [
  { id: 'trib', name: 'Трибун', icon: 'megaphone', about: 'Площади, хора и сцена' }, { id: 'orga', name: 'Организатор', icon: 'network', about: 'Структури и доброволци' },
  { id: 'stra', name: 'Стратег', icon: 'compass', about: 'Данни, пари и дневен ред' }, { id: 'stat', name: 'Държавник', icon: 'landmark', about: 'Доверие, връзки и мир в партията' }];
/* req: всички нужни; any: поне едно; need: характеристика; ex: изключва; mods: множители; rule: ново правило; act: ново действие */
P.SKILLS = [
  { id: 'square', b: 'trib', t: 1, cost: 25, icon: 'megaphone', name: 'Глас на площада', mods: { 'act.rally': 1.15, 'debate.charm': 1.08 } },
  { id: 'reply', b: 'trib', t: 1, cost: 25, icon: 'zap', name: 'Бърз отговор', mods: { 'debate.argument': 1.12, 'debate.calm': 1.08 } },
  { id: 'story', b: 'trib', t: 2, cost: 35, icon: 'book-open', name: 'Истории с лица', req: ['square'], mods: { 'act.meet': 1.2, 'group.lost': 1.08 }, rule: 'Всяка среща с група вдига и ентусиазма с 1.' },
  { id: 'mic', b: 'trib', t: 2, cost: 40, icon: 'mic', name: 'Открит микрофон', req: ['reply'], act: 'pp_town', rule: 'Ново действие „Открит микрофон“: доверие и гласове в един район, с риск някой да те хване неподготвен.' },
  { id: 'tour', b: 'trib', t: 3, cost: 300, icon: 'bus', name: 'Голямата обиколка', any: ['story', 'mic'], act: 'pp_tour', rule: 'Ново действие „Голяма обиколка“: пет съседни района в една седмица.' },
  { id: 'tribune', b: 'trib', t: 4, cost: 450, icon: 'flame', name: 'Народен трибун', req: ['tour'], need: ['cha', 6], ex: 'calmv', mods: { 'act.rally': 1.25, 'debate.attack': 1.15, 'risk.gain': 1.2 }, rule: 'Първият митинг за седмицата дава инерция +0,5. Цена: рискът от скандал расте с 20% по-бързо.' },
  { id: 'calmv', b: 'trib', t: 4, cost: 450, icon: 'feather', name: 'Спокойният глас', req: ['tour'], need: ['deb', 6], ex: 'tribune', mods: { 'debate.calm': 1.25, 'trust.gain': 1.15, 'event.loss': .8, 'act.rally': .95 }, rule: 'Лошите новини удрят с 20% по-слабо. Цена: митингите са малко по-тихи.' },

  { id: 'coord', b: 'orga', t: 1, cost: 25, icon: 'network', name: 'Мрежа от координатори', mods: { 'cost.org': .82 } },
  { id: 'school', b: 'orga', t: 1, cost: 25, icon: 'door-open', name: 'Школа за доброволци', mods: { 'act.doors': 1.2, 'debate.stamina': 1.06 } },
  { id: 'card', b: 'orga', t: 2, cost: 35, icon: 'user-plus', name: 'Членска карта', req: ['coord'], mods: { 'income.members': 1.35 }, act: 'pp_recruit', rule: 'Ново действие „Членска кампания“: пари и ентусиазъм според структурите.' },
  { id: 'cadre', b: 'orga', t: 2, cost: 40, icon: 'graduation-cap', name: 'Кадрова школа', req: ['school'], rule: 'Щабът трупа опит с половина по-бързо, а за работа в щаба кандидатстват двама души повече.' },
  { id: 'lists', b: 'orga', t: 3, cost: 300, icon: 'list', name: 'Ранни списъци', any: ['card', 'cadre'], act: 'pp_early', mods: { 'act.gotv': 1.2 }, rule: 'Ново действие „Ранни списъци“: извеждаш вота и преди официалната кампания.' },
  { id: 'machine', b: 'orga', t: 4, cost: 450, icon: 'cog', name: 'Изборна машина', req: ['lists'], need: ['org', 6], ex: 'grass', mods: { 'act.gotv': 1.2, 'cost.field': .85, 'energy.rest': .92 }, rule: 'Издръжката на структурите пада наполовина. Цена: лидерът почива по-зле.' },
  { id: 'grass', b: 'orga', t: 4, cost: 450, icon: 'sprout', name: 'Движение отдолу', req: ['lists'], need: ['org', 6], ex: 'machine', mods: { 'income.donors': .85 }, rule: 'Всяка седмица районите със структура от ниво 2 нагоре печелят гласове сами. Цена: големите дарители се отдръпват (−15%).' },

  { id: 'numbers', b: 'stra', t: 1, cost: 25, icon: 'chart-line', name: 'Четене на проучвания', mods: { 'poll.error': .8, 'cost.poll': .8 } },
  { id: 'penny', b: 'stra', t: 1, cost: 25, icon: 'piggy-bank', name: 'Всяко евро два пъти', mods: { 'cost.media': .88, 'act.fund': 1.08 } },
  { id: 'focus', b: 'stra', t: 2, cost: 40, icon: 'target', name: 'Точен прицел', req: ['numbers'], act: 'pp_focus', rule: 'Ново действие „Прицел“: за две седмици една група печели 40% повече, другите 8% по-малко.' },
  { id: 'agenda', b: 'stra', t: 2, cost: 40, icon: 'newspaper', name: 'Собствен дневен ред', req: ['penny'], act: 'pp_agenda', rule: 'Ново действие „Смени темата“: с влияние решаваш за какво говори страната.' },
  { id: 'warroom', b: 'stra', t: 3, cost: 300, icon: 'siren', name: 'Щаб за бърза реакция', any: ['focus', 'agenda'], mods: { 'event.loss': .78, 'trust.loss': .85 }, rule: 'Кризите струват по-малко. При скандал с кандидат винаги имаш подготвен отговор.' },
  { id: 'bigpic', b: 'stra', t: 4, cost: 450, icon: 'hourglass', name: 'Голямата картина', req: ['warroom'], ex: 'clash', mods: { ap: 1.2, 'infl.gain': .7 }, rule: 'Още 1 единица време всяка седмица. Цена: по-малко влияние, защото не ходиш по приеми.' },
  { id: 'clash', b: 'stra', t: 4, cost: 450, icon: 'swords', name: 'Майстор на сблъсъка', req: ['warroom'], need: ['deb', 5], ex: 'bigpic', act: 'pp_contrast', mods: { 'debate.attack': 1.25 }, rule: 'Ново действие „Ясна разлика“: удряш съперник по делата му и прибираш част от хората му. Цена: отношенията се развалят.' },

  { id: 'phone', b: 'stat', t: 1, cost: 25, icon: 'phone', name: 'Дебел тефтер', mods: { 'infl.gain': 1.5 } },
  { id: 'clean', b: 'stat', t: 1, cost: 25, icon: 'file-text', name: 'Чисти сметки', mods: { 'risk.gain': .8, 'trust.gain': 1.08 }, act: 'pp_audit', rule: 'Ново действие „Отворени сметки“: сваля натрупания риск.' },
  { id: 'peace', b: 'stat', t: 2, cost: 35, icon: 'heart-handshake', name: 'Помирител', req: ['phone'], rule: 'Разговорите с теченията дават с половина повече, а отказаните искания болят наполовина.' },
  { id: 'expert', b: 'stat', t: 2, cost: 40, icon: 'lightbulb', name: 'Експертен съвет', req: ['clean'], act: 'pp_paper', rule: 'Ново действие „Експертен доклад“: превръща позиция по тема в гласове от хората, за които тя тежи.' },
  { id: 'summit', b: 'stat', t: 3, cost: 300, icon: 'handshake', name: 'Лидерски срещи', any: ['peace', 'expert'], act: 'pp_summit', rule: 'Ново действие „Среща на четири очи“: подобрява отношенията със съперник.' },
  { id: 'father', b: 'stat', t: 4, cost: 450, icon: 'users-round', name: 'Майстор на съгласието', req: ['summit'], ex: 'reformer', mods: { 'debate.attack': .85 }, rule: 'Теченията никога не се разцепват, а единството расте с 1 на седмица. Цена: атаките в дебата са по-меки.' },
  { id: 'reformer', b: 'stat', t: 4, cost: 450, icon: 'scale', name: 'Реформа без пазарлък', req: ['summit'], need: ['int', 6], ex: 'father', mods: { 'trust.gain': 1.2, 'group.lost': 1.2, 'group.diaspora': 1.2 }, rule: 'Разочарованите и чужбина те чуват с 20% повече. Цена веднага: отношения −10 с всички, прагматиците губят 15 точки настроение.' }
];
P.has = function (S, id) { var p = D(S); return !!(p && p.skills[id]); };
P.canSkill = function (S, id) {
  var k = G.byId(P.SKILLS, id), p = D(S), nm = function (x) { return '„' + G.byId(P.SKILLS, x).name + '“'; };
  if (p.skills[id]) return 'Вече го имаш.';
  if (k.ex && p.skills[k.ex]) return 'Избраният връх ' + nm(k.ex) + ' го изключва.';
  var miss = (k.req || []).filter(function (x) { return !p.skills[x]; }); if (miss.length) return 'Първо ' + miss.map(nm).join(' и ') + '.';
  if (k.any && !k.any.some(function (x) { return p.skills[x]; })) return 'Първо ' + k.any.map(nm).join(' или ') + '.';
  if (k.need && p.stats[k.need[0]] < k.need[1]) return 'Изисква ' + G.byId(P.STATS, k.need[0]).name.toLowerCase() + ' ' + k.need[1] + '.';
  if (S.xp < k.cost) return 'Не стигат ' + G.pl(k.cost - S.xp, 'точка опит', 'точки опит') + '.';
  return true;
};
P.buySkill = function (S, id) { var ok = P.canSkill(S, id), k = G.byId(P.SKILLS, id); if (ok !== true) return ok; S.xp -= k.cost; E.mark(S, 'other'); D(S).skills[id] = true; E.mark(S, 'lists');
  if (id === 'reformer') { var rel = {}; G.RIVALS.forEach(function (r) { rel[r.id] = -10; }); G.fx.apply(S, { rel: rel }); mood(S, 'prag', -15); }
  if (id === 'bigpic') { S.apMax++; S.ap++; }
  E.log(S, k.icon, 'Ново умение: ' + k.name + '.', 'up'); return true; };

/* ---- Щаб ---- */
P.ROLES = [
  { id: 'manager', name: 'Ръководител на кампанията', short: 'Ръководител', icon: 'clipboard-list', about: 'Държи графика. Ниво 5 дава още 1 единица време на седмица.', per: { 'act.rally': .02, 'act.doors': .02, 'act.meet': .02, 'xp.gain': .03 } },
  { id: 'spokes', name: 'Говорител', short: 'Говорител', icon: 'mic', about: 'Омекотява лошите новини.', per: { 'trust.loss': -.05, 'event.loss': -.04, 'debate.charm': .02 } },
  { id: 'finance', name: 'Финансист', short: 'Финансист', icon: 'coins', about: 'Повече дарения и по-евтини фактури.', per: { 'income.donors': .07, 'act.fund': .04, 'cost.media': -.015 } },
  { id: 'organizer', name: 'Организатор', short: 'Организатор', icon: 'network', about: 'Структури, доброволци, извеждане на вота.', per: { 'cost.org': -.035, 'act.doors': .035, 'act.gotv': .05 } },
  { id: 'digital', name: 'Дигитален стратег', short: 'Дигитален', icon: 'smartphone', about: 'Реклами и хора, които не гледат телевизия.', per: { 'act.ads': .05, 'group.youth': .025, 'group.diaspora': .025 } },
  { id: 'analyst', name: 'Анализатор', short: 'Анализатор', icon: 'bar-chart-3', about: 'По-точни проучвания и по-точни срещи.', per: { 'poll.error': -.06, 'act.meet': .025, 'group.families': .015 } },
  { id: 'lawyer', name: 'Юрист', short: 'Юрист', icon: 'scale', about: 'По-малък риск, повече проверки на хора, по-трудно ти взимат екипа.', per: { 'risk.gain': -.06, 'trust.loss': -.02 } }
];
P.TRAITS = {
  loyal: { m: 'лоялен', f: 'лоялна', plus: 'почти не напуска', minus: 'трупа опит по-бавно' },
  ambit: { m: 'амбициозен', f: 'амбициозна', plus: 'трупа опит двойно', minus: 'лесно приема чужда оферта' },
  chatty: { m: 'бъбрив', f: 'бъбрива', plus: 'носи влияние +1 на седмица', minus: 'изпуска вътрешни разговори' },
  past: { m: 'с минало', f: 'с минало', plus: 'работи за 30% по-малко', minus: 'може да влезе в новините' },
  work: { m: 'работохолик', f: 'работохоличка', plus: 'върши с 15% повече работа', minus: 'духът пада по-бързо' },
  star: { m: 'медийно лице', f: 'медийно лице', plus: 'инерция +0,1 на седмица', minus: 'скъпо струва, местните лидери ревнуват' },
  princ: { m: 'принципен', f: 'принципна', plus: 'идеалистите са спокойни', minus: 'напуска при висок риск от скандал' },
  soldier: { m: 'партиен войник', f: 'партиен войник', plus: 'единство +0,5 на седмица', minus: 'с 10% по-слаба работа' },
  mentor: { m: 'наставник', f: 'наставничка', plus: 'целият щаб расте по-бързо', minus: 'иска 25% повече' },
  hot: { m: 'избухлив', f: 'избухлива', plus: 'с 12% по-силна работа', minus: 'сваля духа на другите' }
};
var PAY = [0, 550, 1050, 1800, 2900, 4400];
P.fairPay = function (h) { return Math.round(PAY[h.lvl] * (h.tr === 'past' ? .7 : h.tr === 'mentor' ? 1.25 : h.tr === 'star' ? 1.2 : 1) / 50) * 50; };
/* Отсъстващият не работи, освен ако има временен заместник на ниво 1 */
P.staffAt = function (S, role) { var a = D(S).staff; for (var i = 0; i < a.length; i++) if (a[i].role === role) return a[i]; return null; };
P.lvlIn = function (h, role) { return h.away > 0 && h.role === role ? (h.sub ? 1 : 0) : h.main === role ? h.lvl : h.sec === role ? Math.max(1, h.lvl - 1) : 1; };
P.power = function (h) { return P.lvlIn(h, h.role) * (.7 + .4 * h.morale / 100) * (h.tr === 'work' ? 1.15 : h.tr === 'hot' ? 1.12 : h.tr === 'soldier' ? .9 : 1); };
P.roleLvl = function (S, role) { var h = P.staffAt(S, role); return h ? P.lvlIn(h, role) : 0; };
P.payroll = function (S) { return G.sum(D(S).staff.map(function (h) { return h.pay; })); };
function newPerson(S) {
  var p = D(S), f = G.chance(S, .5), i = p.uid++, main = G.weighted(S, P.ROLES, function (r) { return P.staffAt(S, r.id) ? 1 : 2.4; }).id;
  var late = c(S.week / S.weeks, 0, 1), h = { id: 'h' + i, f: f, name: '', main: main, sec: G.pick(S, P.ROLES.filter(function (r) { return r.id !== main; })).id,
    lvl: G.weighted(S, [1, 2, 3, 4, 5], function (l) { return [.16, .3, .3, .16 + .1 * late, .07 + .06 * late][l - 1]; }), tr: G.pick(S, Object.keys(P.TRAITS)), hid: G.chance(S, .5), xp: 0, till: S.week + 1 };
  do h.name = G.pick(S, f ? FN : MN) + ' ' + last(f, G.pick(S, LN)); while (p.staff.concat(p.market).some(function (x) { return x.name === h.name; }));
  h.pay = Math.round(P.fairPay(h) * G.range(S, .92, 1.12) / 50) * 50; return h;
}
function market(S) { var p = D(S), n = P.has(S, 'cadre') ? 7 : 5; p.market = p.market.filter(function (h) { return h.till >= S.week && h.till <= S.week + 1; }); while (p.market.length < n) p.market.push(newPerson(S)); }
P.hire = function (S, id, role) {
  var p = D(S), h = G.byId(p.market, id); if (!h) return 'Вече прие друга работа.'; role = role || h.main;
  if (P.staffAt(S, role)) return 'Мястото е заето.'; if (S.money < h.pay) return 'Няма пари за първата седмица.';
  p.market.splice(p.market.indexOf(h), 1); h.role = role; h.since = S.week; h.morale = 70; h.wk = 0; delete h.till; p.staff.push(h); G.fx.apply(S, { money: -h.pay }, { src: 'staff' });
  if (h.tr === 'star' && !h.hid) mood(S, 'local', -3);
  E.log(S, 'user-plus', h.name + ' влиза в щаба: ' + G.byId(P.ROLES, role).name.toLowerCase() + '.', 'up'); return true;
};
/* Какво струва уволнението: обезщетение две седмици, дух, възможен скандал */
P.fireFx = function (h) { return { money: -h.pay * 2, unity: h.lvl >= 4 ? -2 : -1, risk: h.tr === 'chatty' || h.tr === 'past' ? 6 : h.morale < 40 ? 4 : 0 }; };
P.fire = function (S, id) { var p = D(S), h = G.byId(p.staff, id); if (!h) return; G.fx.apply(S, P.fireFx(h), { src: 'staff' }); leave(S, h); p.staff.forEach(function (x) { x.morale = c(x.morale - 6, 0, 100); }); E.log(S, 'user-minus', h.name + ' напуска щаба по твое решение.', 'down'); };
function leave(S, h) { var a = D(S).staff, i = a.indexOf(h); if (i >= 0) a.splice(i, 1); }
P.move = function (S, id, role) { var p = D(S), h = G.byId(p.staff, id), o = P.staffAt(S, role); if (!h || h.role === role) return; if (o) { o.role = h.role; o.morale = c(o.morale - 4, 0, 100); } h.role = role; h.morale = c(h.morale - (h.main === role ? 0 : 4), 0, 100); };
P.canBonus = function (S) { var p = D(S); return !p.staff.length ? 'Щабът е празен.' : S.week - (p.bonus || -9) < 3 ? 'Премии се дават най-много веднъж на три седмици.' : S.money < P.payroll(S) ? 'Няма пари за премии.' : true; };
P.bonus = function (S) { var ok = P.canBonus(S); if (ok !== true) return ok; var p = D(S); p.bonus = S.week; G.fx.apply(S, { money: -P.payroll(S) }, { src: 'staff' }); p.staff.forEach(function (h) { h.morale = c(h.morale + 14, 0, 100); }); E.log(S, 'hand-coins', 'Премии за целия щаб.', 'up'); return true; };
P.raise = function (S, id, yes) { var h = G.byId(D(S).staff, id); if (!h || !h.ask) return; if (yes) { h.pay = h.ask.pay; h.morale = c(h.morale + 12, 0, 100); } else h.morale = c(h.morale - 14, 0, 100); delete h.ask; };

/* ---- Водачи на листи ---- */
var JOBS = [
  ['a', 'бивш кмет', 'бивша кметица', ['regions', 'seniors']], ['a', 'собственик на хотел', 'собственичка на хотел', ['business', 'families']], ['a', 'водещ в местна телевизия', 'водеща в местна телевизия', ['seniors', 'families']],
  ['a', 'треньор на местния отбор', 'треньорка на местния отбор', ['youth', 'families']], ['a', 'строителен предприемач', 'строителна предприемачка', ['business', 'regions']], ['a', 'популярен готвач', 'популярна готвачка', ['families', 'lost']],
  ['b', 'лекар в областната болница', 'лекарка в областната болница', ['public', 'seniors']], ['b', 'директор на училище', 'директорка на училище', ['public', 'families']], ['b', 'инженер', 'инженерка', ['business', 'families']],
  ['b', 'адвокат по граждански дела', 'адвокатка по граждански дела', ['business', 'lost']], ['b', 'фармацевт', 'фармацевтка', ['seniors', 'public']], ['b', 'софтуерен разработчик', 'софтуерна разработчичка', ['youth', 'business']], ['b', 'еколог', 'еколожка', ['youth', 'public']],
  ['c', 'общински съветник', 'общинска съветничка', ['regions', 'seniors']], ['c', 'координатор на партията', 'координаторка на партията', ['families', 'regions']], ['c', 'читалищен секретар', 'читалищна секретарка', ['seniors', 'regions']],
  ['c', 'земеделски производител', 'земеделска производителка', ['regions', 'business']], ['c', 'синдикалист', 'синдикалистка', ['public', 'lost']], ['c', 'кмет на село', 'кметица на село', ['regions', 'lost']]];
var NJOBS = [['олимпийски медалист', 'олимпийска медалистка', ['youth', 'families']], ['водещ на сутрешен блок', 'водеща на сутрешен блок', ['seniors', 'families']], ['професор по право', 'професорка по право', ['public', 'business']], ['бивш служебен министър', 'бивша служебна министърка', ['business', 'seniors']], ['театрален актьор', 'театрална актриса', ['lost', 'public']]];
P.ARCH = { a: { name: 'Местна звезда', icon: 'star' }, b: { name: 'Уважаван специалист', icon: 'award' }, c: { name: 'Човек на партията', icon: 'users' }, n: { name: 'Национална фигура', icon: 'crown' }, l: { name: 'Лидерът', icon: 'flag' }, x: { name: 'Служебен кандидат', icon: 'user' } };
P.RISKS = ['стари дългове към общината', 'поръчки към фирма на роднина', 'преписана дипломна работа', 'строеж без разрешение', 'обидни постове отпреди години', 'неподадена декларация за имущество'];
P.SEV = ['', 'дребен', 'сериозен', 'тежък'];
var cache = {}, ckey = '';
P.groupFit = function (rid, gs) { var m = G.region(rid).mix; return G.sum(gs.map(function (g) { return m[g] || 0; })); };
function ptsOf(rid, o) { return Math.round((-.3 + .13 * o.known + .19 * o.pop + .05 * o.integrity + (P.groupFit(rid, o.g) - .3) * .9) * 100) / 100; }
/* Имената за района: една и съща тройка през целия цикъл (не се пази в S) */
P.options = function (S, rid) {
  var key = S.seed + ':' + S.cycle; if (key !== ckey) { cache = {}; ckey = key; } if (cache[rid]) return cache[rid];
  var R = G.region(rid), fr = { rng: hash('c' + key + ':' + rid) }, i = function (a, b) { return G.int(fr, a, b); };
  return cache[rid] = ['a', 'b', 'c'].map(function (a, n) {
    var js = JOBS.filter(function (j) { return j[0] === a; }), j = G.weighted(fr, js, function (x) { return Math.pow(P.groupFit(rid, x[3]), 1.5); }), f = G.chance(fr, .5);
    var o = { id: S.cycle + '-' + rid + '-' + a, a: a, f: f, name: nameAt(S, (rid - 1) * 3 + n, f), job: j[f ? 2 : 1], g: j[3] };
    if (a === 'a') { o.known = i(4, 5); o.pop = i(3, 5); o.integrity = i(1, 4); o.loyal = i(1, 3); }
    if (a === 'b') { o.known = i(2, 3); o.pop = i(2, 4); o.integrity = i(3, 5); o.loyal = i(2, 4); }
    if (a === 'c') { o.known = i(1, 3); o.pop = i(2, 3); o.integrity = i(2, 4); o.loyal = i(4, 5); }
    o.fac = a === 'a' ? (G.chance(fr, .7) ? 'prag' : 'local') : a === 'b' ? (G.chance(fr, .75) ? 'ideal' : 'prag') : 'local';
    o.risk = G.chance(fr, [0, .7, .45, .3, .18, .08][o.integrity]) ? { sev: G.weighted(fr, [1, 2, 3], function (s) { return [.45, .37, .18][s - 1]; }), k: i(0, P.RISKS.length - 1) } : null;
    o.price = Math.round((a === 'a' ? 2600 + 700 * o.pop : a === 'b' ? 900 + 550 * o.pop : 500 + 250 * o.pop) * (.7 + R.seats / 16) / 100) * 100; o.pts = ptsOf(rid, o); return o;
  });
};
P.nationals = function (S) { var key = S.seed + ':' + S.cycle; if (key !== ckey) { cache = {}; ckey = key; } if (cache.n) return cache.n;
  var fr = { rng: hash('nat' + key) };
  return cache.n = NJOBS.map(function (j, n) { var f = G.chance(fr, .5), o = { id: S.cycle + '-n-' + n, a: 'n', f: f, name: nameAt(S, 100 + n, f), job: j[f ? 1 : 0], g: j[2], known: 5, pop: G.int(fr, 4, 5), integrity: G.int(fr, 2, 5), loyal: G.int(fr, 1, 3), fac: G.chance(fr, .5) ? 'ideal' : 'prag', price: 12000, infl: 6 };
    o.risk = G.chance(fr, .5 - .08 * o.integrity) ? { sev: G.int(fr, 1, 3), k: G.int(fr, 0, 5) } : null; o.pts = Math.round((1.2 + .15 * o.pop + .04 * o.integrity) * 100) / 100; return o; }); };
P.where = function (S, id) { var cs = D(S).cands, o = []; for (var r in cs) if (cs[r].id === id) o.push(+r); return o; };
P.leaderOpt = function (S) { var p = D(S); return { id: 'leader', a: 'l', f: false, name: S.parties.me.leader, job: 'лидер на партията', g: [], known: 5, pop: c(Math.round(p.stats.cha / 2 + .5), 1, 5), integrity: c(Math.round(p.stats.int / 2), 1, 5), loyal: 5, fac: null, risk: null, price: 0, pts: Math.round((.5 + .15 * p.stats.cha) * 100) / 100 }; };
P.LISTS = G.REGIONS.filter(function (r) { return r.seats; }).map(function (r) { return r.id; });
P.deadline = function (S) { return S.weeks - G.RULES.OFFICIAL_WEEKS; };
P.listsOpen = function (S) { return S.phase === 'campaign' && S.week <= P.deadline(S); };
P.checked = function (S, o) { return o.a === 'l' || !!D(S).chk[o.id]; };
function burn(S, x) { var p = D(S); (p.burnt = p.burnt || {})[x.id] = 1; }
function setCand(S, rid, o) {
  var p = D(S), reg = S.parties.me.reg, old = p.cands[rid];
  if (old) reg[rid] = Math.round(((reg[rid] || 0) - old.pts) * 100) / 100; delete p.cands[rid];
  if (o) { p.cands[rid] = o; reg[rid] = Math.round(((reg[rid] || 0) + o.pts) * 100) / 100; }
  if (!reg[rid]) delete reg[rid];
  if (old && old.id !== (o && o.id)) { var left = P.where(S, old.id); left.forEach(function (r) { rescale(S, r, 1); }); }
}
function rescale(S, rid, k) { var x = D(S).cands[rid], reg = S.parties.me.reg, n = Math.round(x.full * k * 100) / 100; reg[rid] = Math.round(((reg[rid] || 0) + n - x.pts) * 100) / 100; x.pts = n; }
P.canPick = function (S, rid, o) {
  var cur = D(S).cands[rid], at = P.where(S, o.id);
  if (!P.listsOpen(S)) return 'Листите вече са регистрирани.'; if ((D(S).burnt || {})[o.id]) return 'Свален е заради скандал. Няма връщане до края на кампанията.'; if (cur && cur.id === o.id && cur.src !== 'staff') return 'Вече води листата тук.';
  if ((o.a === 'n' || o.a === 'l') && at.length >= 2) return 'Законът позволява най-много два района.';
  if (S.money < pickPrice(S, o)) return 'Няма достатъчно пари.'; if ((o.infl || 0) > S.infl && !at.length) return 'Няма достатъчно влияние.'; return true;
};
function pickPrice(S, o) { return o.a === 'n' && P.where(S, o.id).length ? Math.round(o.price / 2) : o.price; }
P.pickPrice = pickPrice;
/* Избор на водач. Национална фигура или лидерът в два района: по 65% от силата във всеки. */
P.pick = function (S, rid, id) {
  var p = D(S), o = P.options(S, rid).concat(P.nationals(S), [P.leaderOpt(S)]).filter(function (x) { return x.id === id; })[0], ok = o ? P.canPick(S, rid, o) : 'Няма такъв кандидат.'; if (ok !== true) return ok;
  var at = P.where(S, id), old = p.cands[rid], fx = { money: -pickPrice(S, o) }; if (o.infl && !at.length) fx.infl = -o.infl;
  if (old && old.src !== 'staff') { fx.unity = -1; mood(S, old.fac, -4); }
  G.fx.apply(S, fx, { src: 'lists' }); setCand(S, rid, mk(S, rid, o, o.a === 'n' ? 'nat' : o.a === 'l' ? 'leader' : 'local', at.length ? .65 : 1));
  if (at.length) at.forEach(function (r) { rescale(S, r, .65); });
  if (o.a === 'n') { mood(S, 'local', -4); G.fx.apply(S, { momentum: .3 }); } else if (o.fac) mood(S, o.fac, 1.2);
  E.log(S, 'user-check', G.region(rid).name + ': ' + o.name + ' води листата.'); return true;
};
/* В S.m.people.cands: pop е 0–100 (ползва се и за преференциите), known/integrity/loyal са 1–5 */
function mk(S, rid, o, src, k) { var x = { id: o.id, a: o.a, f: o.f, name: o.name, job: o.job, g: o.g.slice(), known: o.known, pop: o.pop * 20, integrity: o.integrity, loyal: o.loyal, fac: o.fac, src: src, risk: o.risk ? { sev: o.risk.sev, k: o.risk.k } : null, full: o.pts, w: S.week }; x.pts = Math.round(o.pts * (k || 1) * 100) / 100; return x; }
/* „Остави на щаба“: безплатно, без подготовка — 45% от силата и без седмичен принос */
P.fill = function (S, ids) { var n = 0; if (!P.listsOpen(S)) return 0; (ids || P.LISTS).forEach(function (rid) { if (D(S).cands[rid]) return; var os = P.options(S, rid).filter(function (x) { return !(D(S).burnt || {})[x.id]; }), o = G.weighted(S, os, function (x) { return x.a === 'c' ? 6 : x.a === 'b' ? 3 : 1; }); setCand(S, rid, mk(S, rid, o, 'staff', .45)); n++; }); if (n) E.log(S, 'list', 'Щабът попълни ' + G.pl(n, 'листа', 'листи') + ' с наличните хора.'); return n; };
P.empty = function (S) { var cs = D(S).cands; return P.LISTS.filter(function (r) { return !cs[r]; }); };
P.checkPrice = function (S) { return 1300 - 150 * P.roleLvl(S, 'lawyer'); };
P.checksLeft = function (S) { var p = D(S); return Math.max(0, 2 + P.roleLvl(S, 'lawyer') - (p.chkW === S.week ? p.chkN : 0)); };
P.canCheck = function (S) { return S.phase !== 'campaign' ? 'Само в кампанията.' : !P.checksLeft(S) ? 'Няма повече проверки тази седмица.' : S.money < P.checkPrice(S) ? 'Няма пари за проверка.' : true; };
P.check = function (S, o) { var ok = P.canCheck(S), p = D(S); if (ok !== true) return ok; if (p.chkW !== S.week) { p.chkW = S.week; p.chkN = 0; } p.chkN++; G.fx.apply(S, { money: -P.checkPrice(S) }, { src: 'lists' }); p.chk[o.id] = 1; P.practice(S, 'int', .3); return true; };
/* Да признаеш проблема преди другите: дребна цена, няма скандал */
P.discloseFx = function (x) { return { trust: x.risk.sev === 3 ? -2 : -1, xp: 2 }; };
P.disclose = function (S, rid) { var x = D(S).cands[rid]; if (!x || !x.risk || !P.checked(S, x)) return false; G.fx.apply(S, P.discloseFx(x)); x.full = Math.round((x.full - .1 * x.risk.sev) * 100) / 100; rescale(S, rid, x.src === 'staff' ? .45 : P.where(S, x.id).length > 1 ? .65 : 1); E.log(S, 'message-circle', x.name + ' разказва публично за ' + P.RISKS[x.risk.k] + '. Темата се изчерпва за ден.'); x.risk = null; mood(S, 'ideal', 2); return true; };
P.listStats = function (S) { var cs = D(S).cands, o = { filled: 0, none: 0, staff: 0, pts: 0, unchecked: 0, bad: 0, fac: { ideal: 0, prag: 0, local: 0 }, nat: 0, integ: 0 }, w = 0; P.LISTS.forEach(function (r) { var x = cs[r], s = G.region(r).seats; w += s; if (!x) return; o.pts += x.pts * s; if (x.src === 'none') { o.none++; return; } o.filled++; if (x.src === 'staff') o.staff++; if (x.src === 'nat') o.nat++; if (x.src === 'leader') o.leader = 1; if (x.fac) o.fac[x.fac]++; o.integ += x.integrity; if (!P.checked(S, x)) o.unchecked++; else if (x.risk) o.bad++; }); o.pts /= w; o.integ = o.filled ? o.integ / o.filled : 0; return o; };

/* ---- Течения ---- */
P.FACTIONS = [
  { id: 'ideal', name: 'Идеалистите', icon: 'sparkles', about: 'Дойдоха заради каузата. Искат чисти хора, ясна програма и нула рискови ходове.', high: 'доверието расте с 10% по-бързо', low: 'доверието расте с 15% по-бавно', keys: { 'trust.gain': 1 } },
  { id: 'prag', name: 'Прагматиците', icon: 'briefcase', about: 'Искат резултат: проучвания нагоре, пълна каса и съюзници.', high: '10% повече дарения', low: '15% по-малко дарения', keys: { 'income.donors': 1, 'act.fund': 1 } },
  { id: 'local', name: 'Местните лидери', icon: 'map-pinned', about: 'Държат структурите. Искат свои хора в листите и внимание извън София.', high: 'обикалянето и извеждането на вота са с 10% по-силни', low: 'обикалянето и извеждането на вота са с 15% по-слаби', keys: { 'act.doors': 1, 'act.gotv': 1 } }];
P.fac = function (S, id) { return G.byId(D(S).factions, id); };
function mood(S, id, n) { var f = id && P.fac(S, id); if (f) f.mood = c(f.mood + n, 0, 100); }
P.mood = mood;
function mem(S, k, n) { var m = D(S).mem; m[k] = c((m[k] || 0) + n, -8, 8); }
/* Причините за настроението: [[текст, точки]]. Настроението се движи към 50 + сбора. */
P.why = function (S, id) {
  var p = D(S), me = S.parties.me, m = p.mem, L = P.listStats(S), fill = L.filled / 31, o = [], k, n = 0; function add(t, v) { v = Math.round(v); if (v) o.push([t, v]); }
  if (id === 'ideal') {
    add('Доверие в партията', (me.trust - 55) * .5); add('Риск от скандал', -S.risk * .35); add('Рискови ходове', -(m.dark || 0) * 7); add('Почтеност на лидера', (p.stats.int - 5) * 3);
    for (k in me.issues) if (Math.abs(me.issues[k]) >= 1) n++; add(n < 4 ? 'Неясна програма' : 'Ясна програма', c((n - 4) * 2.5, -8, 8)); add('Почтеност на листите', (L.integ - 3) * 14 * fill); add('Скандали с наши хора', -(m.scandal || 0) * 6); add('Вечери с дарители', -(m.fund || 0) * 1.5);
    if (p.staff.some(function (h) { return h.tr === 'princ' && !h.hid; })) add('Принципен човек в щаба', 3);
  } else if (id === 'prag') {
    var q = S.polls && S.polls[0]; if (q && q.s) add('Проучвания', c((q.s.me - 7) * 1.6, -12, 16)); add('Инерция', me.momentum * 3); add('Каса', c((S.money - 40000) / 5000, -8, 8)); add('Среща с дарители', (m.fund || 0) * 1.5); add('Преговори с други партии', (m.dipl || 0) * 2.5);
    var x = Math.max(Math.abs(me.pos[0]), Math.abs(me.pos[1])); add('Крайни позиции', -Math.max(0, x - 9) * 1.5); for (k in me.issues) if (Math.abs(me.issues[k]) >= 2) n++; add('Твърди обещания', -Math.max(0, n - 2) * 2.5); add(p.staff.length < 3 ? 'Празен щаб' : 'Работещ щаб', c((p.staff.length - 3) * 2.5, -8, 8));
  } else {
    var t = 0; for (k in me.org) t += me.org[k]; add(t < 20 ? 'Малко структури' : 'Силни структури', c((t / 31 - .65) * 12, -8, 14)); add('Свои хора в листите', (L.fac.local / 31 - .25 * fill) * 34); add('Национални фигури отгоре', -L.nat * 4); if (L.leader) add('Лидерът взе тяхно място', -2); add('Работа на терен', (m.field || 0) * 1.6); add('Пари за медии вместо за клубове', -(m.media || 0) * 1.5);
    if (p.staff.some(function (h) { return h.tr === 'star' && !h.hid; })) add('Медийно лице в щаба', -4);
  }
  var pc = S.m.rivals && S.m.rivals.pacts ? Object.keys(S.m.rivals.pacts).filter(function (z) { return S.m.rivals.pacts[z]; }).length : 0; if (pc && id !== 'local') add('Споразумения със съперници', id === 'prag' ? 4 * pc : -4 * pc);
  return o;
};
P.target = function (S, id) { return c(50 + G.sum(P.why(S, id).map(function (x) { return x[1]; })), 5, 95); };
/* Искания: { id, fac, text(d), make(S)->данни|null, ok(S,d), prog(S,d) } */
function orgSum(S) { var t = 0, o = S.parties.me.org; for (var k in o) t += o[k]; return t; }
P.DEMANDS = [
  { id: 'clean3', fac: 'ideal', text: function () { return 'Нито един рисков ход до срока.'; }, make: function (S) { return { n: D(S).cnt.dark || 0 }; }, ok: function (S, d, end) { return end && (D(S).cnt.dark || 0) <= d.n; }, bad: function (S, d) { return (D(S).cnt.dark || 0) > d.n; }, prog: function (S, d) { return 'спазено досега'; } },
  { id: 'vet', fac: 'ideal', text: function (d) { return 'Провери миналото на поне ' + d.n + ' наши кандидати.'; }, make: function (S) { var L = P.listStats(S); return P.listsOpen(S) && L.unchecked >= 4 ? { n: L.filled - L.unchecked + 4 } : null; }, ok: function (S, d) { var L = P.listStats(S); return L.filled - L.unchecked >= d.n; }, prog: function (S, d) { var L = P.listStats(S); return (L.filled - L.unchecked) + ' от ' + d.n; } },
  { id: 'trust', fac: 'ideal', text: function (d) { return 'Вдигни доверието до ' + d.n + '.'; }, make: function (S) { var t = Math.round(S.parties.me.trust); return t < 80 ? { n: t + 4 } : null; }, ok: function (S, d) { return S.parties.me.trust >= d.n; }, prog: function (S, d) { return Math.round(S.parties.me.trust) + ' от ' + d.n; } },
  { id: 'cash', fac: 'prag', text: function (d) { return 'Дръж в касата поне ' + G.eur(d.n) + '.'; }, make: function (S) { return { n: Math.round((Math.max(S.money, 15000) + 20000) / 5000) * 5000 }; }, ok: function (S, d) { return S.money >= d.n; }, prog: function (S, d) { return G.eur(S.money) + ' от ' + G.eur(d.n); } },
  { id: 'crew', fac: 'prag', text: function (d) { return 'Поне ' + (d.n === 1 ? 'един човек' : d.n + ' души') + ' в щаба с ниво 3 или повече.'; }, make: function (S) { var n = D(S).staff.filter(function (h) { return h.lvl >= 3; }).length; return n < 6 ? { n: n + 1 } : null; }, ok: function (S, d) { return D(S).staff.filter(function (h) { return h.lvl >= 3; }).length >= d.n; }, prog: function (S, d) { return D(S).staff.filter(function (h) { return h.lvl >= 3; }).length + ' от ' + d.n; } },
  { id: 'fund2', fac: 'prag', text: function (d) { return 'Организирай 2 вечери за дарители.'; }, make: function (S) { return { n: (D(S).cnt.fund || 0) + 2 }; }, ok: function (S, d) { return (D(S).cnt.fund || 0) >= d.n; }, prog: function (S, d) { return c(2 - d.n + (D(S).cnt.fund || 0), 0, 2) + ' от 2'; } },
  { id: 'org3', fac: 'local', text: function () { return 'Вдигни структурите с общо 3 нива.'; }, make: function (S) { return { n: orgSum(S) + 3 }; }, ok: function (S, d) { return orgSum(S) >= d.n; }, prog: function (S, d) { return c(3 - d.n + orgSum(S), 0, 3) + ' от 3'; } },
  { id: 'heads', fac: 'local', text: function (d) { return 'Поне ' + d.n + ' листи, водени от хора на местните лидери.'; }, make: function (S) { var n = P.listStats(S).fac.local; return P.listsOpen(S) && P.deadline(S) - S.week >= 2 && n < 18 ? { n: n + 3 } : null; }, ok: function (S, d) { return P.listStats(S).fac.local >= d.n; }, prog: function (S, d) { return P.listStats(S).fac.local + ' от ' + d.n; } },
  { id: 'small', fac: 'local', text: function () { return 'Три теренни действия в райони с до 5 места.'; }, make: function (S) { return { n: (D(S).cnt.small || 0) + 3 }; }, ok: function (S, d) { return (D(S).cnt.small || 0) >= d.n; }, prog: function (S, d) { return c(3 - d.n + (D(S).cnt.small || 0), 0, 3) + ' от 3'; } }];
P.demandText = function (d) { return G.byId(P.DEMANDS, d.t).text(d); }; P.demandProg = function (S, d) { return G.byId(P.DEMANDS, d.t).prog(S, d); };
P.demandHit = function (S, st) { return Math.round((st === 'new' ? 7 : 16) * (P.has(S, 'peace') ? .5 : 1)); };
P.answer = function (S, fid, yes) { var f = P.fac(S, fid), d = f.dem; if (!d || d.st !== 'new') return; if (yes) { d.st = 'on'; mood(S, fid, 3); } else { mood(S, fid, -P.demandHit(S, 'new')); f.dem = null; } };
function newDemand(S) {
  var p = D(S), act = p.factions.filter(function (f) { return f.dem; }); if (act.length || S.week < 4 || S.week - (p.demW || 0) < 4 || S.week > S.weeks - 2 || !G.chance(S, .7)) return;
  var f = G.weighted(S, p.factions, function (f) { return f.infl * (120 - f.mood); }), o = G.shuffle(S, P.DEMANDS.filter(function (x) { return x.fac === f.id; }));
  for (var i = 0; i < o.length; i++) { var d = o[i].make(S); if (d && !o[i].ok(S, d)) { d.t = o[i].id; d.st = 'new'; d.due = Math.min(S.week + 3, S.weeks); f.dem = d; p.demW = S.week; E.log(S, G.byId(P.FACTIONS, f.id).icon, G.byId(P.FACTIONS, f.id).name + ' искат: „' + P.demandText(d).replace(/\.$/, '') + '“.'); return; } }
}
function lc(t) { return t.charAt(0).toLowerCase() + t.slice(1); }
function demands(S) { D(S).factions.forEach(function (f) { var d = f.dem, T, nm = G.byId(P.FACTIONS, f.id).name; if (!d) return; T = G.byId(P.DEMANDS, d.t);
  if (d.st === 'new') { if (S.week > (d.seen = d.seen || S.week)) { E.log(S, 'message-square-x', nm + ' не получиха отговор и го приемат за отказ.', 'down'); P.answer(S, f.id, false); } return; }
  var end = S.week >= d.due; if (T.bad && T.bad(S, d) || end && !T.ok(S, d, end)) { mood(S, f.id, -P.demandHit(S, 'on')); G.fx.apply(S, { unity: -3 }); E.log(S, 'x', nm + ': обещанието към тях не е изпълнено.', 'down'); f.dem = null; }
  else if (T.ok(S, d, end)) { mood(S, f.id, 20); G.fx.apply(S, { unity: 3, ent: 3, xp: 6 }); E.log(S, 'check', nm + ': обещанието е изпълнено.', 'up'); f.dem = null; } }); }
/* Отстъпки извън разговорите. kind: post | word | fund */
P.APPEASE = {
  post: { name: 'Дай им пост в ръководството', icon: 'armchair', about: 'Настроение +16, тежестта им расте. Другите две течения губят по 5.', cost: { infl: 8 }, can: function (S, f) { return S.week - (f.postW || -9) < 4 ? 'Наскоро получиха пост.' : S.infl < 8 ? 'Нужни са 8 точки влияние.' : true; }, run: function (S, f) { f.postW = S.week; G.fx.apply(S, { infl: -8 }); D(S).factions.forEach(function (x) { mood(S, x.id, x === f ? 16 : -5); }); shiftInfl(S, f.id, 5); } },
  word: { name: 'Отстъпи им в програмата', icon: 'file-pen', about: '', can: function (S, f) { return S.week - (f.wordW || -9) < 4 ? 'Наскоро вече смени позиция.' : concede(S, f.id) ? true : 'Няма какво повече да отстъпиш.'; }, run: function (S, f) { var w = concede(S, f.id), st = {}; st[w.i] = w.v; f.wordW = S.week; G.fx.apply(S, { stance: st, trust: -2, momentum: -.4 }); mood(S, f.id, 13); } },
  fund: { name: 'Пари за тяхна кауза', icon: 'hand-coins', about: 'Настроение +9, без друга следа.', can: function (S) { return S.money < 9000 ? 'Няма пари.' : true; }, run: function (S, f) { G.fx.apply(S, { money: -9000 }, { src: 'factions' }); mood(S, f.id, 9 / (1 + (f.paid || 0) * .4)); f.paid = (f.paid || 0) + 1; } }
};
function concede(S, id) { var is = S.parties.me.issues; if (id === 'ideal') return is.justice < 2 ? { i: 'justice', v: Math.min(2, is.justice + 1) } : null; if (id === 'local') return is.local < 2 ? { i: 'local', v: Math.min(2, is.local + 1) } : null;
  var best = null; for (var k in is) if (Math.abs(is[k]) > 1 && (!best || Math.abs(is[k]) > Math.abs(is[best]))) best = k; return best ? { i: best, v: is[best] - (is[best] > 0 ? 1 : -1) } : null; }
P.concede = concede;
P.appease = function (S, fid, kind) { var f = P.fac(S, fid), a = P.APPEASE[kind], ok = a.can(S, f); if (ok !== true) return ok; a.run(S, f); E.log(S, a.icon, G.byId(P.FACTIONS, fid).name + ': ' + ({ post: 'получават пост в ръководството', word: 'отстъпваме им по програмата', fund: 'даваме пари за тяхна кауза' })[kind] + '.'); return true; };
function shiftInfl(S, id, n) { var fs = D(S).factions; fs.forEach(function (f) { f.infl = Math.max(8, f.infl + (f.id === id ? n : -n / 2)); }); var t = G.sum(fs.map(function (f) { return f.infl; })); fs.forEach(function (f) { f.infl = Math.round(f.infl * 1000 / t) / 10; }); }
P.split = function (S, fid) {
  var p = D(S), me = S.parties.me, f = P.fac(S, fid), n = 0, or = {}, F = G.byId(P.FACTIONS, fid);
  P.LISTS.forEach(function (r) { var x = p.cands[r]; if (x && x.fac === fid && x.loyal <= 3 && G.chance(S, .6)) { setCand(S, r, null); if (!P.listsOpen(S)) setCand(S, r, service(S, r)); n++; } });
  if (fid === 'local') P.LISTS.forEach(function (r) { if (me.org[r] > 0 && G.chance(S, .4)) or[r] = -1; });
  G.fx.apply(S, { unity: -16, trust: -4, momentum: -2, ent: fid === 'ideal' ? -12 : -6, org: or, money: fid === 'prag' ? -Math.round(Math.max(0, S.money) * .2) : 0 }); shiftInfl(S, fid, -Math.max(0, f.infl - 10)); f.mood = 48; f.dem = null; f.ult = 0; p.splits = (p.splits || 0) + 1;
  E.log(S, 'split', F.name + ' напускат с пресконференция. ' + (n ? 'С тях си тръгват ' + G.pl(n, 'водач на листа', 'водачи на листи') + '.' : ''), 'down'); return n;
};
function service(S, rid) { return { id: 'x' + rid, a: 'x', f: false, name: 'Служебен кандидат', job: 'записан в последния час', g: [], known: 0, pop: 12, integrity: 3, loyal: 3, fac: null, src: 'none', risk: null, full: -.5, pts: -.5, w: S.week }; }

/* ---- Модификатори ---- */
var LEAD = { 'act.rally': ['cha', .02], 'act.meet': ['cha', .02], 'debate.charm': ['cha', .05], 'debate.argument': ['deb', .05], 'debate.attack': ['deb', .05], 'debate.calm': ['int', .04], 'debate.stamina': ['sta', .05], 'cost.org': ['org', -.015], 'act.doors': ['org', .02], 'act.gotv': ['org', .025], 'trust.gain': ['int', .025], 'risk.gain': ['int', -.03], 'energy.rest': ['sta', .045] };
P.leadMods = function (S, st) { var o = [], v = D(S).stats[st]; for (var k in LEAD) if (LEAD[k][0] === st) o.push([k, 1 + LEAD[k][1] * (v - 4)]); return o; };
P.staffMods = function (h) { var r = G.byId(P.ROLES, h.role), o = [], w = P.power(h); for (var k in r.per) o.push([k, 1 + r.per[k] * w]); if (h.role === 'manager' && P.lvlIn(h, 'manager') >= 5) o.push(['ap', 1.2]); return o; };
G.addMods(function (S, pid, key) {
  if (pid !== 'me') return; var p = S.m.people; if (!p) return; var m = 1, i, k, h, r;
  if (LEAD[key]) m *= 1 + LEAD[key][1] * (p.stats[LEAD[key][0]] - 4);
  for (i = 0; i < P.SKILLS.length; i++) { k = P.SKILLS[i]; if (k.mods && k.mods[key] && p.skills[k.id]) m *= k.mods[key]; }
  for (i = 0; i < p.staff.length; i++) { h = p.staff[i]; r = G.byId(P.ROLES, h.role); if (r.per[key]) m *= 1 + r.per[key] * P.power(h); if (key === 'ap' && h.role === 'manager' && P.lvlIn(h, 'manager') >= 5) m *= 1.2; }
  if (p.focus && p.focus.till >= S.week && key.slice(0, 6) === 'group.') m *= key === 'group.' + p.focus.g ? 1.4 : .92;
  for (i = 0; i < p.factions.length; i++) { h = p.factions[i]; if (P.FACTIONS[i].keys[key]) m *= h.mood >= 70 ? 1.1 : h.mood < 35 ? .85 : 1; }
  return m;
});
P.KEYS = { 'act.rally': 'Митинги', 'act.doors': 'От врата на врата', 'act.gotv': 'Извеждане на вота', 'act.meet': 'Срещи', 'act.fund': 'Дарителски вечери', 'act.ads': 'Реклами', 'cost.org': 'Цена на структурите', 'cost.media': 'Цена на медиите', 'cost.poll': 'Цена на проучванията', 'cost.field': 'Цена на терена', 'income.members': 'Членски внос', 'income.donors': 'Дарения', 'trust.gain': 'Печелене на доверие', 'trust.loss': 'Загуба на доверие', 'xp.gain': 'Опит', 'infl.gain': 'Влияние на седмица', 'energy.rest': 'Почивка', ap: 'Време', 'risk.gain': 'Трупане на риск', 'poll.error': 'Грешка в проучванията', 'event.loss': 'Щети от събития', 'debate.argument': 'Дебат: аргументи', 'debate.charm': 'Дебат: чар', 'debate.attack': 'Дебат: атака', 'debate.calm': 'Дебат: спокойствие', 'debate.stamina': 'Дебат: издръжливост' };
G.GROUPS.forEach(function (g) { P.KEYS['group.' + g.id] = g.name; });
/* → чипове от [[ключ, множител]] */
P.modChips = function (list) { return list.filter(function (m) { return Math.round(m[1] * 100) !== 100; }).map(function (m) { var low = /^cost|loss$|^risk|^poll/.test(m[0]), d = Math.round(m[1] * 100 - 100), g = m[0].slice(0, 6) === 'group.' && G.byId(G.GROUPS, m[0].slice(6)); return { icon: g ? g.icon : low ? 'shield' : 'trending-up', label: P.KEYS[m[0]] || m[0], val: m[0] === 'ap' ? '+1' : G.sign(d) + '%', tone: (d > 0) !== low ? 'up' : 'down' }; }); };

/* ---- Нови действия (отваряни от умения) и действия за партията ---- */
var A = G.Actions.define, form = function (S, k) { return G.Actions.form(S) * G.mod(S, 'me', k, {}); }, sk = function (id) { return function (S) { return P.has(S, id); }; };
function all(rid, k) { var m = G.region(rid).mix, o = {}; G.GROUPS.forEach(function (g) { if (m[g.id] > .02) o[g.id] = k; }); return o; }
P.near = function (rid) { var m = G.MAP && G.MAP.r, a = m && m[rid]; if (!a) return [rid]; return P.LISTS.filter(function (r) { return m[r]; }).sort(function (x, y) { return Math.hypot(m[x].x - a.x, m[x].y - a.y) - Math.hypot(m[y].x - a.x, m[y].y - a.y); }).slice(0, 5); };
function lowFac(S) { return D(S).factions.slice().sort(function (a, b) { return a.mood - b.mood; })[0].id; }
function lowStat(S) { return P.STATS.slice().sort(function (a, b) { return D(S).stats[a.id] - D(S).stats[b.id]; })[0].id; }
A({ id: 'pp_town', name: 'Открит микрофон', cat: 'field', icon: 'mic', target: 'region', desc: 'Въпроси от залата без предварителен подбор. Носи доверие и гласове, но ако си слаб в дебатите, може да стане скандал.', cost: { ap: 1, energy: 11, money: 1200 }, perWeek: 2, show: sk('mic'),
  preview: function (S, t) { return { groups: all(t, 1.5 * form(S, 'act.meet')), trust: 2 }; },
  run: function (S, t) { var bad = G.chance(S, c(.3 - .03 * D(S).stats.deb, .05, .3)); return bad ? { text: 'Открит микрофон ' + G.v(G.region(t).name) + ': един въпрос остава без отговор и клипът тръгва из мрежата.', fx: { groups: all(t, .5), regions: [t], trust: -2, momentum: -.4, xp: 5 }, tone: 'down' } : { text: 'Открит микрофон: ' + G.region(t).name + '. Хората си тръгват доволни от отговорите.', fx: { groups: all(t, 1.5 * form(S, 'act.meet')), regions: [t], trust: 2, xp: 4 }, tone: 'up' }; } });
A({ id: 'pp_tour', name: 'Голяма обиколка', cat: 'field', icon: 'bus', target: 'region', desc: 'Избраният район и четирите най-близки до него. Пет града, три дни, един автобус.', cost: { ap: 3, energy: 28, money: 13000 }, perWeek: 1, show: sk('tour'),
  can: function (S, t) { return t === 32 ? 'Автобусът не стига до чужбина.' : true; }, preview: function (S, t) { var r = P.near(t), g = {}; G.GROUPS.forEach(function (x) { if (x.id !== 'diaspora') g[x.id] = 1.7 * form(S, 'act.rally'); }); return { groups: g, regions: r, ent: 4, momentum: .4 + (P.has(S, 'tribune') ? .5 : 0), note: 'Райони: ' + r.map(function (x) { return G.region(x).name; }).join(', ') + '.' }; },
  run: function (S, t) { var r = P.near(t), g = {}; G.GROUPS.forEach(function (x) { if (x.id !== 'diaspora') g[x.id] = 1.7 * form(S, 'act.rally') * G.range(S, .85, 1.15); }); return { text: 'Голяма обиколка: ' + r.map(function (x) { return G.region(x).name; }).join(', ') + '.', fx: { groups: g, regions: r, ent: 4, momentum: .4, xp: 7 }, tone: 'up' }; } });
A({ id: 'pp_recruit', name: 'Членска кампания', cat: 'party', icon: 'user-plus', target: 'none', desc: 'Нови членове и членски внос. Работи според структурите, които вече имаш.', cost: { ap: 1, energy: 5 }, perWeek: 1, show: sk('card'),
  run: function (S) { var n = Math.round((2500 + 420 * orgSum(S)) * E.diff(S).money * G.range(S, .85, 1.2)); return { text: 'Членска кампания: ' + G.eur(n) + ' и много нови лица.', fx: { money: n, ent: 4, unity: 1, xp: 2 }, tone: 'up' }; } });
A({ id: 'pp_early', name: 'Ранни списъци', cat: 'field', icon: 'list', target: 'region', desc: 'Кой ще гласува за теб и кой има нужда от напомняне. По-слабо от извеждането на вота, но може и сега.', cost: { ap: 1, energy: 5, money: 2500 }, perWeek: 2, show: function (S) { return P.has(S, 'lists') && !E.isOfficial(S); },
  can: function (S, t) { return t && !(S.parties.me.org[t] > 0) ? 'Трябва структура в района.' : t && ((S.gotv[t] || {}).me || 0) >= 12 ? 'Списъците тук са готови.' : true; }, preview: function (S, t) { return 'Гласове в района: +' + Math.round((2 + 1.1 * (S.parties.me.org[t] || 0)) * form(S, 'act.gotv')) + '%'; },
  run: function (S, t) { var o = {}; o[t] = (2 + 1.1 * (S.parties.me.org[t] || 0)) * form(S, 'act.gotv'); return { text: 'Ранни списъци: ' + G.region(t).name + '.', fx: { gotv: o, xp: 2 }, tone: 'up' }; } });
A({ id: 'pp_focus', name: 'Прицел', cat: 'party', icon: 'target', target: 'group', desc: 'Две седмици целият щаб работи за една група: +40% при нея, −8% при останалите.', cost: { ap: 1, infl: 4 }, perWeek: 1, show: sk('focus'),
  can: function (S) { var f = D(S).focus; return f && f.till >= S.week ? 'Вече има прицел: ' + G.byId(G.GROUPS, f.g).name + '.' : true; }, run: function (S, t) { D(S).focus = { g: t, till: S.week + 1 }; return { text: 'Прицел за две седмици: ' + G.byId(G.GROUPS, t).name + '.', fx: { xp: 2 } }; } });
A({ id: 'pp_agenda', name: 'Смени темата', cat: 'media', icon: 'newspaper', target: 'issue', desc: 'С връзките си в редакциите вкарваш една тема в новините. Избери такава, по която мнозинството е с теб.', cost: { ap: 1, infl: 8 }, perWeek: 1, show: sk('agenda'),
  preview: function (S, t) { var o = {}; o[t] = .7; return { sal: o, momentum: .3 }; }, run: function (S, t) { var o = {}; o[t] = .7; return { text: 'Страната говори за „' + G.byId(G.ISSUES, t).name + '“.', fx: { sal: o, momentum: .3, xp: 3 }, tone: 'up' }; } });
A({ id: 'pp_contrast', name: 'Ясна разлика', cat: 'media', icon: 'swords', target: 'rival', desc: 'Документи и факти срещу един съперник. Удря доверието му и прибира част от избирателите му.', cost: { ap: 1, money: 6000, energy: 6 }, perWeek: 1, show: sk('clash'),
  run: function (S, t) { var o = {}, r = {}, g = {}, k = form(S, 'debate.attack'); G.byId(G.RIVALS, t).style.focus.forEach(function (x) { g[x] = .8 * k; }); o[t] = { trust: -2.5 * k, momentum: -.8 }; r[t] = -12; return { text: 'Ясна разлика: удар по „' + S.parties[t].name + '“.', fx: { rivals: o, rel: r, groups: g, trust: -1, risk: 2, xp: 4 }, tone: 'up' }; } });
E.breaks = ['pp_contrast', 'factcheck']; /* явни нападения: късат пакт. Контрастът и рекламата го правят сами */
G.on('afterAction', function (S, d) { if (E.breaks.indexOf(d.id) < 0 || !G.Rivals.pact(S, d.target)) return; var fx = {}, t = G.Rivals.breakPact(S, d.target, fx); G.fx.apply(S, fx); d.res.text = (d.res.text || '') + t; E.log(S, 'x', 'Договорката ' + G.s('„' + S.parties[d.target].name + '“') + ' падна: ти нападна.', 'down'); });
A({ id: 'pp_audit', name: 'Отворени сметки', cat: 'party', icon: 'file-text', target: 'none', desc: 'Публикуваш всеки договор и всяко дарение. Рискът пада, а някой дарител се обижда.', cost: { ap: 1, money: 2500, energy: 3 }, show: sk('clean'),
  can: function (S) { return S.week - (D(S).audit || -9) < 3 ? 'Сметките са публикувани наскоро. Между две публикувания минават поне три седмици.' : true; }, run: function (S) { D(S).audit = S.week; mood(S, 'ideal', 4); mood(S, 'prag', -2); return { text: 'Сметките на партията са публични.', fx: { risk: -14, trust: 2, groups: { business: -.3 }, xp: 3 }, tone: 'up' }; } });
function paperWait(S, t) { var w = (D(S).paper || {})[t]; return w === undefined ? 0 : Math.max(0, 6 - (S.cycle * 100 + S.week - w)); }
function paperFx(S, t) { var s = S.parties.me.issues[t], i = G.ISSUE_IDS.indexOf(t), o = {}, k = form(S, 'act.meet'); G.GROUPS.forEach(function (g) { var d = G.IDEALS[g.id][i]; if (d[1] >= .9) o[g.id] = Math.round(1.5 * k * Math.min(1.5, d[1]) * (1 - Math.abs(d[0] - s) / 1.8) * 100) / 100; }); return { groups: o, trust: 1, xp: 4 }; }
A({ id: 'pp_paper', name: 'Експертен доклад', cat: 'party', icon: 'lightbulb', target: 'issue', desc: 'Числа и срокове зад позицията ти. Печели хората, за които темата тежи и които са съгласни. Отблъсква несъгласните. По една тема: веднъж на шест седмици.', cost: { ap: 1, money: 3000, infl: 3 }, perWeek: 1, show: sk('expert'),
  can: function (S, t) { return t && !S.parties.me.issues[t] ? 'Нямаш позиция по тази тема.' : t && paperWait(S, t) ? 'Последният доклад по темата е още пресен. Нов има смисъл след ' + G.pl(paperWait(S, t), 'седмица', 'седмици') + '.' : true; }, preview: paperFx, run: function (S, t) { var p = D(S); p.paper = p.paper || {}; p.paper[t] = S.cycle * 100 + S.week; return { text: 'Експертен доклад: ' + G.byId(G.ISSUES, t).name + '.', fx: paperFx(S, t), tone: 'up' }; } });
A({ id: 'pp_summit', name: 'Среща на четири очи', cat: 'diplo', icon: 'handshake', target: 'rival', desc: 'Кафе без камери с друг лидер. Полезно за след изборите, неприятно за идеалистите.', cost: { ap: 1, infl: 6, energy: 4 }, perWeek: 1, show: sk('summit'),
  run: function (S, t) { var o = {}; o[t] = 13; mood(S, 'ideal', -3); return { text: 'Среща с лидера на „' + S.parties[t].name + '“.', fx: { rel: o, xp: 3 }, tone: 'up' }; } });
A({ id: 'pp_train', name: 'Подготовка на лидера', cat: 'party', icon: 'dumbbell', target: 'none', desc: 'Консултант, камера и честна критика. Развива най-слабата характеристика, а от екрана „Партия“ избираш коя.', cost: { ap: 1, energy: 5, money: 3500 }, perWeek: 1,
  run: function (S, t) { t = G.byId(P.STATS, t) ? t : lowStat(S); P.practice(S, t, 5.5); return { text: 'Подготовка: ' + G.byId(P.STATS, t).name.toLowerCase() + '.', fx: { xp: 3 } }; } });
A({ id: 'pp_talk', name: 'Разговор с недоволните', cat: 'party', icon: 'message-circle', target: 'none', desc: 'Сядаш с най-недоволното вътрешно течение и слушаш докрай.', cost: { ap: 1, energy: 6, money: 500 }, perWeek: 2,
  run: function (S, t) { t = P.fac(S, t) ? t : lowFac(S); mood(S, t, P.has(S, 'peace') ? 18 : 12); return { text: 'Разговор: ' + G.byId(P.FACTIONS, t).name.toLowerCase() + '.', fx: { unity: P.has(S, 'peace') ? 3 : 2, xp: 2 }, tone: 'up' }; } });
A({ id: 'pp_congress', name: 'Партиен конгрес', cat: 'party', icon: 'landmark', target: 'none', desc: 'Веднъж на кампания. Всички течения се изказват, после гласуват заедно.', cost: { ap: 2, energy: 12, money: 16000 },
  can: function (S) { return D(S).congress ? 'Конгресът за тази кампания вече мина.' : S.week < 3 ? 'Подготовката иска поне две седмици.' : true; }, run: function (S) { D(S).congress = S.week; D(S).factions.forEach(function (f) { mood(S, f.id, 12); }); return { text: 'Конгресът гласува почти единодушно.', fx: { unity: 9, ent: 8, momentum: .5, xp: 5 }, tone: 'up' }; } });
A({ id: 'pp_vet', name: 'Проверка на биографии', cat: 'party', icon: 'scan-eye', target: 'none', desc: 'Преглеждаш до 6 непроверени водачи на листи и скритите черти в щаба.', cost: { ap: 1, energy: 3, money: 2800 }, perWeek: 1,
  can: function (S) { var p = D(S); return P.listStats(S).unchecked || p.staff.some(function (h) { return h.hid; }) ? true : 'Няма кого да проверяваш.'; },
  run: function (S) { var p = D(S), n = 0, b = 0; P.LISTS.slice().sort(function (a, z) { return G.region(z).seats - G.region(a).seats; }).forEach(function (r) { var x = p.cands[r]; if (n < 6 && x && x.src !== 'none' && !P.checked(S, x)) { p.chk[x.id] = 1; n++; if (x.risk) b++; } }); p.staff.forEach(function (h) { h.hid = false; }); mood(S, 'ideal', 3); return { text: 'Проверени водачи: ' + n + '. С проблем: ' + b + '.', fx: { risk: -3, xp: 3 }, tone: b ? '' : 'up' }; } });

/* ---- Сцени: { type:'people', kind:'poach'|'quit'|'ultimatum'|'scandal' } ---- */
function push(S, it) { it.type = 'people'; D(S).scW = S.week; E.push(S, it); }
/* Текст на сцената: {title, icon, who, text} */
P.scene = function (S, it) {
  var p = D(S), h = it.sid && G.byId(p.staff, it.sid), F;
  if (it.kind === 'poach' && h) return { title: 'Някой иска твой човек', icon: 'user-plus', text: '„' + S.parties[it.pid].name + '“ предлага на ' + h.name + ' (' + G.byId(P.ROLES, h.role).name.toLowerCase() + ', ниво ' + h.lvl + ') ' + G.eur(it.pay) + ' на седмица. Сега получава ' + G.eur(h.pay) + '. ' + gen(h, 'Той', 'Тя') + ' идва при теб, преди да отговори.' };
  if (it.kind === 'quit' && h) return { title: 'Оставка на бюрото', icon: 'door-open', text: h.name + ', ' + G.byId(P.ROLES, h.role).name.toLowerCase() + ', оставя плик пред теб. Вътре няма обвинения, само дата. Духът ' + gen(h, 'му', 'ѝ') + ' е ' + Math.round(h.morale) + ' от 100.' };
  if (it.kind === 'ultimatum') { F = G.byId(P.FACTIONS, it.fid); return { title: F.name + ' поставят ултиматум', icon: F.icon, text: 'Настроението им е ' + Math.round(P.fac(S, it.fid).mood) + ' от 100, а тежестта им в партията ' + G.pct(P.fac(S, it.fid).infl, 0) + '. Искат отговор до вечерта. Ако си тръгнат, ще повлекат и други хора.', why: P.why(S, it.fid).filter(function (x) { return x[1] < 0; }) }; }
  var x = p.cands[it.rid]; if (it.kind === 'scandal' && x) return { title: 'Скандал: ' + G.region(it.rid).name, icon: 'siren', text: 'Местен сайт публикува документи за ' + x.name + ', водач на листата ни: ' + P.RISKS[x.risk.k] + '. Проблемът е ' + P.SEV[x.risk.sev] + '. ' + (P.checked(S, x) ? 'Проверката ни го показа навреме.' : 'Никой в щаба не го знаеше.') };
  return { title: 'Партията', icon: 'users', text: 'Темата вече не е актуална.' };
};
/* → [{label, desc, fx, dis, go(S)->текст}] */
P.choices = function (S, it) {
  var p = D(S), h = it.sid && G.byId(p.staff, it.sid), f = it.fid && P.fac(S, it.fid), x = it.rid && p.cands[it.rid], o = [], q;
  function ch(label, desc, fx, go, dis, icon) { o.push({ label: label, desc: desc, fx: fx, go: go, dis: dis, icon: icon }); }
  if (it.kind === 'poach' && h) {
    ch('Дай същата заплата', 'Остава със сигурност. От следващата седмица плащаш ' + G.eur(it.pay) + '.', { unity: -1 }, function () { h.pay = it.pay; h.morale = c(h.morale + 15, 0, 100); return h.name + ' остава.'; }, false, 'coins');
    q = c((h.morale + (S.parties.me.trust - 50)) / 100 * (h.tr === 'loyal' ? 1.4 : h.tr === 'ambit' ? .6 : 1), .1, .92);
    ch('Припомни защо сте заедно', 'Шанс да остане: ' + Math.round(q * 100) + '%. Зависи от духа и от доверието в партията.', null, function () { if (G.chance(S, q)) { h.morale = c(h.morale + 6, 0, 100); return h.name + ' къса офертата.'; } go(S, h, it.pid); return h.name + ' си тръгва и отнася номерата на половината щаб.'; }, false, 'heart');
    ch('Раздели се без скандал', 'Отношенията с „' + S.parties[it.pid].name + '“ омекват, мястото остава празно.', { rel: one(it.pid, 6) }, function () { leave(S, h); return h.name + ' си тръгва с ръкостискане.'; }, false, 'handshake');
  } else if (it.kind === 'quit' && h) {
    ch('Почивка и по-висока заплата', '+20% заплата, дух +35.', { money: -h.pay }, function () { h.pay = Math.round(h.pay * 1.2 / 50) * 50; h.morale = c(h.morale + 35, 0, 100); return h.name + ' оттегля оставката си.'; }, S.money < h.pay && 'Няма пари.', 'coins');
    ch('Отдели една вечер за разговор', 'Дух +22. Лидерът се изморява.', { energy: -14 }, function () { h.morale = c(h.morale + 22, 0, 100); return 'До полунощ сте на едно мнение.'; }, false, 'message-circle');
    ch('Приеми оставката', 'Мястото се освобождава.', { unity: -2 }, function () { leave(S, h); return h.name + ' си тръгва.'; }, false, 'door-open');
  } else if (it.kind === 'ultimatum' && f) {
    ch('Приеми условията им', 'Настроение +32, тежест +8. Другите две течения губят по 9.', { unity: 3, momentum: -.5 }, function () { p.factions.forEach(function (z) { mood(S, z.id, z === f ? 32 : -9); }); shiftInfl(S, f.id, 8); f.ult = 0; return 'Споразумението е подписано още същата вечер.'; }, false, 'check');
    ch('Купи време с влияние', 'Настроение +18.', { infl: -14 }, function () { mood(S, f.id, 18); f.ult = 0; return 'Старите приятелства свършват работа.'; }, S.infl < 14 && 'Нужни са 14 точки влияние.', 'key-round');
    q = P.has(S, 'father') ? 0 : c(.75 - (S.parties.me.unity - 40) / 110 - (P.has(S, 'peace') ? .15 : 0), .1, .85);
    ch('Не отстъпвай', (G.Learn.level(S, 'pol') > 1 ? 'Шанс за разцепление: ' + Math.round(q * 100) + '%.' : q >= .6 ? 'Вероятно ще се отцепят.' : q >= .35 ? 'Може и да се отцепят.' : 'Едва ли ще се отцепят.') + ' Ако блефират, другите течения те уважават повече.', null, function () { f.ult = 0; if (G.chance(S, q)) { P.split(S, f.id); return G.byId(P.FACTIONS, f.id).name + ' си тръгват.'; } p.factions.forEach(function (z) { mood(S, z.id, z === f ? 12 : 7); }); G.fx.apply(S, { momentum: .5 }); return 'Заплахата им беше блъф. Остават, но са сърдити.'; }, false, 'shield');
  } else if (it.kind === 'scandal' && x) {
    var s = x.risk.sev, end = function () { x.risk = null; };
    ch('Застани зад ' + gen(x, 'него', 'нея'), 'Кандидатът остава, но по-слаб.', { trust: -1.5 * s, risk: 4 * s }, function () { end(); x.full = Math.round((x.full - .2 * s) * 100) / 100; rescale(S, it.rid, x.src === 'staff' ? .45 : 1); mem(S, 'scandal', s); if (x.fac === 'local') mood(S, 'local', 5); return x.name + ' остава в листата.'; }, false, 'shield');
    q = c(.75 - .15 * s + .07 * P.roleLvl(S, 'lawyer') + .05 * P.roleLvl(S, 'spokes') + (P.checked(S, x) || P.has(S, 'warroom') ? .15 : 0), .1, .95);
    ch('Излез с документите', 'Шанс да успееш: ' + G.Learn.odds(S, q, 'pol') + '. Помагат юрист, говорител и предварителна проверка. При провал губиш доверие.', { energy: -5 }, function () { end(); if (G.chance(S, q)) { G.fx.apply(S, { trust: 1, xp: 4 }); return 'Хората приемат обяснението и до вечерта темата е забравена.'; } G.fx.apply(S, { trust: -3 * s, risk: 3 * s }); mem(S, 'scandal', s); return 'В документите липсва важна дата и журналистите го забелязаха. Обяснението повдига още въпроси, а доверието пада с ' + G.num(Math.round(3 * s)) + '.'; }, false, 'file-text');
    if (P.listsOpen(S)) ch('Смени водача', 'Щабът записва друг човек набързо. Можеш да го замениш до регистрацията.', { trust: -.5 * s, unity: -2 }, function () { mood(S, x.fac, -5); mood(S, 'ideal', 4); burn(S, x); setCand(S, it.rid, null); P.fill(S, [it.rid]); return 'Листата има нов водач.'; }, false, 'refresh-cw');
    else ch('Извади ' + gen(x, 'го', 'я') + ' от листата', 'Късно е за нов водач. Районът остава със служебен кандидат.', { trust: 1 }, function () { mood(S, x.fac, -5); mood(S, 'ideal', 5); burn(S, x); setCand(S, it.rid, service(S, it.rid)); return x.name + ' се оттегля.'; }, false, 'user-minus');
  }
  if (!o.length) ch('Продължи', '', null, function () { return ''; }, false, 'arrow-right');
  return o;
};
function one(k, v) { var o = {}; o[k] = v; return o; }
function go(S, h, pid) { leave(S, h); G.fx.apply(S, { rivals: one(pid, { momentum: .3 }), risk: h.tr === 'chatty' ? 6 : 2, unity: -2 }); }
P.choose = function (S, it, i) { if (it.done) return it.done.text; var sc = P.scene(S, it), t = pick(S, it, i); if (t !== null) it.done = { text: t, title: sc.title, icon: sc.icon }; return t; };
function pick(S, it, i) { var o = P.choices(S, it)[i]; if (!o || o.dis) return null; var ic = P.scene(S, it).icon || 'users'; G.fx.apply(S, o.fx, { src: 'people' }); var t = o.go(S) || ''; if (t) E.log(S, ic, t); S.stats.decisions++; return t; }
G.scenes.people = { icon: 'users', title: function (S, it) { return it.done ? it.done.title : P.scene(S, it).title; }, auto: function (S, it, skill) {
  if (it.done) return;
  var o = P.choices(S, it), ok = o.map(function (x, i) { return i; }).filter(function (i) { return !o[i].dis; }), i = G.pick(S, ok);
  if (G.chance(S, skill)) { if (it.kind === 'poach') { var h = G.byId(D(S).staff, it.sid); i = h && h.lvl >= 3 && S.money > 20000 ? 0 : 1; } else if (it.kind === 'ultimatum') i = o[1].dis ? 0 : 1; else if (it.kind === 'quit') i = 1; else if (it.kind === 'scandal') i = 1; if (!o[i] || o[i].dis) i = ok[0]; }
  P.choose(S, it, i); } };

/* ---- Куки ---- */
function base() { return { skills: {}, stats: { cha: 4, deb: 4, org: 4, int: 5, sta: 4 }, prac: {}, bg: null, staff: [], market: [], uid: 1, cands: {}, chk: {}, factions: [{ id: 'ideal', infl: 36, mood: 60 }, { id: 'prag', infl: 32, mood: 56 }, { id: 'local', infl: 32, mood: 56 }], mem: {}, cnt: {}, cycle: 1 }; }
G.on('newGame', function (S, opt) { S.m.people = base(); if (opt && opt.leaderStats) for (var k in opt.leaderStats) if (k in S.m.people.stats) S.m.people.stats[k] = c(opt.leaderStats[k], 1, 10); if (opt && opt.leaderBg) P.setBackground(S, opt.leaderBg); });
G.on('income', function (S, rows) { var n = D(S) ? P.payroll(S) : 0; if (n) rows.push({ id: 'staff', name: 'Заплати на щаба', v: -n }); if (P.has(S, 'machine')) rows.forEach(function (r) { if (r.id === 'org') r.v = Math.round(r.v / 2); }); });
G.on('afterAction', function (S, d) {
  var p = D(S); if (!p) return; var a = G.Actions.get(d.id), id = d.id, pr = function (k, n) { P.practice(S, k, n); };
  if (id === 'rally' || id === 'pp_tour') { pr('cha', id === 'rally' ? 1.4 : 2.4); if (P.has(S, 'tribune') && (id !== 'rally' || S.used.rally === 1)) G.fx.apply(S, { momentum: .5 }); }
  else if (id === 'doors') { pr('sta', .5); pr('org', .5); } else if (id === 'org') pr('org', 1.3); else if (id === 'gotv' || id === 'pp_early' || id === 'pp_recruit') pr('org', .8);
  else if (id === 'meet' || id === 'pp_town') { pr('cha', .7); pr('deb', .5); if (P.has(S, 'story')) G.fx.apply(S, { ent: 1 }); } else if (id === 'team') pr('org', .6); else if (id === 'rest') pr('sta', .5);
  else if (/debate/.test(id)) pr('deb', 3); else if (a.cat === 'media') { pr('cha', .4); pr('deb', .5); } else if (a.cat === 'diplo') pr('int', .3);
  if (a.cat === 'dark') { pr('int', -2); mem(S, 'dark', 1); mood(S, 'ideal', -5); p.cnt.dark = (p.cnt.dark || 0) + 1; }
  if (a.cat === 'field') { mem(S, 'field', .5); if (a.target === 'region' && d.target && G.region(d.target).seats && G.region(d.target).seats <= 5) p.cnt.small = (p.cnt.small || 0) + 1; }
  if (a.cat === 'media') mem(S, 'media', .5); if (a.cat === 'diplo') mem(S, 'dipl', 1); if (id === 'fund') { mem(S, 'fund', 1); p.cnt.fund = (p.cnt.fund || 0) + 1; }
});
G.on('debateEnd', function (S) { if (D(S)) { P.practice(S, 'deb', 4); P.practice(S, 'cha', 1); } });
G.on('weekEnd', function (S) {
  E.mark(S, 'other'); var p = D(S), me = S.parties.me, i, h, gain = E.diff(S).gain; if (!p) return;
  if (S.energy >= 35) P.practice(S, 'sta', .4); if (!(p.mem.dark > .2)) P.practice(S, 'int', .35);
  /* водачите работят в района си */
  P.LISTS.forEach(function (r) { var x = p.cands[r]; if (!x || x.src === 'staff' || x.src === 'none' || !x.g.length) return; var e = {}; x.g.forEach(function (g) { e[g] = .032 * x.pop / 20 * gain; }); G.Model.shift(S, 'me', e, { regions: [r] }); });
  if (P.has(S, 'grass')) P.LISTS.forEach(function (r) { if (me.org[r] >= 2) G.Model.shift(S, 'me', all(r, .09 * me.org[r] * gain), { regions: [r] }); });
  if (P.has(S, 'father')) G.fx.apply(S, { unity: 1 });
  /* щаб */
  var hot = p.staff.filter(function (x) { return x.tr === 'hot'; }).length, men = p.staff.some(function (x) { return x.tr === 'mentor'; }), ml = P.roleLvl(S, 'manager');
  for (i = p.staff.length - 1; i >= 0; i--) { h = p.staff[i]; if (h.away > 0) continue; h.wk++; if (h.hid && h.wk >= 3) { h.hid = false; E.log(S, 'eye', h.name + ' се оказва ' + P.TRAITS[h.tr][h.f ? 'f' : 'm'] + '.'); }
    var t = 60 + 1.5 * ml + me.momentum * 3 + (me.unity - 60) * .25 + (h.pay / P.fairPay(h) - 1) * 45 - (hot && h.tr !== 'hot' ? 8 : 0) - (S.money < 0 ? 25 : 0) - (h.tr === 'work' ? 12 : 0); h.morale = c(h.morale + (t - h.morale) * .2, 0, 100);
    h.xp += (h.tr === 'ambit' ? 2 : h.tr === 'loyal' ? .7 : 1) * (P.has(S, 'cadre') ? 1.5 : 1) * (men && h.tr !== 'mentor' ? 1.3 : 1);
    if (h.lvl < 5 && h.xp >= 3 + 2.5 * h.lvl) { h.xp = 0; h.lvl++; E.log(S, 'arrow-big-up', h.name + ' вече е ниво ' + h.lvl + '.', 'up'); if (h.pay < P.fairPay(h)) h.ask = { pay: Math.round((h.pay + P.fairPay(h)) / 2 / 50) * 50, till: S.week + 2 }; }
    if (h.tr === 'chatty') { G.fx.apply(S, { infl: 1 }); if (G.chance(S, .05)) { G.fx.apply(S, { trust: -2, risk: 3 }); h.hid = false; E.log(S, 'message-circle', h.name + ' разказва повече от нужното на журналисти.', 'down'); } }
    if (h.tr === 'past' && G.chance(S, .035)) { G.fx.apply(S, { trust: -3, risk: 5 }); h.hid = false; E.log(S, 'newspaper', 'Старо дело на ' + h.name + ' излиза в новините.', 'down'); }
    if (h.tr === 'star') me.momentum = c(me.momentum + .1, -6, 6); if (h.tr === 'soldier') G.fx.apply(S, { unity: .5 });
    if (h.tr === 'princ' && S.risk > 55 && G.chance(S, .3)) { leave(S, h); G.fx.apply(S, { trust: -2, unity: -2 }); E.log(S, 'door-open', h.name + ' напуска: „Не за това дойдох.“', 'down'); } }
  /* течения */
  p.factions.forEach(function (f) { f.mood = c(f.mood + (P.target(S, f.id) - f.mood) * .22, 0, 100); if (f.paid) f.paid = Math.max(0, f.paid - .15); G.fx.apply(S, { unity: f.infl / 100 * (f.mood - 50) * .05 }); if (f.mood < 30 && f.infl > 20) f.ult = (f.ult || 0) + 1; else f.ult = 0; });
  var L = P.listStats(S); if (L.filled > 8) for (var k in L.fac) { var fr = 100 * L.fac[k] / L.filled; shiftInfl(S, k, c((fr - P.fac(S, k).infl) * .02, -.6, .6)); }
  for (k in p.mem) { p.mem[k] *= .75; if (Math.abs(p.mem[k]) < .05) delete p.mem[k]; }
  E.mark(S, 'lists');
});
G.on('weekStart', function (S) {
  var p = D(S); if (!p) return;
  if (p.cycle !== S.cycle) { p.cycle = S.cycle; p.locked = false; p.congress = 0; p.focus = null; p.demW = 0; p.bonus = p.audit = -9; p.scW = -9; p.market = []; p.chkW = -1; p.staff.forEach(function (h) { h.since = 1; delete h.ask; }); p.factions.forEach(function (f) { f.dem = null; f.postW = f.wordW = -9; f.ult = 0; });
    /* новите избори искат нови листи: старите водачи остават, докато не ги смениш, но без служебните */
    P.LISTS.forEach(function (r) { var x = p.cands[r]; if (x && x.src === 'none') setCand(S, r, null); }); }
  market(S); demands(S); newDemand(S);
  if (S.week > P.deadline(S) && !p.locked) { p.locked = true; var e = P.empty(S); e.forEach(function (r) { setCand(S, r, service(S, r)); }); E.log(S, 'list', 'Листите са регистрирани.' + (e.length ? ' Служебни кандидати: ' + e.length + '.' : ''), e.length ? 'down' : 'up'); if (e.length) G.fx.apply(S, { momentum: -Math.min(1.5, e.length * .06) }); }
  p.staff.forEach(function (h) { if (h.ask && h.ask.till < S.week) { P.raise(S, h.id, false); E.log(S, 'coins', h.name + ' не получи отговор за заплатата си.', 'down'); } });
  /* най-много една сцена на седмица */
  if (S.queue.length > 1 || S.week <= 2) return;
  var u = p.factions.filter(function (f) { return f.ult >= 2; })[0]; if (u) return push(S, { kind: 'ultimatum', fid: u.id });
  var q = p.staff.filter(function (h) { return h.morale < 28 && !h.away; })[0]; if (q && G.chance(S, .7)) return push(S, { kind: 'quit', sid: q.id });
  var rm = G.mod(S, 'me', 'risk.gain'), bad = P.LISTS.filter(function (r) { var x = p.cands[r]; return x && x.risk && x.src !== 'none'; }), hit = bad.filter(function (r) { return G.chance(S, .022 * p.cands[r].risk.sev * (E.isOfficial(S) ? 1.8 : 1) * (.6 + .4 * rm)); })[0];
  if (hit && S.week - (p.badW || -9) >= 2) { p.badW = S.week; return push(S, { kind: 'scandal', rid: hit }); }
  if (S.week - (p.poW || 0) < 4) return;
  var t = p.staff.filter(function (h) { return h.wk >= 2 && h.lvl >= 2 && !h.away && G.chance(S, .016 * h.lvl * (h.tr === 'ambit' ? 2 : h.tr === 'loyal' ? .12 : 1) * (1.5 - h.morale / 100) * (h.pay < P.fairPay(h) ? 1.4 : 1) * (P.staffAt(S, 'lawyer') ? .7 : 1)); })[0];
  if (t) { p.poW = S.week; push(S, { kind: 'poach', sid: t.id, pid: G.weighted(S, G.RIVALS, function (r) { return r.start; }).id, pay: Math.round(Math.max(t.pay * 1.3, P.fairPay(t) * 1.15) / 50) * 50 }); }
});

/* ---- Бот ---- */
var PLAN = ['penny', 'square', 'numbers', 'agenda', 'warroom', 'bigpic', 'story', 'tour', 'clean', 'expert', 'coord', 'school', 'card', 'lists', 'grass', 'focus'];
G.bot = (G.bot || []).concat(function (S, skill) {
  var p = D(S); if (!p || S.phase !== 'campaign') return; var smart = G.chance(S, skill), i, ks;
  if (!p.bg) P.setBackground(S, smart ? 'press' : G.pick(S, P.BACKGROUNDS).id);
  if (smart) { for (i = 0; i < PLAN.length; i++) if (!p.skills[PLAN[i]]) { if (P.buySkill(S, PLAN[i]) !== true) break; } } else { ks = P.SKILLS.filter(function (k) { return P.canSkill(S, k.id) === true; }); if (ks.length && G.chance(S, .5)) P.buySkill(S, G.pick(S, ks).id); }
  /* щаб */
  if (smart ? S.money > 20000 : S.money > 15000 && P.payroll(S) < 5000 && G.chance(S, .4)) (smart ? ['finance', 'manager', 'digital', 'analyst', 'spokes', 'organizer', 'lawyer'] : [G.pick(S, P.ROLES).id]).forEach(function (r) {
    var o = p.market.filter(function (h) { return h.main === r && (!smart || h.lvl >= 2 && h.lvl <= 4 && (h.hid || h.tr !== 'past')); }).sort(function (a, b) { return b.lvl - a.lvl; })[0], cur = P.staffAt(S, r);
    if (o && smart && cur && o.lvl > P.lvlIn(cur, r) + 1 && S.money > 30000) { P.fire(S, cur.id); cur = null; } if (o && !cur && (!smart || P.payroll(S) + o.pay < 9500)) P.hire(S, o.id); });
  p.staff.forEach(function (h) { if (h.ask) P.raise(S, h.id, smart || G.chance(S, .5)); });
  /* листи */
  if (P.listsOpen(S)) {
    if (smart && S.week >= 2 && S.money > 22000) { var n = 0; P.empty(S).sort(function (a, b) { return G.region(b).seats - G.region(a).seats; }).forEach(function (r) { if (n >= 5 || S.money < 16000) return; var os = P.options(S, r).slice().sort(function (a, b) { return val(S, b) - val(S, a); }), o = os[0]; if (!P.checked(S, o) && o.a !== 'c' && G.region(r).seats >= 8 && P.canCheck(S) === true) P.check(S, o); os.sort(function (a, b) { return val(S, b) - val(S, a); }); if (P.pick(S, r, os[0].id) === true) n++; });
      if (S.week === 4) P.pick(S, 23, 'leader'); if (S.week === 5) P.pick(S, 3, 'leader'); }
    else if (!smart && G.chance(S, .3)) { var r = G.pick(S, P.LISTS); P.pick(S, r, G.pick(S, P.options(S, r)).id); }
    if (S.week === P.deadline(S) && (smart || G.chance(S, .5))) P.fill(S);
  }
  if (smart) P.LISTS.forEach(function (r) { var x = p.cands[r]; if (x && x.risk && P.checked(S, x)) P.disclose(S, r); });
  /* течения */
  p.factions.forEach(function (f) { if (f.dem && f.dem.st === 'new') P.answer(S, f.id, smart ? f.dem.t !== 'cash' : G.chance(S, .5)); if (smart && f.mood < 36 && S.infl > 14) P.appease(S, f.id, 'post'); });
});
function val(S, o) { return o.pts + .5 * .032 * o.pop * 8 - (P.checked(S, o) ? (o.risk ? .12 * o.risk.sev : 0) : (6 - o.integrity) * .07) - o.price / 9000; }
P.value = val;
P._ = { setCand: setCand, mk: mk, rescale: rescale, leave: leave, nameAt: nameAt };
})();
