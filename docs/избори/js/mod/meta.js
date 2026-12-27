/* Рамка на играта: сценарии, настройка на нова партия, записи, постижения, точки. Без DOM. */
(function () {
'use strict';
var M = G.Meta = { SAVE_V: 1, SLOTS: 5 }, c = G.clamp;

/* ---- Хранилище: localStorage, а ако го няма, памет до затваряне на страницата ---- */
var mem = {}, PRE = 'izbori240.';
function ls() { try { return typeof localStorage === 'undefined' ? null : localStorage; } catch (e) { return null; } }
var store = M.store = {
  get: function (k) { var v = null; if (k in mem) v = mem[k]; else try { v = ls() ? ls().getItem(PRE + k) : null; } catch (e) {} if (v === undefined || v === null) return null; try { return JSON.parse(v); } catch (e) { return null; } },
  /* true: на диска, 'mem': само в паметта */
  set: function (k, o) { var t = JSON.stringify(o); try { if (ls()) { ls().setItem(PRE + k, t); delete mem[k]; return true; } } catch (e) {} /* пълна памет: старият запис остава на диска, новият – до затваряне */ mem[k] = t; return 'mem'; },
  has: function (k) { if (k in mem) return true; try { return !!(ls() && ls().getItem(PRE + k)); } catch (e) { return false; } },
  del: function (k) { delete mem[k]; try { if (ls()) ls().removeItem(PRE + k); } catch (e) {} }
};

/* ---- Настройки ---- */
var DEF = { sound: true, vol: .35, motion: false, text: 100, hints: true, hideFx: false, played: 0, seen: [], last: null };
M.settings = function () { if (!M._set) { M._set = Object.assign({}, DEF, store.get('settings') || {}); if (!Array.isArray(M._set.seen)) M._set.seen = []; } return M._set; };
M.setting = function (k, v) { M.settings()[k] = v; store.set('settings', M._set); };

/* ---- Нова партия ---- */
M.NAMES = [['Движение „Утре“', 'МУ', 'Утре започва днес'], ['Общ път', 'ОП', 'Държава, която върши работа'], ['Нов договор', 'НД', 'Казано, подписано, изпълнено'], ['Съюз „Кестен“', 'СК', 'Повече сме, отколкото мислят'], ['Отворена България', 'ОБ', 'Нищо зад затворени врати'], ['Съюз „Хоризонт“', 'СХ', 'Да гледаме по-далеч от вота']];
M.LEADNAMES = ['Ралица Дъбова', 'Явор Ленски', 'Мила Староселска', 'Тихомир Брезов', 'Деница Равнишка', 'Огнемир Чакъров'];
M.ICONS = ['sprout', 'sun', 'compass', 'bird', 'book-open', 'lightbulb', 'anchor', 'mountain', 'heart', 'scale', 'key', 'layers', 'wheat', 'feather', 'star', 'bike', 'hammer', 'waves', 'tree-pine', 'fingerprint'];
M.COLORS = [['#D97706', 'Оранжево'], ['#C2415B', 'Малина'], ['#0E8074', 'Тюркоаз'], ['#2F7D32', 'Зелено'], ['#1F7A9E', 'Синьо'], ['#7A4FBF', 'Лилаво'], ['#9C4A1A', 'Керемида'], ['#5B6B85', 'Графит']];
M.TEMPLATES = [
  { id: 'center', name: 'Среда', line: 'По малко за всички, без остри ръбове', v: [0,1,0,1,0,1,0,0,1,0] },
  { id: 'social', name: 'Социална държава', line: 'Пенсии, болници, училища', v: [-1,2,2,2,0,0,1,0,0,-1] },
  { id: 'market', name: 'Пазар и предприемачи', line: 'Ниски данъци, строг бюджет', v: [2,-1,-1,0,1,1,0,-1,1,1] },
  { id: 'reform', name: 'Реформа и правосъдие', line: 'Съд, дигитална държава, Европа', v: [0,0,0,1,0,2,0,0,1,2] },
  { id: 'green', name: 'Зелени общности', line: 'Чиста енергия, права, местен живот', v: [-1,1,1,1,-1,1,0,2,1,1] },
  { id: 'order', name: 'Ред и традиция', line: 'Полиция, суверенитет, постепенни промени', v: [0,1,1,1,2,0,1,-1,-1,-1] },
  { id: 'local', name: 'Силни региони', line: 'Пари и решения извън столицата', v: [0,1,1,1,1,0,2,-1,0,0] },
  { id: 'blank', name: 'Празен лист', line: 'Нагласяваш всяка тема', v: [0,0,0,0,0,0,0,0,0,0] }
];
/* Компас от програмата: [икономика: − държава, + пазар; свободи: − ред, + лични свободи], ±20 */
var AX = { tax: [5,0], welfare: [-2.5,0], health: [-2.5,0], edu: [-1,0], order: [0,-5], justice: [0,1], local: [-1,0], green: [0,2.5], europe: [0,2.5], digital: [1.5,1.5] };
M.compass = function (issues) { var x = 0, y = 0; for (var k in AX) { x += AX[k][0] * (issues[k] || 0); y += AX[k][1] * (issues[k] || 0); } return [Math.round(c(x, -20, 20) * 10) / 10, Math.round(c(y, -20, 20) * 10) / 10]; };
/* Колко се хваща програмата за всяка група: −100..100 */
M.fit = function (issues) { var sal = {}, o = {}; G.ISSUE_IDS.forEach(function (i) { sal[i] = 1; }); G.GROUPS.forEach(function (g) { o[g.id] = Math.round(100 * G.Model.issueMatch({ salience: sal, soft: 3 }, { issues: issues }, g.id)); }); return o; };

/* Лидер: старт (fx) и постоянни множители (mods) */
M.LEADERS = [
  { id: 'tribune', name: 'Трибун', icon: 'megaphone', line: 'Умее да говори пред площада, но не обича сметките.', plus: 'Митинги +15%, ентусиазъм +8', minus: 'Дарения −10%, риск +5', fx: { ent: 8, risk: 5 }, mods: { 'act.rally': 1.15, 'income.donors': .9 } },
  { id: 'organizer', name: 'Организатор', icon: 'network', line: 'Знае по име всеки координатор.', plus: 'Структури −15% цена, обиколки +12%, единство +6', minus: 'Реклами −10%', fx: { unity: 6 }, mods: { 'cost.org': .85, 'act.doors': 1.12, 'act.ads': .9 } },
  { id: 'expert', name: 'Експерт', icon: 'graduation-cap', line: 'Чете законите до последната алинея.', plus: 'Доверие +6, срещи с групи +15%', minus: 'Митинги −15%, ентусиазъм −5', fx: { trust: 6, ent: -5 }, mods: { 'act.meet': 1.15, 'act.rally': .85 } },
  { id: 'manager', name: 'Мениджър', icon: 'briefcase', line: 'Знае за какво отива всяко евро.', plus: '+25 000 €, дарения +12%', minus: 'Почивката възстановява 10% по-малко, единство −6', fx: { unity: -6 }, money: 25000, mods: { 'income.donors': 1.12, 'energy.rest': .9 } },
  { id: 'star', name: 'Познато лице', icon: 'tv', line: 'Всички го знаят. Не всички му вярват.', plus: 'Реклами +12%, влияние +12', minus: 'Доверие −6, риск от скандал +15%', fx: { infl: 12, trust: -6 }, mods: { 'act.ads': 1.12, 'risk.gain': 1.15 } }
];
/* Корени: точки по групи. Плюсът струва, минусът връща. Остатъкът става пари. */
M.BONUS = { free: 6, min: -3, max: 4, cash: 3000, share: .08, price: { youth: 1, seniors: 2, families: 2, business: 1, public: 2, regions: 2, lost: 1, diaspora: 1 } };
M.bonusLeft = function (b) { var n = M.BONUS.free; for (var k in b) n -= b[k] * M.BONUS.price[k]; return n; };

M.HOMES = [
  { id: 'nw', name: 'Северозапад', r: [5, 6, 11, 12, 15] }, { id: 'ne', name: 'Североизток', r: [8, 18, 20, 28, 30] }, { id: 'se', name: 'Югоизток', r: [2, 21, 27, 31] },
  { id: 'rh', name: 'Родопите', r: [9, 13, 22, 29] }, { id: 'sw', name: 'Югозапад', r: [1, 10, 14, 26] }
];
function allOrg(S, f) { G.REGIONS.forEach(function (r) { S.parties.me.org[r.id] = c(f(r), 0, 5); }); }
function el(m) { return (m.el || [])[0]; }
function inGov(m) { return (m.gov || []).some(function (g) { return g.type !== 'opposition'; }); }
/* start: начален дял, money: каса (умножава се по трудността), setup: промени след ядрото, week: всяка седмица, mods: множители, goal.test(S, m) след вота.
   m = S.m.meta: el[] резултати от вота, gov[] кабинети, cats{} брой действия по категории */
M.SCENARIOS = [
  { id: 'classic', name: 'От нулата', icon: 'sprout', level: 'Среден', start: 3, money: 90000, weeks: 10, line: 'Нова партия, седем съперници, една кампания. Без предимства и без стари грехове.',
    has: ['Начален дял около 3%', 'Без структури в районите'], limit: 'Няма особени ограничения.', goal: { text: 'Първа политическа сила', test: function (S, m) { return el(m) && el(m).rank === 1; } } },
  { id: 'protest', name: 'След протестите', icon: 'flame', level: 'Среден', start: 5, money: 22000, weeks: 10, line: 'Протестите ти донесоха известност. Сега хората искат партия, а пари почти няма.',
    has: ['Ентусиазъм 85, доверие 62', 'Съдебната реформа вълнува всички', 'Разочарованите те слушат'], limit: 'Ентусиазмът спада с всяка седмица, единството е 48, членският внос е наполовина.',
    goal: { text: 'Поне 22% от гласовете', test: function (S, m) { return el(m) && el(m).share >= 22; } }, bonus: { lost: 4, youth: 3 },
    setup: function (S) { var me = S.parties.me; me.ent = 85; me.trust = Math.max(me.trust, 62); me.unity = 48; S.salience.justice = 2; S.turnoutMood = 1.08; }, week: function (S) { G.fx.apply(S, { ent: S.week > 1 ? -3 : 0 }); }, mods: { 'income.members': .5 } },
  { id: 'decline', name: 'Стара партия в упадък', icon: 'building-2', level: 'Труден', start: 28, money: 340000, weeks: 10, line: 'Първа в проучванията, последна по доверие. Пари и клубове навсякъде, скандали също.',
    has: ['Начален дял 28%', 'Каса 340 000 € и структури във всеки район'], limit: 'Доверие 30, риск от скандал 45. Старите избиратели си тръгват всяка седмица: общо около половината, ако не правиш нищо. Доверието се гради с 35% по-бавно.',
    goal: { text: 'Остани първа сила с поне 25%', test: function (S, m) { return el(m) && el(m).rank === 1 && el(m).share >= 25; } }, bonus: { seniors: 3, regions: 3, youth: -4, lost: -5 },
    setup: function (S) { var me = S.parties.me; me.trust = 30; me.unity = 58; me.ent = 32; S.risk = 45; S.infl = 45; allOrg(S, function (r) { return r.id === 32 ? 1 : 3; }); }, week: function (S) { if (S.week > 1) { S.parties.me.base -= S.pace > 1 ? 1.6 : .8; if (!G.Engine.isOfficial(S)) G.fx.apply(S, { risk: 2 }); } }, mods: { 'trust.gain': .65 } },
  { id: 'region', name: 'Нашият край', icon: 'map-pinned', level: 'Среден', start: 4, money: 70000, weeks: 10, home: true, line: 'В родните области те познават по име. Отвъд тях трябва да обясняваш откъде идваш.',
    has: ['Структури от ниво 4 в избрания край', 'Силна подкрепа у дома'], limit: 'В останалите райони тръгваш с 3 точки назад, а медийната реклама е с 15% по-слаба.',
    goal: { text: 'Поне 60 места в парламента', test: function (S, m) { return el(m) && el(m).seats >= 60; } },
    setup: function (S, o) { var h = G.byId(M.HOMES, o.home) || M.HOMES[0]; allOrg(S, function (r) { return h.r.indexOf(r.id) >= 0 ? 4 : 0; }); G.REGIONS.forEach(function (r) { S.parties.me.reg[r.id] = h.r.indexOf(r.id) >= 0 ? 9 : -3; }); }, mods: { 'act.ads': .85 } },
  { id: 'techno', name: 'Технократите', icon: 'monitor-smartphone', level: 'Среден', start: 3.5, money: 130000, weeks: 10, line: 'Бивши служебни министри с таблици и добра репутация. Никой не е стъпвал на митинг.',
    has: ['Доверие 72', 'Влияние 40, силна подкрепа от бизнеса и чужбина'], limit: 'Митингите са с 30% по-слаби, малките градове не те познават, а ентусиазмът е само 30.',
    goal: { text: 'Влез в правителство с доверие поне 75', test: function (S, m) { return inGov(m) && (m.gov.filter(function (g) { return g.type !== 'opposition'; })[0].trust >= 75); } }, bonus: { business: 3, diaspora: 3, public: 1, regions: -5, seniors: -3 },
    setup: function (S) { var me = S.parties.me; me.trust = 72; me.ent = 30; S.infl = 40; }, mods: { 'act.rally': .7 } },
  { id: 'snap', name: 'Предсрочни избори', icon: 'timer', level: 'Труден', start: 5, money: 150000, weeks: 6, lock: 6, line: 'Кабинетът падна снощи. До вота има шест седмици и никой не е готов, включително ти.',
    has: ['Каса 150 000 €', 'Структури от ниво 1 в големите райони'], limit: 'Само 6 седмици, от които 4 са официална кампания. Няма време за структури навсякъде, затова избери най-важните райони.',
    goal: { text: 'Поне 16% от гласовете', test: function (S, m) { return el(m) && el(m).share >= 16; } }, setup: function (S) { allOrg(S, function (r) { return r.seats >= 10 ? 1 : 0; }); S.parties.me.ent = 60; } },
  { id: 'edge', name: 'На ръба на прага', icon: 'activity', level: 'Експерт', start: 4, money: 35000, weeks: 8, line: 'Всяко проучване те поставя ту над, ту под 4%. Грешката му е по-голяма от преднината ти.',
    has: ['Начален дял 4%', 'Структури от ниво 2 в три големи района'], limit: 'Имаш с една единица време по-малко на седмица, даренията са с 20% по-ниски, а доверието е 45.',
    goal: { text: 'Влез в парламента и участвай в правителство', test: function (S, m) { return el(m) && el(m).seats > 0 && inGov(m); } },
    setup: function (S) { S.parties.me.trust = 45; [23, 3, 16].forEach(function (r) { S.parties.me.org[r] = 2; }); }, mods: { ap: .8, 'income.donors': .8 } },
  { id: 'split', name: 'След разцеплението', icon: 'swords', level: 'Труден', start: 5.5, money: 80000, weeks: 10, line: 'Половината ръководство напусна и взе печата и списъка с контактите. Останалите не си вярват.',
    has: ['Начален дял 5,5%', 'Структури от ниво 2 в половината райони'], limit: 'Единство 28. Ако не я сплотиш, партията се пропуква още, а при единство под 45 всяка седмица губиш доверие.',
    goal: { text: 'Поне 20% и единство 60 в изборния ден', test: function (S, m) { return el(m) && el(m).share >= 20 && el(m).unity >= 60; } },
    setup: function (S) { S.parties.me.unity = 28; S.parties.me.trust = 47; S.infl = 35; allOrg(S, function (r) { return r.id % 2 ? 2 : 0; }); }, week: function (S) { if (S.parties.me.unity < 45 && S.week > 1) G.fx.apply(S, { trust: -1, unity: -.8 }); } },
  { id: 'clean', name: 'Чистата кампания', icon: 'feather', level: 'Експерт', start: 3, money: 90000, weeks: 10, line: 'Публичен залог: малък бюджет, нито един рисков ход. Журналистите следят всеки разход.',
    has: ['Доверие 66', 'Даренията са с 15% по-високи'], limit: 'Целта пропада при действие от категория „Рискови“ или при разходи над 350 000 €.',
    goal: { text: 'Поне 12%, доверие 70 и спазен залог', test: function (S, m) { return el(m) && el(m).share >= 12 && el(m).trust >= 70 && !el(m).dark && el(m).spent <= 350000; } },
    setup: function (S) { S.parties.me.trust = 66; }, mods: { 'income.donors': 1.15 } },
  /* режим за час: малко действия, малко екрани, скрити ефекти. acts и screens важат само в кампанията */
  { id: 'lesson', name: 'Кратка кампания', icon: 'graduation-cap', level: 'Лесен', cls: true, start: 7.5, money: 30000, weeks: 5, lock: 5, line: 'Последните пет седмици. Партията вече е над прага, а щабът решава само най-важното.',
    has: ['Начален дял около 7,5%', 'Структури в 14 района и готови листи', 'Най-важните действия и пет екрана'], limit: 'Само 5 седмици. Точният ефект се вижда след избора.',
    acts: ['rally', 'doors', 'meet', 'posters', 'concert', 'gotv', 'interview', 'poll', 'fund', 'rest', 'study', 'debatePrep', 'debateSpar'], screens: ['hq', 'map', 'program', 'economy', 'codex'],
    goal: { text: 'Поне 10% от гласовете', test: function (S, m) { return el(m) && el(m).share >= 10; } }, setup: classSetup },
  /* gen: кампанията е изиграна от играта, човекът влиза направо в изборната нощ или в преговорите */
  { id: 'night', name: 'Направо в изборната нощ', icon: 'vote', level: 'Лесен', cls: true, gen: true, start: 11, money: 25000, weeks: 10, lock: 10, line: 'Кампанията свърши. Остава да видиш какво е решила страната.', has: [], limit: '',
    goal: { text: 'Влез в правителство', test: function (S, m) { return inGov(m); } }, setup: genSetup },
  { id: 'talks', name: 'Направо в преговорите', icon: 'handshake', level: 'Лесен', cls: true, gen: true, start: 11, money: 25000, weeks: 10, lock: 10, line: 'Гласовете са преброени. Сега трябват 121 депутати.', has: [], limit: '',
    goal: { text: 'Влез в правителство', test: function (S, m) { return inGov(m); } }, setup: genSetup }
];
function bigFirst(n) { return G.REGIONS.filter(function (r) { return r.seats; }).sort(function (a, b) { return b.seats - a.seats || a.id - b.id; }).slice(0, n).map(function (r) { return r.id; }); }
function classSetup(S) {
  var top = bigFirst(14), me = S.parties.me; allOrg(S, function (r) { return top.indexOf(r.id) < 0 ? 0 : top.indexOf(r.id) < 5 ? 2 : 1; }); me.trust = 58; me.ent = 55; S.infl = 30;
  if (G.People && G.People.fill) G.People.fill(S);
  if (S.m.debate) S.m.debate.plan = (S.m.debate.plan || []).filter(function (p) { return p.kind === 'final'; }); /* един дебат, последната седмица */
  /* готовата програма тръгва почти покрита: иначе ученикът плаща за чужда дупка */
  if (G.Media && G.Media.programBudget) { var d = G.Media.data(S), t = 0; while (G.Media.programBudget(S).hole > 600 && t++ < 20) { if (d.covers.length < 2) { d.covers.push(d.covers.length ? 'grey' : 'capex'); continue; } var w = G.Media.programBudget(S).rows.filter(function (r) { return r.kind === 'issue' && r.v < 0; }).sort(function (a, b) { return a.v - b.v; })[0]; if (!w) break; me.issues[w.id] -= Math.sign(me.issues[w.id]); } }
  if (S.m.econ) S.m.econ.next = 3;
  if (S.m.events) S.m.events.seen.presser = 1; /* първата пресконференция отдавна е минала */
}
function genSetup(S, o) { var z = G.byId(M.SIZES, o.draft && o.draft.size) || M.SIZES[1], top = bigFirst(z.org); allOrg(S, function (r) { return top.indexOf(r.id) >= 0 ? z.lvl : 0; }); if (G.People && G.People.fill) G.People.fill(S); }
/* Сила на партията в готовите кампании: началото и рамката, в която остава делът */
M.SIZES = [{ id: 'small', name: 'Малка', line: 'около 6%, малко над прага', start: 6, lo: 5.2, hi: 7, org: 8, lvl: 1 }, { id: 'mid', name: 'Средна', line: 'около 12%', start: 11.5, lo: 10, hi: 14, org: 16, lvl: 2 }, { id: 'first', name: 'Първа партия', line: 'около 26%, първа в класирането', start: 26, lo: 25, hi: 29, org: 31, lvl: 3 }];
M.classSetup = classSetup;
M.scenario = function (S) { return G.byId(M.SCENARIOS, S.scenario) || M.SCENARIOS[0]; };
M.leader = function (S) { return S.m.meta && G.byId(M.LEADERS, S.m.meta.leader); };

/* Сценарии, в които реалистичният режим не важи */
M.isGame = function (id) { var s = G.byId(M.SCENARIOS, id); return !!(s && (s.cls || s.gen)); };
M.draft = function (seed) { var n = M.NAMES[seed % M.NAMES.length]; return { scenario: 'classic', difficulty: 'normal', weeks: 10, mode: 'mix', sim: 'game', heat: 'mild', seed: seed, name: n[0], short: n[1], slogan: n[2], icon: M.ICONS[seed % 8], color: M.COLORS[seed % M.COLORS.length][0], leaderName: M.LEADNAMES[seed % M.LEADNAMES.length], leader: M.LEADERS[seed % 5].id, template: 'center', issues: M.issues('center'), bonus: {}, home: 'nw' }; };
M.issues = function (tid) { var t = G.byId(M.TEMPLATES, tid) || M.TEMPLATES[0], o = {}; G.ISSUE_IDS.forEach(function (k, i) { o[k] = t.v[i]; }); return o; };
/* Чернова за режима за час: всичко без семето е еднакво, затова целият клас започва от същото място */
M.classDraft = function (kind, seed, size) { var d = M.draft(seed), tp = ['center', 'reform', 'local', 'social', 'market'][seed % 5]; d.scenario = kind; d.difficulty = 'easy'; d.weeks = 5; d.template = tp; d.issues = M.issues(tp); d.leader = 'organizer'; d.size = size || 'mid'; return d; };
/* Да се крият ли ефектите до избора. Записът помни своя избор, иначе важи общата настройка */
M.hideFx = function (S) { var m = S && S.m && S.m.meta; return m && typeof m.hide === 'boolean' ? m.hide : !!M.settings().hideFx; };
M.setHide = function (S, on) { if (S && S.m && S.m.meta && typeof S.m.meta.hide === 'boolean') S.m.meta.hide = !!on; else M.setting('hideFx', !!on); };
/* Защо група печели или губи: само ако темата и посоката на решението наистина обясняват знака. list = [{g, v}] */
M.why = function (dir, list) {
  function reason(g, s) { var b = null; for (var k in dir || {}) { var id = G.IDEALS[g] && G.IDEALS[g][G.ISSUE_IDS.indexOf(k)]; if (!id || Math.abs(id[0]) < .5 || (id[0] * dir[k] > 0) !== (s > 0)) continue; var w = Math.abs(id[0]) * id[1]; if (!b || w > b.w) b = { w: w, k: k, hi: id[0] > 0 }; } return b; }
  function side(s) { var l = list.filter(function (x) { return x.v * s > 0; }), top = Math.max.apply(0, l.map(function (x) { return x.v * s; })); l = l.filter(function (x) { return x.v * s > top - .051; });
    for (var i = 0; i < l.length; i++) { var q = reason(l[i].g, s); if (q) { var iss = G.byId(G.ISSUES, q.k); return { g: l[i].g, s: s, text: G.byId(G.GROUPS, l[i].g).name + (l[i].g === 'business' ? ' иска ' : ' искат ') + (q.hi ? iss.hi : iss.lo) + (s > 0 ? ', а решението върви натам.' : ', а решението върви в обратната посока.') }; } } return null; }
  return [side(1), side(-1)].filter(Boolean);
};
/* Екранът показва ли се в този сценарий */
M.screenOn = function (S, id) { var sc = S.phase === 'campaign' && S.scenario ? M.scenario(S) : null; return M.easeAt(S, id) <= S.week && (!sc || !sc.screens || S.cycle > 1 || sc.screens.indexOf(id) >= 0); };
M.actOn = function (S, id) { var a = M.scenario(S).acts; return M.easeAt(S, id) <= S.week && (!a || S.cycle > 1 || a.indexOf(id) >= 0); };
/* ---- Постепенно начало: през първите две седмици част от действията и екраните още ги няма ---- */
M.EASE = { 2: ['interview', 'press', 'team', 'concert', 'transit', 'mailers', 'pp_town', 'pp_recruit', 'pp_train', 'poll_reg', 'track', 'driver', 'crewup', 'vet', 'party', 'media', 'story'],
  3: ['article', 'factcheck', 'poll_grp', 'focus', 'paper', 'caravan', 'film', 'probe', 'meeting', 'swap', 'pact', 'joint', 'coalesce', 'redline', 'contrast', 'leak', 'trolls', 'slush', 'ngowork', 'pp_tour', 'pp_early', 'pp_focus', 'pp_agenda', 'pp_contrast', 'pp_audit', 'pp_paper', 'pp_summit', 'pp_talk', 'pp_congress', 'pp_vet', 'resources', 'economy', 'rivals', 'folk'] };
var EASE_AT = {}; [2, 3].forEach(function (w) { M.EASE[w].forEach(function (x) { EASE_AT[x] = w; }); });
M.eased = function (S) { return !!(S && S.phase === 'campaign' && S.cycle === 1 && S.week < 3 && S.m && S.m.meta && S.m.meta.ease); };
M.easeAt = function (S, id) { return M.eased(S) && EASE_AT[id] || 0; };
M.easeOff = function (S) { S.m.meta.ease = 0; };
/* Има ли смисъл: само за цяла кампания, не за кратката игра за час */
M.canEase = function (d) { var s = G.byId(M.SCENARIOS, d.scenario) || {}; return !s.acts && !s.cls && !s.custom && !s.gen; };
G.Actions.list.forEach(function (a) { var show = a.show, can = a.can;
  a.show = function (S) { return M.actOn(S, a.id) && (!show || show(S)); };
  a.can = function (S, t) { return M.easeAt(S, a.id) > S.week ? 'Отваря се в седмица ' + M.easeAt(S, a.id) + '.' : !M.actOn(S, a.id) ? 'Това действие не участва в опростената игра.' : can ? can(S, t) : true; }; });
/* Изиграва кампанията бързо, със същата случайност като истинската, и я държи в рамката на избраната сила */
function flush(S, k) { var n = 0; while (S.queue.length && n++ < 200) { var it = S.queue[0]; G.scenes[it.type].auto(S, it, k); if (S.queue[0] === it) G.Engine.done(S); } }
function pin(S, z) { var sh = G.Model.compute(S).share, v = G.clamp(sh.me, z.lo, z.hi), t = {}, top = 0; if (Math.abs(v - sh.me) < .05 && z.id !== 'first') return; S.order.forEach(function (p) { t[p] = p === 'me' ? v : sh[p] * (100 - v) / (100 - sh.me); });
  if (z.id === 'first') { S.order.forEach(function (p) { if (p !== 'me' && p !== 'oth' && t[p] > v - 2.5) { top += t[p] - (v - 2.5); t[p] = v - 2.5; } }); var low = S.order.filter(function (p) { return p !== 'me' && t[p] < v - 6; }), s = G.sum(low.map(function (p) { return t[p]; })); low.forEach(function (p) { t[p] += top * t[p] / s; }); }
  for (var k = 0; k < 12; k++) { sh = G.Model.compute(S).share; S.order.forEach(function (p) { S.parties[p].base += 8 * Math.log(t[p] / Math.max(sh[p], .01)); }); } }
function generate(d, make) {
  quiet = true; try {
    var S = make(d), z = G.byId(M.SIZES, d.size) || M.SIZES[1], guard = 0;
    while (S.phase === 'campaign' && guard++ < 60) {
      flush(S, .7);
      for (var i = 0; i < 9 && S.ap > 0; i++) { var id = G.weighted(S, ['rally', 'doors', 'org', 'meet', 'gotv', 'fund', 'rest', 'interview'], function (x) { return x === 'rest' ? (S.energy < 40 ? 6 : .1) : x === 'fund' ? (S.money < 40000 ? 4 : .6) : 1; }), a = G.Actions.get(id); if (!a) continue;
        var ts = a.target === 'region' ? G.REGIONS.map(function (r) { return r.id; }) : a.target === 'group' ? G.GROUPS.map(function (g) { return g.id; }) : a.target === 'issue' ? G.ISSUE_IDS : [undefined], tg = G.weighted(S, ts, function (x) { return a.target === 'region' ? G.region(x).seats + .1 : 1; });
        if (G.Actions.can(S, a, tg) === true) { G.Actions.run(S, id, tg); flush(S, .7); } }
      pin(S, z); G.Engine.endWeek(S); S.money = Math.max(S.money, 20000);
    }
    if (d.scenario === 'talks' && S.phase === 'election') G.phases.election.auto(S, .7);
    return S;
  } finally { quiet = false; }
}
var quiet = false;
/* Черновата от съветника → игра */
M.create = function (d) { var sc = G.byId(M.SCENARIOS, d.scenario); return sc && sc.gen ? generate(d, make) : make(d); };
function make(d) {
  d = G.clone(d); var sc = G.byId(M.SCENARIOS, d.scenario) || M.SCENARIOS[0], diff = G.byId(G.DIFFICULTIES, d.difficulty) || G.DIFFICULTIES[1], L = G.byId(M.LEADERS, d.leader) || M.LEADERS[0], left = Math.max(0, M.bonusLeft(d.bonus || {})), aff = {}, k;
  for (k in sc.bonus || {}) aff[k] = sc.bonus[k]; for (k in d.bonus || {}) aff[k] = (aff[k] || 0) + d.bonus[k];
  return G.Engine.newGame({ name: (d.name || '').trim() || 'Движение „Утре“', short: (d.short || '').trim() || 'МУ', icon: d.icon, color: d.color, slogan: (d.slogan || '').trim(), leaderName: (d.leaderName || '').trim() || 'Лидерът', pos: M.compass(d.issues), issues: d.issues, bonus: aff,
    difficulty: diff.id, weeks: sc.lock || d.weeks || sc.weeks, pace: sc.cls || sc.gen ? 1 : 0, mode: d.mode, sim: sc.cls || sc.gen ? 'game' : d.sim, heat: d.heat, scenario: sc.id, seed: (d.seed | 0) || 1, start: sc.gen ? (G.byId(M.SIZES, d.size) || M.SIZES[1]).start : sc.start + Math.max(0, M.BONUS.free - left) * M.BONUS.share, money: sc.custom ? sc.money : Math.round((sc.money + left * M.BONUS.cash + (L.money || 0)) * diff.money), leader: L.id, home: d.home, draft: d });
}
function meta(S) { return G.m(S, 'meta', { el: [], gov: [], cats: {}, acts: {}, maxMoney: 0, minMoney: 0, draft: null, leader: '', cf: null, goal: null }); }
G.on('newGame', function (S, opt) {
  var m = meta(S), sc = M.scenario(S), L = G.byId(M.LEADERS, opt.leader), own = opt.draft; m.draft = opt.draft || null; m.leader = opt.leader || ''; m.home = opt.home || ''; m.spent0 = 0; m.ease = own && own.ease && M.canEase(own) ? 1 : 0; if (sc.cls) m.hide = !!(own && own.hide); if (own && own.custom && own.custom.hide) m.hide = true;
  if (!own && !opt.scenario) return;
  var sh = G.Model.compute(S).share, t = {}; S.order.forEach(function (p) { t[p] = sh[p]; });
  if (sc.setup) sc.setup(S, opt); if (L) G.fx.apply(S, L.fx);
  /* началният дял остава обещаният, колкото и да са се променили доверието и структурите */
  t.me = opt.start || sc.start; var rest = 0; S.order.forEach(function (p) { if (p !== 'me') rest += t[p]; }); S.order.forEach(function (p) { if (p !== 'me') t[p] *= (100 - t.me) / rest; });
  G.Model.calibrate(S, t); if (sc.cls && S.m.election && S.m.election.base) S.m.election.base.share = G.Model.compute(S).share; S.apMax = Math.round(G.RULES.AP * G.mod(S, 'me', 'ap')); S.ap = S.apMax;
}, 20);
G.addMods(function (S, pid, key) {
  if (pid !== 'me' || !S.m.meta) return; var a = M.scenario(S).mods, L = M.leader(S), v = 1;
  if (a && a[key]) v *= a[key]; if (L && L.mods[key]) v *= L.mods[key]; return v === 1 ? undefined : v;
});
G.on('weekStart', function (S) { var sc = M.scenario(S); if (sc.week && S.cycle === 1) sc.week(S); });

/* ---- Дневник за точките ---- */
G.on('afterAction', function (S, d) { var m = meta(S), a = G.Actions.get(d.id); m.acts[d.id] = (m.acts[d.id] || 0) + 1; if (a) m.cats[a.cat] = (m.cats[a.cat] || 0) + 1; });
/* Какво би дало още дялове: смята се в изборния ден с истинския модел и се показва чак в края */
M.counterfactuals = function (S) {
  var b = G.Model.national(S), out = [], tr = function (id, text, fn) { var C = { order: S.order, parties: Object.assign({}, S.parties, { me: G.clone(S.parties.me) }), att: S.att, gotv: S.gotv, mob: S.mob, salience: S.salience, turnoutMood: S.turnoutMood }; fn(C.parties.me, C); out.push({ id: id, text: text, d: Math.round((G.Model.national(C) - b) * 100) / 100 }); };
  tr('trust', 'Доверие с 10 точки по-високо', function (me) { me.trust = c(me.trust + 10, 0, 100); });
  tr('ent', 'Ентусиазъм с 20 точки по-висок', function (me) { me.ent = c(me.ent + 20, 0, 100); });
  tr('unity', 'Единство 85 в изборния ден', function (me) { me.unity = Math.max(me.unity, 85); });
  var big = G.REGIONS.slice().sort(function (x, y) { return y.voters - x.voters; }).slice(0, 10);
  tr('org', 'Структури с две нива по-високи в десетте най-големи района', function (me) { big.forEach(function (r) { me.org[r.id] = c((me.org[r.id] || 0) + 2, 0, 5); }); });
  tr('gotv', 'Извеждане на вота (+10%) в десетте най-големи района', function (me, C) { C.gotv = G.clone(S.gotv); big.forEach(function (r) { C.gotv[r.id].me = Math.min(30, (C.gotv[r.id].me || 0) + 10); }); });
  var best = null; G.ISSUES.forEach(function (i) { [-1, 1].forEach(function (s) { var v = c(Math.round(S.parties.me.issues[i.id]) + s, -2, 2); if (v === S.parties.me.issues[i.id]) return; var P = Object.assign({}, S.parties, { me: Object.assign({}, S.parties.me, { issues: Object.assign({}, S.parties.me.issues) }) }); P.me.issues[i.id] = v; var d = G.Model.national(Object.assign({}, S, { parties: P })) - b; if (!best || d > best.d) best = { d: d, i: i, s: s }; }); });
  if (best) out.push({ id: 'issue', cost: issueCost(S, best.i.id, best.s), text: 'Програма, която по „' + best.i.name + '“ клони повече към „' + (best.s > 0 ? best.i.hi : best.i.lo) + '“', d: Math.round(best.d * 100) / 100 });
  return out.sort(function (x, y) { return y.d - x.d; });
};
/* Съветът „кажи друго“ винаги идва с цената си */
function issueCost(S, i, s) {
  var D = G.Media; if (!D || !D.issueCost || !D.stanceCost) return ''; var to = c(Math.round(S.parties.me.issues[i]) + s, -2, 2), a = D.issueCost(i, S.parties.me.issues[i]), b = D.issueCost(i, to), f = D.stanceCost(S, i, to).fx, o = [];
  if (b - a < -1) o.push(G.num(a - b) + ' млн. € на година от бюджета'); if (f.trust < 0) o.push(G.pct(-f.trust, 1).replace('%', '') + ' точки доверие'); if (f.unity < 0) o.push(G.pct(-f.unity, 1).replace('%', '') + ' точки единство');
  return o.length ? 'Цената: ' + o.join(', ') + '. Завоят се помни.' : 'Завоят по средата на кампанията се помни.';
}
function record(S) {
  var m = meta(S), r = S.result; if (!r || !r.share || m.el.some(function (e) { return e.c === S.cycle || (e.share === r.share.me && e.seats === (r.seats || {}).me); })) return;
  var ids = Object.keys(r.share).filter(function (p) { return p !== 'oth'; }).sort(function (a, b) { return r.share[b] - r.share[a]; }), top = {}, first = 0, win = [];
  ids.forEach(function (p) { top[p] = Math.round(r.share[p] * 100) / 100; });
  for (var k in r.reg || {}) { var s = r.reg[k].share; if (s && ids.every(function (p) { return (s[p] || 0) <= s.me; })) { first++; win.push(+k); } }
  m.el.push({ c: S.cycle, w: S.week, share: r.share.me, seats: (r.seats || {}).me || 0, allSeats: G.clone(r.seats || {}), rank: ids.indexOf('me') + 1, all: top, regWon: first, won: win, turnout: r.turnout, trust: S.parties.me.trust, unity: S.parties.me.unity, spent: S.spent - (m.spent0 || 0), dark: m.cats.dark || 0, money: S.money });
  m.spent0 = S.spent;
}
G.on('phase', function (S, ph) {
  var m = meta(S);
  if (ph === 'campaign' && S.spent < m.spent0) m.spent0 = 0;
  if (ph === 'election') { m.cf = M.counterfactuals(S); m.cfc = S.cycle; }
  if (ph === 'coalition' || ph === 'government' || ph === 'over') record(S);
  if (S.gov && S.gov.type && ph === 'government' && !m.gov.some(function (g) { return g.c === S.cycle; })) m.gov.push({ c: S.cycle, expert: !!S.gov.expert, type: S.gov.type, pm: S.gov.pm, partners: (S.gov.partners || []).slice(), seats: S.gov.seats, trust: S.parties.me.trust });
  if (ph === 'over') M.finish(S); M.check(S);
}, 50);

/* ---- Точки и ранг ---- */
M.RANKS = [[0, 'Листовка на вятъра', 'Още в понеделник никой не помнеше кампанията ти.'], [200, 'Почетен кандидат', 'Името ти остана в бюлетината, а опитът при теб.'], [350, 'Резерва на листата', 'Съвсем малко не стигна, за да влезеш в залата.'], [500, 'Народен представител', 'Имаш място, микрофон и пропуск за паркинга.'], [650, 'Партиен лидер', 'Когато говориш, другите си водят бележки.'], [820, 'Държавна фигура', 'Решенията ти ще се изучават и дълго ще се спори за тях.'], [1000, 'Легенда на щаба', 'Стратезите на съперниците искат записките ти.']];
/* отчети от миналите мандати (архив) и от сегашния */
function govRec(S) { var l = (Array.isArray(S.m.archive) ? S.m.archive : []).map(function (a) { return a && a.record; }), r = S.gov && S.m.government && S.m.government.record; if (r) l.push(r); return l.filter(function (x) { return x && typeof x === 'object'; }); }
function numOf(o, keys) { for (var i = 0; i < keys.length; i++) { var v = o[keys[i]]; if (typeof v === 'number' && isFinite(v)) return v; if (Array.isArray(v)) return v.length; } return 0; }
M.score = function (S) {
  record(S); var m = meta(S), me = S.parties.me, E = m.el, best = E.slice().sort(function (a, b) { return b.share - a.share; })[0], cats = [], why, v, d = G.Engine.diff(S);
  why = []; v = 0;
  if (best) { v = c(best.share * 2.4, 0, 75) + (best.seats ? 8 : 0) + (best.rank === 1 ? 17 : best.rank === 2 ? 9 : best.rank === 3 ? 5 : 0); why.push('Най-добър вот: ' + G.pct(best.share) + ' и ' + G.pl(best.seats, 'място', 'места') + '.'); why.push(best.rank === 1 ? 'Първа политическа сила.' : 'Място в класирането: ' + best.rank + '.'); if (E.length > 1) { v += 6; why.push('Изиграни кампании: ' + E.length + '.'); } } else why.push('Играта приключи преди вота.');
  cats.push({ id: 'result', name: 'Резултат', icon: 'vote', w: .4, v: c(v, 0, 100), why: why });
  why = []; v = 0; var g = m.gov.concat(S.gov && !m.gov.length ? [S.gov] : []), rec = govRec(S);
  if (g.length) { var led = g.some(function (x) { return x.pm === 'me'; }), part = g.some(function (x) { return x.type !== 'opposition'; }); v += led ? 25 : part ? 18 : 12; why.push(led ? (g.every(function (x) { return x.pm !== 'me' || x.expert; }) ? 'Партията води кабинета с премиер експерт.' : 'Премиерът е от партията.') : part ? 'Партньор в правителството.' : 'Опозиция в парламента.');
    var laws = 0, kept = 0, broken = 0, terms = 0, appr = 0; rec.forEach(function (x) { laws += numOf(x, ['passed', 'laws', 'lawsPassed']); kept += numOf(x, ['kept', 'promisesKept']); broken += numOf(x, ['broken', 'promisesBroken']); appr = Math.max(appr, numOf(x, ['approval'])); terms += numOf(x, ['turns', 'months', 'quarters', 'weeks', 'survived']); });
    var mine = 0, state = 0, nst = 0; rec.forEach(function (x) { mine += numOf(x, ['mine']); var I = x.indicators; if (!I || !I.start || !I.end || !G.Government) return; G.Government.IND.forEach(function (d) { var y = (I.end[d.id] - I.start[d.id]) * (d.low ? -1 : 1) / (d.d ? 1.2 : 8); state += c(y, -1, 1); nst++; }); });
    if (nst) { var sv = Math.round(state / nst * 45); v += (part ? sv : sv * .3) + 15; why.push('Държавата след теб: ' + (sv > 6 ? 'по-добре отпреди.' : sv < -6 ? 'по-зле отпреди.' : 'почти същата.')); }
    if (mine) { v += Math.min(15, mine * 4); } if (laws) why.push('Приети закони: ' + laws + ', твои: ' + mine + '.'); if (kept || broken) { v += Math.min(25, kept * 7) - broken * 7; why.push('Обещания към хора и партии: ' + G.pl(kept, 'спазено', 'спазени') + ', ' + G.pl(broken, 'нарушено', 'нарушени') + '.'); } if (terms) { v += Math.min(5, terms * .3); why.push('Тримесечия: ' + terms + '.'); } if (appr) { v += c((appr - 40) * .5, -8, 12); why.push('Средно одобрение: ' + Math.round(appr) + '%.'); } if (S.gov && typeof S.gov.stab === 'number' && part) { v += S.gov.stab * .03; why.push('Стабилност на кабинета: ' + Math.round(S.gov.stab) + ' от 100.'); }
  } else why.push('Без участие в управлението.');
  var own = G.Editor && G.Editor.of(S), stop = own && own.goal.k !== 'gov' && !g.length; /* сценарият свършва с вота: управлението не влиза в сметката */
  if (!stop) cats.push({ id: 'power', name: 'Управление', icon: 'landmark', w: .25, v: c(v, 0, 100), why: why });
  var dark = m.cats.dark || 0, over = E.some(function (e) { return e.spent > G.RULES.SPEND_CAP; }); v = me.trust * .75 + (100 - S.risk) * .15 + (dark ? -7 * dark : 12) - (over ? 25 : 0);
  why = ['Доверие в края: ' + Math.round(me.trust) + ' от 100.', dark ? 'Рискови ходове: ' + dark + '.' : 'Нито един рисков ход.']; if (over) why.push('Законовият таван на разходите е надхвърлен.');
  cats.push({ id: 'honest', name: 'Почтеност', icon: 'scale', w: .2, v: c(v, 0, 100), why: why });
  var org = 0, k; for (k in me.org) org += me.org[k]; v = me.unity * .45 + Math.min(40, org * .7) + c(S.money / 8000, -15, 15);
  cats.push({ id: 'party', name: 'Партия', icon: 'users', w: .15, v: c(v, 0, 100), why: ['Единство: ' + Math.round(me.unity) + ' от 100.', 'Структури: ' + G.num(org) + ' нива общо.', 'В касата: ' + G.eur(S.money) + '.'] });
  if (stop) cats.forEach(function (x) { x.w = Math.round(x.w / .75 * 100) / 100; });
  cats.forEach(function (x) { x.v = Math.round(x.v); });
  var sc = M.scenario(S), goal = false; try { goal = !!sc.goal.test(S, m); } catch (e) {}
  var coef = { easy: .8, normal: 1, hard: 1.2, iron: 1.4 }[d.id] || 1, base = G.sum(cats.map(function (x) { return x.v * x.w; })) * 10, total = Math.round(base * coef + (goal ? 100 : 0)), inn = best && best.seats > 0, rank = M.RANKS.filter(function (r) { return total >= r[0]; }).pop(); if (inn && total < 500) rank = inGov(m) ? [0, 'Партньор във властта', (S.m.government && S.m.government.stage === 'fell' || (S.m.archive || []).some(function (a) { return a && a.fell; })) ? 'Влезе в правителство, но то не изкара целия мандат.' : rec.length ? 'Участва в управлението и остави следа в него.' : 'Влезе в правителство. Оттук нататък те съдят по делата.'] : [0, 'Депутат от последния ред', 'Вече си в залата. Остава и да се чуе, че си там.']; if (!inn && total >= 500) rank = M.RANKS[2];
  return { cats: cats, base: Math.round(base), coef: coef, goal: goal, goalText: sc.goal.text, total: total, rank: rank[1], line: rank[2], best: best || null };
};
/* Записва равносметката и рекорда веднъж */
M.records = function () { var r = store.get('records'); return Array.isArray(r) ? r : []; };
M.finish = function (S) {
  var m = meta(S), s = M.score(S); if (m.done) return s; var L = M.records(), old = L[0] ? L[0].total : 0;
  m.done = { total: s.total, record: s.total > old, prev: old }; m.goal = s.goal; if (M.scenario(S).gen || !s.best) { m.done.record = false; return s; } /* готовият резултат не е рекорд */
  L.push({ total: s.total, name: S.parties.me.name, sc: S.scenario, diff: S.difficulty, share: s.best ? Math.round(s.best.share * 10) / 10 : 0, seats: s.best ? s.best.seats : 0, goal: s.goal, seed: S.seed, t: Date.now() });
  L.sort(function (a, b) { return b.total - a.total; }); store.set('records', L.slice(0, 20));
  if (s.goal) { var g = store.get('goals') || []; if (g.indexOf(S.scenario) < 0) { g.push(S.scenario); store.set('goals', g); } }
  M.check(S); return s;
};

/* ---- Записи ---- */
var PH = ['campaign', 'election', 'coalition', 'government', 'over'];
function num(x) { return typeof x === 'number' && isFinite(x); }
/* → true или причината, поради която записът не става */
M.validate = function (S) {
  try {
    if (!S || typeof S !== 'object') return 'Записът е празен.'; if (S.v !== 1) return 'Записът е от друга версия на играта.'; if (PH.indexOf(S.phase) < 0) return 'Непознат етап на играта.';
    if (!['week', 'weeks', 'cycle', 'ap', 'apMax', 'money', 'spent', 'energy', 'infl', 'xp', 'risk', 'rng', 'turnoutMood'].every(function (k) { return num(S[k]); })) return 'Липсват основни числа.';
    if (Math.abs(S.money) > 5e7 || S.energy < -1 || S.energy > 150 || S.apMax > 20 || S.ap > 30 || S.week > 60 || S.cycle > 200 || Math.abs(S.infl) > 1000 || S.xp > 1e5) return 'Числата в записа са извън правилата на играта.';
    if (!['queue', 'log', 'polls', 'hist', 'order'].every(function (k) { return Array.isArray(S[k]); }) || !['m', 'flags', 'used', 'stats', 'salience', 'gotv', 'mob', 'att'].every(function (k) { return S[k] && typeof S[k] === 'object'; })) return 'Записът е непълен.';
    var ids = ['me'].concat(G.RIVALS.map(function (r) { return r.id; }), 'oth'); if (S.order.join() !== ids.join()) return 'Партиите в записа не съвпадат.';
    for (var i = 0; i < ids.length; i++) { var p = S.parties[ids[i]]; if (!p || typeof p.name !== 'string' || !/^#[0-9a-f]{6}$/i.test(p.color) || !/^[a-z0-9-]+$/.test(p.icon) || !['trust', 'unity', 'ent', 'momentum', 'base'].every(function (k) { return num(p[k]); }) || !p.issues || !p.org || !p.reg || !p.aff || !Array.isArray(p.pos)) return 'Повредени данни за партия.'; if (['trust', 'unity', 'ent'].some(function (k) { return p[k] < -1 || p[k] > 101; })) return 'Числата в записа са извън правилата на играта.'; }
    if (!G.REGIONS.every(function (r) { return S.gotv[r.id] && S.att[r.id] && G.GROUPS.every(function (g) { return S.att[r.id][g.id]; }); })) return 'Липсват райони.';
    if (!num(G.Model.national(S))) return 'Числата в записа са повредени.';
    if (S.queue.some(function (q) { return !q || typeof q.type !== 'string' || !Object.prototype.hasOwnProperty.call(G.scenes, q.type); })) return 'В записа има непозната ситуация.';
    if (S.queue.some(function (q) { return q.type === 'situation' && !G.Events.get(q.id) && !G.Editor.knows(S, q.id); })) return 'В записа има непозната ситуация.';
    try { var probe = G.clone(S); if (!isFinite(G.Model.national(probe))) return 'Числата в записа не съвпадат.'; if (probe.phase === 'campaign') { G.Economy.path(probe, 'me'); G.Media.programBudget(probe); } } catch (e) { return 'Записът е повреден.'; }
    return true;
  } catch (e) { return 'Записът е повреден.'; }
};
M.pack = function (S, label) { return { v: M.SAVE_V, t: Date.now(), label: label || '', party: S.parties.me.name, color: S.parties.me.color, icon: S.parties.me.icon, week: S.week, weeks: S.weeks, cycle: S.cycle, phase: S.phase, diff: S.difficulty, sc: S.scenario, S: S }; };
M.read = function (k) { var p = store.get(k); return p && p.v === M.SAVE_V && p.S && typeof p.S === 'object' && typeof p.party === 'string' && isFinite(p.t) && p.phase ? p : null; };
/* Има автоматичен запис, но не може да се прочете */
M.broken = function () { return store.has('auto') && !M.read('auto'); };
M.lastSave = null;
/* Един раздел държи записа. Старият раздел спира да пише, докато играчът не избере „Продължи тук“ */
M.TAB = String(Math.random()).slice(2, 10);
M.claim = function () { store.set('owner', M.TAB); M.lost = false; };
M.owns = function () { var o = store.get('owner'); return !o || o === M.TAB; };
/* Недовършената игра се пази в „Предишна игра“, преди нова да заеме автоматичния запис */
M.keepOld = function () { var a = store.get('auto'), r = M.read('auto'); if (a && r && r.phase !== 'over') { store.set('prev', a); return r; } return null; };
/* Връщане на предишната игра: двете си сменят местата, за да няма втори опит */
M.loadPrev = function () { var r = M.load('prev'); if (r.error) return r; if (!M.keepOld()) store.del('prev'); return r; };
G.save = function (S) { if (!S || S.phase === 'start' || !S.parties) return false; if (!M.owns()) { if (!M.lost) { M.lost = true; if (M.onLost) M.onLost(); } return false; } try { var was = M.lastSave; M.lastSave = store.set('auto', M.pack(S)); if (M.lastSave === 'mem' && was !== 'mem' && M.onMem) M.onMem(); return M.lastSave; } catch (e) { return false; } };
M.canSlot = function (S) { return !G.Engine.diff(S).iron; };
M.saveSlot = function (S, i, label) { if (!M.canSlot(S) || i < 1 || i > M.SLOTS) return false; try { return store.set('slot' + i, M.pack(S, String(label || '').slice(0, 40))); } catch (e) { return false; } };
/* → {S} или {error} */
M.load = function (k) { var p = M.read(k); if (!p) return { error: 'Няма запис на това място.' }; var ok = M.validate(p.S); return ok === true ? { S: p.S } : { error: ok }; };
M.drop = function (k) { store.del(k); };

var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function enc(s) { var u = unescape(encodeURIComponent(s)), o = ''; for (var i = 0; i < u.length; i += 3) { var n = u.charCodeAt(i) << 16 | (u.charCodeAt(i + 1) || 0) << 8 | (u.charCodeAt(i + 2) || 0); o += B64[n >> 18] + B64[n >> 12 & 63] + (i + 1 < u.length ? B64[n >> 6 & 63] : '') + (i + 2 < u.length ? B64[n & 63] : ''); } return o; }
function dec(s) { var o = [], b = 0, n = 0; for (var i = 0; i < s.length; i++) { var x = B64.indexOf(s[i]); if (x < 0) throw Error('b64'); b = (b << 6 | x) & 0xffffff; n += 6; if (n >= 8) { n -= 8; o.push(String.fromCharCode(b >> n & 255)); } } return decodeURIComponent(escape(o.join(''))); }
function sum(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }
M.exportText = function (S) { var b = enc(JSON.stringify(S)); return '240.' + M.SAVE_V + '.' + sum(b) + '.' + b; };
/* Чужд текст: проверка на сбора, на формата и чистене на знаците, които биха могли да станат код */
function clean(o, deep) { if (deep > 30) throw Error('deep'); if (typeof o === 'string') return o.replace(/</g, '‹').replace(/"/g, '”'); if (Array.isArray(o)) return o.map(function (x) { return clean(x, deep + 1); }); if (o && typeof o === 'object') { var r = {}; Object.keys(o).forEach(function (k) { if (/[<"]|__proto__/.test(k)) throw Error('key'); r[k] = clean(o[k], deep + 1); }); return r; } return o; }
M.importText = function (txt) {
  var p = String(txt || '').replace(/\s+/g, '').split('.'); if (!p[0]) return { error: 'Полето е празно.' };
  if (p.length !== 4 || p[0] !== '240') return { error: 'Това не прилича на запис от играта. Текстът трябва да започва с „240.“.' };
  if (+p[1] !== M.SAVE_V) return { error: 'Записът е от друга версия на играта.' }; if (sum(p[3]) !== p[2]) return { error: 'Текстът е непълен или променен. Копирай го отново, целия.' };
  try { var S = clean(JSON.parse(dec(p[3])), 0), ok = M.validate(S); return ok === true ? { S: S } : { error: ok }; } catch (e) { return { error: 'Записът е повреден и не може да се прочете.' }; }
};

