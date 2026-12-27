/* Основни данни: групи, теми, райони, партии, трудности. Партиите са измислени. */
(function () {
'use strict';
/* turn: каква част от групата гласува по правило */
G.GROUPS = [
  { id: 'youth',    name: 'Младите',            icon: 'headphones',     turn: .38, about: '18–30 г., градове и университети' },
  { id: 'seniors',  name: 'Пенсионерите',       icon: 'coffee',         turn: .62, about: 'Най-редовните гласоподаватели' },
  { id: 'families', name: 'Работещите семейства', icon: 'baby',         turn: .50, about: 'Заплата, наем, детска градина' },
  { id: 'business', name: 'Бизнесът',           icon: 'briefcase',      turn: .56, about: 'От квартален магазин до ИТ фирма' },
  { id: 'public',   name: 'Учителите и лекарите', icon: 'graduation-cap', turn: .60, about: 'Училища, университети и болници' },
  { id: 'regions',  name: 'Малките градове',    icon: 'tractor',        turn: .48, about: 'И селата, далеч от столицата' },
  { id: 'lost',     name: 'Разочарованите',     icon: 'cloud-off',      turn: .13, about: 'Не гласуват. Който ги върне, обръща изборите' },
  { id: 'diaspora', name: 'Българите в чужбина', icon: 'plane',         turn: .30, about: 'Гласовете им се броят в общия резултат за страната' }
];
/* Позицията по тема е от -2 (lo) до +2 (hi). */
G.ISSUES = [
  { id: 'tax',     name: 'Данъци',            icon: 'percent',   lo: 'по-високи данъци за богатите', hi: 'ниски и плоски данъци' },
  { id: 'welfare', name: 'Пенсии и помощи',   icon: 'hand-heart', lo: 'строг бюджет',                 hi: 'щедри пенсии и помощи' },
  { id: 'health',  name: 'Здравеопазване',    icon: 'heart-pulse', lo: 'повече частни услуги',        hi: 'повече държавни болници' },
  { id: 'edu',     name: 'Образование',       icon: 'book-open', lo: 'избор и конкуренция между училища', hi: 'повече пари за държавното училище' },
  { id: 'order',   name: 'Сигурност',         icon: 'shield',    lo: 'повече лични свободи',         hi: 'повече полиция и ред' },
  { id: 'justice', name: 'Съдебна реформа',   icon: 'scale',     lo: 'малки, постепенни промени',    hi: 'бърза и дълбока реформа' },
  { id: 'local',   name: 'Региони',           icon: 'map-pinned', lo: 'пари там, където има растеж', hi: 'повече пари за изоставащите области' },
  { id: 'green',   name: 'Енергия и природа', icon: 'leaf',      lo: 'въглища и евтин ток',          hi: 'бърз зелен преход' },
  { id: 'europe',  name: 'Външна политика',   icon: 'globe',     lo: 'повече национален суверенитет', hi: 'по-дълбока евроинтеграция' },
  { id: 'digital', name: 'Администрация',     icon: 'monitor-smartphone', lo: 'гишета и запазен щат', hi: 'дигитални услуги и по-малък щат' }
];
/* [идеал, тежест] на групата по всяка тема, в реда на G.ISSUES */
G.IDEALS = {
  youth:    [[0,.6],[0,.4],[0,.6],[1,1],[-1.5,1.1],[1.5,1],[0,.4],[1.5,1.2],[1.5,1.1],[2,1.2]],
  seniors:  [[-1,.6],[2,2],[1.5,1.6],[1,.4],[1.5,1.1],[0,.5],[1,.7],[-1,.7],[-.5,.7],[-1.5,.8]],
  families: [[.5,1.2],[.5,.9],[1,1.3],[1,1.5],[.5,.9],[1,.7],[.5,.7],[0,.6],[.5,.6],[1,.7]],
  business: [[2,2],[-1.5,1.1],[-1,.7],[-.5,.5],[.5,.6],[1.5,1.2],[-.5,.5],[-.5,.9],[1.5,1],[1.5,1.2]],
  public:   [[-1,1],[1,.9],[1.5,1.7],[2,1.8],[0,.5],[.5,.7],[.5,.6],[.5,.5],[.5,.7],[.5,.4]],
  regions:  [[0,.7],[1.5,1.1],[1.5,1.2],[1,.7],[1.5,.9],[0,.5],[2,2.1],[-1.5,1],[-1,.8],[-1,.7]],
  lost:     [[0,.8],[1,1],[1,1],[.5,.5],[1,1],[2,2.2],[1,1],[-.5,.5],[-1,.9],[0,.4]],
  diaspora: [[.5,.7],[0,.4],[.5,.9],[.5,.7],[0,.5],[2,2],[1,.9],[.5,.5],[1,1.4],[2,1.6]]
};
/* Мандати: решения № 4449-НС и 4510-НС на ЦИК от февруари 2026 г. (сбор 240).
   u: градски характер, a: възраст, b: стопанска активност (0–1). hot: тема, която тежи повече тук. */
G.REGIONS = [
  [1,'Благоевград',11,.5,.35,.45,'local'],[2,'Бургас',14,.62,.4,.6,'order'],[3,'Варна',16,.75,.35,.7,'order'],
  [4,'Велико Търново',8,.52,.6,.45,'edu'],[5,'Видин',4,.35,.95,.15,'local'],[6,'Враца',6,.4,.75,.35,'green'],
  [7,'Габрово',4,.62,.9,.6,'tax'],[8,'Добрич',5,.4,.65,.35,'local'],[9,'Кърджали',5,.3,.5,.3,'local'],
  [10,'Кюстендил',4,.4,.9,.2,'health'],[11,'Ловеч',4,.4,.85,.35,'local'],[12,'Монтана',4,.35,.9,.2,'local'],
  [13,'Пазарджик',8,.4,.5,.45,'order'],[14,'Перник',4,.6,.75,.3,'green'],[15,'Плевен',8,.45,.75,.35,'health'],
  [16,'Пловдив – град',12,.95,.4,.8,'tax'],[17,'Пловдив – област',11,.3,.5,.6,'local'],[18,'Разград',4,.3,.65,.35,'local'],
  [19,'Русе',7,.62,.7,.55,'green'],[20,'Силистра',4,.32,.75,.2,'local'],[21,'Сливен',6,.45,.4,.3,'edu'],
  [22,'Смолян',4,.4,.8,.35,'local'],[23,'София – юг',19,1,.3,1,'digital'],[24,'София – изток',13,1,.35,.85,'green'],
  [25,'София – запад',14,.95,.35,.75,'health'],[26,'София – област',8,.4,.6,.6,'local'],[27,'Стара Загора',11,.55,.55,.6,'green'],
  [28,'Търговище',4,.32,.6,.3,'local'],[29,'Хасково',8,.45,.65,.35,'order'],[30,'Шумен',6,.45,.6,.35,'edu'],
  [31,'Ямбол',4,.42,.75,.25,'health'],[32,'Чужбина',0,.9,.1,.5,'digital']
].map(function (r) {
  var u = r[3], a = r[4], b = r[5];
  var mix = r[0] === 32 ? { youth: .10, seniors: .01, families: .08, business: .03, public: .02, regions: 0, lost: .01, diaspora: .75 }
    : { youth: 10 + 8 * u - 4 * a, seniors: 17 + 11 * a, families: 19 + 4 * u, business: 6 + 8 * b, public: 11 + 2 * u, regions: 34 * (1 - u), lost: 15 + 4 * (1 - b), diaspora: 0 };
  var t = 0, k; for (k in mix) t += mix[k]; for (k in mix) mix[k] /= t;
  return { id: r[0], name: r[1], seats: r[2], urban: u, age: a, biz: b, hot: r[6], mix: mix, voters: r[0] === 32 ? 560000 : r[2] * 26800 };
});
/* Активност по райони спрямо средната. Кърджали (най-ниска) и София (най-висока) следват вота на 19.04.2026, останалите са приблизителни */
(function () { var K = { 9: .6, 18: .8, 28: .83, 20: .88, 30: .9, 21: .86, 8: .9, 13: .94, 5: .93, 2: .94, 3: .96, 29: .96, 12: .98, 17: .98, 19: 1, 22: 1.05, 7: 1.06, 14: 1.07, 26: 1.05, 16: 1.06, 23: 1.13, 24: 1.1, 25: 1.08 }, a = 0, b = 0;
  G.REGIONS.forEach(function (r) { r.tk = K[r.id] || 1; if (r.id !== 32) { a += r.voters * r.tk; b += r.voters; } }); G.REGIONS.forEach(function (r) { if (r.id !== 32) r.tk = Math.round(r.tk * b / a * 1000) / 1000; }); })();
G.region = function (id) { return G.REGIONS[id - 1]; };

/* Съперници. aff: симпатии по групи (точки), reg: силни райони, pos: компас ±20, start: начален дял %.
   style: нрав за изкуствения интелект (attack, ground, media, focus = групи, към които се стреми). */
G.RIVALS = [
  { id: 'red', name: 'Ред и работа', short: 'РР', icon: 'gavel', color: '#4f7bd8', start: 28, pos: [15,-10],
    line: 'Пазарна икономика, силна полиция, малко нови правила.', leader: 'Виктор Каменов',
    issues: [2,-1,-1,0,2,0,0,-1,1,1], aff: { business: 7, families: 4, seniors: 1, regions: 2, youth: -3, public: -1, lost: -6, diaspora: -3 },
    reg: { 17: 4, 2: 4, 27: 3, 26: 4, 13: 3, 29: 2 }, style: { attack: .5, ground: .8, media: .8, focus: ['business','families','regions'] }, trust: 45, org: 4 },
  { id: 'hora', name: 'Заедно за хората', short: 'ЗХ', icon: 'handshake', color: '#d8554f', start: 17, pos: [-16,4],
    line: 'Повече държава в икономиката, по-високи пенсии и помощи.', leader: 'Стефка Радулова',
    issues: [-2,2,2,2,0,0,1,0,0,-2], aff: { seniors: 9, public: 5, regions: 3, families: 0, youth: -6, business: -9, lost: -2, diaspora: -8 },
    reg: { 14: 4, 10: 4, 12: 3, 5: 3, 15: 3, 6: 3 }, style: { attack: .3, ground: .9, media: .5, focus: ['seniors','public','regions'] }, trust: 48, org: 4 },
  { id: 'nova', name: 'Ясен глас', short: 'ЯГ', icon: 'megaphone', color: '#d467ab', start: 12, pos: [1,-13],
    line: 'Нови хора, силни думи, референдум по всеки голям въпрос.', leader: 'Борис Лилов',
    issues: [0,1,0,0,1,2,1,-1,-1,0], aff: { lost: 10, families: 2, diaspora: 4, youth: 1, seniors: -2, regions: 2, business: -3, public: -4 },
    reg: { 2: 3, 21: 3, 3: 3, 31: 2 }, style: { attack: .9, ground: .3, media: 1, focus: ['lost','families','diaspora'] }, trust: 42, org: 2 },
  { id: 'prog', name: 'Прогрес 21', short: 'П21', icon: 'rocket', color: '#8a6fe0', start: 12, pos: [8,14],
    line: 'Съдебна реформа, дигитална държава, повече Европа.', leader: 'Елица Томанова',
    issues: [1,-1,0,1,-1,2,-1,1,2,2], aff: { youth: 7, business: 5, diaspora: 7, public: 2, families: 2, seniors: -8, regions: -8, lost: -3 },
    reg: { 23: 7, 24: 5, 25: 4, 16: 4, 3: 3 }, style: { attack: .5, ground: .4, media: .9, focus: ['youth','business','diaspora'] }, trust: 52, org: 2 },
  { id: 'narod', name: 'Народен път', short: 'НП', icon: 'flag', color: '#a5713f', start: 10, pos: [-6,-17],
    line: 'Суверенитет, традиции и твърда ръка.', leader: 'Огнян Стоев',
    issues: [-1,1,1,1,2,0,1,-2,-2,-1], aff: { regions: 5, lost: 6, seniors: 4, families: 0, public: -2, business: -5, youth: -5, diaspora: 1 },
    reg: { 3: 4, 31: 3, 4: 2, 29: 3, 14: 2 }, style: { attack: .95, ground: .4, media: .8, focus: ['regions','lost','seniors'] }, trust: 40, org: 2 },
  { id: 'reg', name: 'Регионален съюз', short: 'РС', icon: 'landmark', color: '#3f9fc4', start: 10, pos: [6,-2],
    line: 'Силни кметове, пътища и сделки. Нашата област е на първо място.', leader: 'Хари Маринов',
    issues: [1,1,0,0,0,-2,2,-1,0,-1], aff: { regions: 10, business: 1, seniors: 1, families: -1, youth: -6, public: -1, lost: -3, diaspora: -4 },
    reg: { 22: 12, 5: 11, 8: 10, 21: 9, 11: 8, 1: 7, 12: 7 }, style: { attack: .2, ground: 1, media: .2, focus: ['regions','business'] }, trust: 38, org: 4 },
  { id: 'eco', name: 'Зелен избор', short: 'ЗИ', icon: 'leaf', color: '#3fae74', start: 5, pos: [-9,16],
    line: 'Чист въздух и вода, права на общностите, градски транспорт.', leader: 'Мая Вълчева',
    issues: [-1,1,1,1,-2,1,0,2,1,1], aff: { youth: 8, public: 4, families: 1, diaspora: 3, business: -3, seniors: -5, regions: -5, lost: -1 },
    reg: { 24: 4, 16: 3, 19: 5, 23: 3, 22: 3 }, style: { attack: .3, ground: .5, media: .6, focus: ['youth','public'] }, trust: 58, org: 1 }
];
G.ISSUE_IDS = G.ISSUES.map(function (i) { return i.id; });
G.OTHERS = 5; /* дребните партии под прага, % */

G.DIFFICULTIES = [
  { id: 'easy',   name: 'Кандидат',     line: 'Съперниците грешат често. Подходящо за първа игра.', ai: .55, gain: 1.3, money: 1.4, noise: .7 },
  { id: 'normal', name: 'Лидер',        line: 'Всяка седмица е избор между две важни неща.', ai: .9, gain: 1.22, money: 1, noise: 1 },
  { id: 'hard',   name: 'Стратег',      line: 'Съперниците четат проучванията и удрят по слабите ти места.', ai: 1.1, gain: 1.1, money: .85, noise: 1.2 },
  { id: 'iron',   name: 'Стоманен щаб', line: 'Един запис, без връщане назад. Никой не ти прощава грешка.', ai: 1.35, gain: .8, money: .7, noise: 1.4, iron: true }
];
G.RULES = { SEATS: 240, MAJORITY: 121, SUPER: 160, THRESHOLD: 4, SPEND_CAP: 1533876, OFFICIAL_WEEKS: 4, AP: 5, T: 10, ISSUE_K: 11, DECAY: .965,
  ORG: 1.45, ORG_RIVAL: .55, ORG_KEEP: .12, GOTV: 4, GOTV_ORG: 2.4, TERRAIN: 2 /* TERRAIN: множител за митинг, врати и екипи на терен; ниво структура: точки в района, колко по-бавно се топи натрупаното там; извеждане на вота: основа и добавка за ниво, % */ };
})();