/* ---- Постижения ---- t(S, m) се проверява след действие, седмица и смяна на етап; hid = скрито до отключване */
function e1(m, f) { return (m.el || []).some(f); }
function orgN(S, l) { var n = 0; for (var k in S.parties.me.org) if (S.parties.me.org[k] >= l) n++; return n; }
function diffId(S) { return S.difficulty; }
function poll(S) { return S.polls && S.polls[0] && S.polls[0].s ? S.polls[0].s : null; }
M.ACH = [
  { id: 'first', name: 'Първа крачка', icon: 'sprout', d: 'Направи първото си действие.', t: function (S) { return S.stats.actions >= 1; } },
  { id: 'hundred', name: 'Сто неща за вършене', icon: 'activity', d: 'Направи 100 действия в една игра.', t: function (S) { return S.stats.actions >= 100; } },
  { id: 'org10', name: 'Имаме клуб', icon: 'network', d: 'Структури в 10 района.', t: function (S, m) { return m.acts.org >= 5 && orgN(S, 1) >= 10; } },
  { id: 'orgall', name: 'Навсякъде', icon: 'map', d: 'Структури във всички 31 района и в чужбина.', t: function (S, m) { return m.acts.org >= 5 && orgN(S, 1) >= 32; } },
  { id: 'org5', name: 'Крепост', icon: 'landmark', d: 'Структура на най-високо ниво в един район.', t: function (S, m) { return m.acts.org >= 1 && orgN(S, 5) >= 1; } },
  { id: 'rally', name: 'Гласът пресипна', icon: 'megaphone', d: '12 митинга в една игра.', t: function (S, m) { return m.acts.rally >= 12; } },
  { id: 'doors', name: 'Здравейте, един въпрос', icon: 'door-open', d: '20 обиколки от врата на врата.', t: function (S, m) { return m.acts.doors >= 20; } },
  { id: 'gotv', name: 'Хайде, ставай', icon: 'vote', d: 'Изведи вота 8 пъти в една игра.', t: function (S, m) { return m.acts.gotv >= 8; } },
  { id: 'fund', name: 'Всяко евро е вписано', icon: 'hand-coins', d: '10 вечери за дарители.', t: function (S, m) { return m.acts.fund >= 10; } },
  { id: 'rich', name: 'Пълна каса', icon: 'piggy-bank', d: 'Събери половин милион евро в касата, ако сценарият не ти ги дава наготово.', t: function (S) { return S.money >= 5e5; } },
  { id: 'debt', name: 'На червено', icon: 'wallet', d: 'Приключи седмица с празна каса.', hid: 1, t: function (S, m) { return m.minMoney < 0; } },
  { id: 'debtback', name: 'Счетоводно чудо', icon: 'trending-up', d: 'От минус до над 100 000 € в касата.', hid: 1, t: function (S, m) { return m.minMoney < 0 && S.money >= 1e5; } },
  { id: 'trust', name: 'Държи на думата си', icon: 'shield-check', d: 'Доверие 80.', t: function (S) { return S.parties.me.trust >= 80; } },
  { id: 'unity', name: 'Като един', icon: 'users', d: 'Единство 92.', t: function (S) { return S.parties.me.unity >= 92; } },
  { id: 'tired', name: 'Още едно кафе', icon: 'coffee', d: 'Свали енергията на лидера под 8.', hid: 1, t: function (S) { return S.energy < 8; } },
  { id: 'sleep', name: 'Наспан лидер', icon: 'cloud-off', d: '8 почивни дни в една игра.', hid: 1, t: function (S, m) { return m.acts.rest >= 8; } },
  { id: 'poll10', name: 'Двуцифрени', icon: 'chart-line', d: 'Над 10% в проучване.', t: function (S) { var p = poll(S); return p && p.me >= 10 && S.scenario !== 'decline'; } },
  { id: 'poll1', name: 'На върха на графиката', icon: 'trending-up', d: 'Първо място в проучване.', t: function (S) { var p = poll(S); return p && S.scenario !== 'decline' && G.RIVALS.every(function (r) { return (p[r.id] || 0) < p.me; }); } },
  { id: 'friends', name: 'Телефонът звъни', icon: 'handshake', d: 'Отношения над 50 с двама съперници.', t: function (S) { var n = 0; G.RIVALS.forEach(function (r) { if (S.parties.me.rel[r.id] >= 50) n++; }); return n >= 2; } },
  { id: 'enemies', name: 'Сам срещу всички', icon: 'swords', d: 'Отношения под −40 с петима съперници.', hid: 1, t: function (S) { var n = 0; G.RIVALS.forEach(function (r) { if (S.parties.me.rel[r.id] <= -40) n++; }); return n >= 5; } },
  { id: 'enter', name: 'Имаме група', icon: 'door-open', d: 'Премини прага от 4%.', t: function (S, m) { return e1(m, function (e) { return e.seats > 0; }); } },
  { id: 'edge', name: 'На косъм', icon: 'activity', d: 'Влез в парламента с по-малко от 4,5%.', hid: 1, t: function (S, m) { return e1(m, function (e) { return e.seats > 0 && e.share < 4.5; }); } },
  { id: 'almost', name: 'Малко не достигна', icon: 'hourglass', d: 'Остани под прага с поне 3,5%.', hid: 1, t: function (S, m) { return e1(m, function (e) { return e.seats === 0 && e.share >= 3.5; }); } },
  { id: 'seats40', name: 'Цял сектор', icon: 'users-round', d: '40 места в парламента.', t: function (S, m) { return e1(m, function (e) { return e.seats >= 40; }); } },
  { id: 'win', name: 'Първа сила', icon: 'trophy', d: 'Спечели изборите.', t: function (S, m) { return e1(m, function (e) { return e.rank === 1; }); } },
  { id: 'major', name: '121', icon: 'crown', d: 'Самостоятелно мнозинство.', t: function (S, m) { return e1(m, function (e) { return e.seats >= 121; }); } },
  { id: 'sofia', name: 'Трите Софии', icon: 'building', d: 'Първо място в трите столични района.', t: function (S, m) { return e1(m, function (e) { return [23, 24, 25].every(function (r) { return e.won.indexOf(r) >= 0; }); }); } },
  { id: 'abroad', name: 'Поздрави отдалеч', icon: 'plane', d: 'Първо място сред гласовете от чужбина.', t: function (S, m) { return e1(m, function (e) { return e.won.indexOf(32) >= 0; }); } },
  { id: 'half', name: 'Картата смени цвета си', icon: 'map-pinned', d: 'Първо място в 16 района.', t: function (S, m) { return e1(m, function (e) { return e.regWon >= 16; }); } },
  { id: 'pm', name: 'Мандатът е изпълнен', icon: 'landmark', d: 'Премиер от твоята партия.', t: function (S, m) { return m.gov.some(function (g) { return g.pm === 'me'; }); } },
  { id: 'partner', name: 'По-малкият партньор', icon: 'handshake', d: 'Влез в кабинет, воден от друга партия.', t: function (S, m) { return m.gov.some(function (g) { return g.type !== 'opposition' && g.pm && g.pm !== 'me'; }); } },
  { id: 'puzzle', name: 'Майстор на пъзели', icon: 'layers', d: 'Кабинет с поне трима партньори.', t: function (S, m) { return m.gov.some(function (g) { return g.type !== 'opposition' && g.partners.length >= 3; }); } },
  { id: 'oppo', name: 'От другата страна', icon: 'eye', d: 'Стани опозиция.', t: function (S, m) { return m.gov.some(function (g) { return g.type === 'opposition'; }); } },
  { id: 'cycle', name: 'Пак избори', icon: 'refresh-cw', d: 'Започни втора кампания с една и съща партия.', t: function (S) { return S.cycle >= 2; } },
  { id: 'twice', name: 'Два пъти не е случайност', icon: 'medal', d: 'Спечели два пъти поред.', hid: 1, t: function (S, m) { return m.el.some(function (e, i) { return i && e.rank === 1 && m.el[i - 1].rank === 1; }); } },
  { id: 'clean', name: 'Чисти ръце', icon: 'feather', d: 'Първа сила без нито един рисков ход.', t: function (S, m) { return e1(m, function (e) { return e.rank === 1 && !e.dark; }); } },
  { id: 'cheap', name: 'Малък бюджет, голям глас', icon: 'coins', d: 'Поне 10% с по-малко от 350 000 € разходи.', t: function (S, m) { return e1(m, function (e) { return e.share >= 10 && e.spent < 350000; }); } },
  { id: 'hard', name: 'Победа срещу майстори', icon: 'target', d: 'Първа сила на „Стратег“ или по-трудно.', t: function (S, m) { return /hard|iron/.test(diffId(S)) && e1(m, function (e) { return e.rank === 1; }); } },
  { id: 'iron', name: 'Стомана', icon: 'shield', d: 'Първа сила на „Стоманен щаб“.', t: function (S, m) { return diffId(S) === 'iron' && e1(m, function (e) { return e.rank === 1; }); } },
  { id: 'goal', name: 'Сценарист', icon: 'check', d: 'Изпълни целта на един сценарий.', t: function (S, m) { return !!m.goal; } },
  { id: 'goals5', name: 'Пълен репертоар', icon: 'library', d: 'Изпълни целите на пет различни сценария.', t: function () { return (store.get('goals') || []).length >= 5; } },
  { id: 'reader', name: 'Прочете и дребния шрифт', icon: 'book-open', d: 'Отвори 12 статии в енциклопедията.', t: function () { return false; } }
];
M.achieved = function () { if (!M._ach) M._ach = store.get('ach') || {}; return M._ach; };
M.onAchieve = null;
M.achieve = function (id) { var a = G.byId(M.ACH, id), L = M.achieved(); if (!a || L[id]) return false; var now = store.get('ach'); if (now && typeof now === 'object') for (var k in now) L[k] = L[k] || now[k]; /* друг раздел може да е добавил свои */ L[id] = Date.now(); store.set('ach', L); if (M.onAchieve) M.onAchieve(a); return true; };
M.check = function (S) { if (quiet || !S || !S.stats || S.phase === 'start' || M.scenario(S).gen) return; var m = meta(S), L = M.achieved(); m.minMoney = Math.min(m.minMoney, S.money); m.maxMoney = Math.max(m.maxMoney, S.money);
  M.ACH.forEach(function (a) { if (L[a.id]) return; try { if (a.t(S, m)) M.achieve(a.id); } catch (e) {} }); };
G.on('afterAction', M.check, 50); G.on('weekStart', M.check, 50);
})();
