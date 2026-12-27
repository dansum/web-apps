/* Икономика: какво очаква пазарът след 5, 10 и 20 години според думите на партиите. Без DOM.
   Всяко обещание е „лост“ с ефекти по години. Лостовете се събират, после се смятат дълг, лихва, растеж и инфлация година по година.
   Изходни числа: Европейска комисия, есенна прогноза, 17.11.2026 (растеж, инфлация, дефицит, държавен дълг до 2028 г.); БНБ, септември 2026 (брутен външен дълг 56% от БВП, 71,8 млрд. €).
   След 2028 г. базовата линия и силата на лостовете са допускания на играта, не прогноза на институция. */
(function () {
'use strict';
var X = G.Economy = {}, N = 20, GDP = 1280 /* 1% от БВП в млн. € */, cl = G.clamp, r1 = function (n) { return Math.round(n * 10) / 10; }, r2 = function (n) { return Math.round(n * 100) / 100; };
X.N = N; X.HORIZONS = [5, 10, 20]; X.MAG = 'Фарватер'; X.BASE_YEAR = 2026;
/* low: по-ниското е по-добре; step: най-малката промяна, която си струва да се покаже */
X.INDS = [
  { id: 'growth', name: 'Икономически растеж', unit: '%', icon: 'chart-line', d: 1, step: .1, about: 'Реален ръст на БВП за годината.' },
  { id: 'infl', name: 'Инфлация', unit: '%', icon: 'coins', d: 1, low: true, step: .1, about: 'С колко поскъпва животът за година.' },
  { id: 'ext', name: 'Външен дълг', unit: '% от БВП', icon: 'globe', d: 0, low: true, step: 1, about: 'Всичко, което държавата, банките и фирмите дължат на чужбина.' },
  { id: 'debt', name: 'Държавен дълг', unit: '% от БВП', icon: 'landmark', d: 0, low: true, step: 1, about: 'Само дългът на държавата, към местни и чужди кредитори.' },
  { id: 'bal', name: 'Бюджетен баланс', unit: '% от БВП', icon: 'wallet', d: 1, step: .2, about: 'Приходи минус разходи. Минусът се покрива с нов дълг.' },
  { id: 'yield', name: 'Лихва по държавния дълг', unit: '%', icon: 'percent', d: 1, low: true, step: .1, about: 'Колко искат инвеститорите, за да дадат заем за десет години.' },
  { id: 'inc', name: 'Реален доход на човек', unit: '2026 г. = 100', icon: 'hand-coins', d: 0, step: 1, about: 'Колко може да си купи средният човек с доходите си.' }
];
X.ind = function (id) { return G.byId(X.INDS, id); };

/* ---- Лостове ----
   b: % от БВП на година (минус = харчи); m: каква част от харча стига до търсенето; pot: [п.п. растеж, от година, до пълна сила, до кога];
   pi: [п.п. инфлация първите години, до година, после]; risk: п.п. лихва; ext: % от БВП годишно */
var ISS = {
  tax: { lo: { m: .3, pot: [-.07, 1, 4, 99], risk: -.03, why: 'Богатите плащат повече, но фирмите отлагат част от инвестициите си.' }, hi: { m: .35, pot: [.09, 1, 4, 99], risk: .05, why: 'Ниските данъци привличат фирми, но бюджетът събира по-малко.' } },
  welfare: { lo: { m: .5, pot: [.01, 3, 8, 99], risk: -.05, why: 'При строг бюджет хората харчат по-малко, а кредиторите са по-спокойни.' }, hi: { m: .55, pot: [-.01, 3, 10, 99], pi: [.08, 4, .01], risk: .05, ext: .07, why: 'Пенсиите и помощите се харчат веднага, и то отчасти за вносни стоки.' } },
  health: { lo: { m: .3, pot: [-.02, 6, 15, 99], pi: [.05, 5, .03], why: 'Частните услуги облекчават бюджета, но излизат по-скъпо на хората.' }, hi: { m: .45, pot: [.05, 6, 14, 99], why: 'По-здравите хора работят по-дълго, но ползата личи чак след десетилетие.' } },
  edu: { lo: { m: .3, pot: [.04, 7, 15, 99], why: 'Конкуренцията помага на едни училища, а други изостават.' }, hi: { m: .5, pot: [.19, 6, 15, 99], why: 'Ползата е голяма, но идва бавно, чак когато учениците започнат работа.' } },
  order: { lo: { m: .2, pot: [.01, 2, 6, 99], why: 'За полиция се харчи малко по-малко, а растежът почти не се променя.' }, hi: { m: .3, pot: [.01, 3, 8, 99], why: 'Заплатите в полицията растат, но растежът на икономиката почти не се променя.' } },
  justice: { lo: { m: 0, risk: .03, why: 'Съдът остава същият и инвеститорите продължават да се съмняват в него.' }, hi: { m: 0, pot: [.14, 3, 9, 99], risk: -.12, ext: -.05, why: 'Инвеститорите ценят предвидимия съд. Лихвата пада, преди да дойде растежът.' } },
  local: { lo: { m: .3, pot: [.06, 2, 6, 14], why: 'Големите градове ускоряват растежа, но само докато в тях идват нови работници.' }, hi: { m: .6, pot: [.07, 4, 10, 99], pi: [.04, 4, 0], why: 'Парите за пътища и водопроводи се връщат бавно, и то само ако се строи на правилното място.' } },
  green: { lo: { m: .3, pot: [-.05, 6, 12, 99], pi: [-.12, 5, .14], risk: .03, ext: .06, why: 'Токът е евтин, докато не поскъпнат въглеродните емисии.' }, hi: { m: .5, pot: [.08, 6, 12, 99], pi: [.16, 6, -.1], ext: .1, why: 'Първо се купуват скъпи машини от чужбина, а после намалява вносът на газ.' } },
  europe: { lo: { m: 0, pot: [-.05, 2, 7, 99], risk: .07, ext: .04, pi: [.03, 6, .02], why: 'Инвеститорите виждат повече риск и искат по-висока лихва.' }, hi: { m: .3, pot: [.09, 3, 8, 99], risk: -.08, why: 'Идват повече европейски пари, а държавата взема заеми по-евтино.' } },
  digital: { lo: { m: .4, pot: [-.05, 3, 9, 99], why: 'Работните места остават. Опашките също.' }, hi: { m: .3, pot: [.09, 2, 8, 99], risk: -.03, why: 'Хората губят по-малко време на гише и им остава повече за работа.' } }
};
var PL = {
  pension: { m: .6, pot: [-.02, 4, 10, 99], pi: [.1, 4, .02], risk: .04, ext: .08 }, teachers: { m: .5, pot: [.09, 7, 15, 99], pi: [.04, 3, 0] }, kinder: { m: .55, pot: [.12, 3, 8, 99] },
  hospital: { m: .5, pot: [.03, 7, 14, 99], pi: [.03, 3, 0] }, taxpeace: { m: .3, pot: [.05, 1, 4, 99], risk: .07 }, phone: { m: .2, pot: [.07, 2, 6, 99] },
  audit: { m: 0, pot: [.07, 2, 7, 99], risk: -.09 }, homes: { m: .6, pot: [.05, 3, 8, 99], pi: [-.04, 8, -.02], ext: .04 },
  screen: { m: .4, pot: [.02, 5, 12, 99] }, longday: { m: .5, pot: [.05, 2, 6, 99] }, parttime: { m: .2, pot: [.02, 2, 7, 99] }, firstjob: { m: .4, pot: [.04, 2, 6, 99] }
};
/* Закони, чийто ефект не е този на цялата тема */
var LAW = {
  screen: { m: .4, pot: [.02, 5, 12, 99], why: 'Болестите се откриват рано и повече хора работят по-дълго.' },
  ambul: { m: .5, pot: [.02, 4, 10, 99], why: 'Повече хора оцеляват и се връщат на работа. Заплатите на екипите се харчат тук.' },
  meds: { m: .5, pot: [.01, 4, 10, 99], why: 'Хората имат повече пари за други неща, а част от разхода отива за вносни лекарства.' },
  smoke: { m: 0, pot: [.03, 6, 14, 99], pi: [.05, 2, 0], why: 'Цигарите и алкохолът поскъпват веднага. Ползата за здравето и за работата идва чак след години.' },
  nursery: { m: .5, pot: [.05, 1, 5, 99], why: 'Повече родители се връщат на работа по-рано.' },
  longday: { m: .5, pot: [.05, 2, 6, 99], why: 'Родителите могат да приемат работа на смени и на пълен ден.' },
  dads: { m: .4, pot: [.01, 3, 8, 99], why: 'Повече майки се връщат по-рано на работа, но фирмите трябва да търсят и обучават заместници.' },
  bigfam: { m: .5, pot: [.03, 3, 10, 99], why: 'Семействата харчат повече, а за някои родители работата става по-изгодна.' },
  ivf: { m: .4, pot: [0, 1, 2, 99], why: 'Почти не влияе на икономиката. Родените деца ще работят чак след двайсет години.' },
  starter: { m: .3, pot: [.01, 3, 8, 99], pi: [.04, 3, 0], risk: .01, why: 'Повече хора купуват жилище и цените растат. Ако някои не си плащат кредита, плаща държавата.' },
  parttime: { m: .2, pot: [.02, 2, 7, 99], why: 'Част от родителите работят по-малко, но по-малко от тях напускат работа съвсем.' },
  retrain: { m: .5, pot: [.08, 3, 8, 99], why: 'Хората по-бързо намират нова работа, а фирмите намират обучени работници.' },
  firstjob: { m: .4, pot: [.04, 2, 6, 99], why: 'Повече млади хора започват работа тук, вместо да заминат. Част от тях щяха да бъдат наети и без помощта.' },
  commute: { m: .5, pot: [.05, 2, 6, 99], why: 'Заводите намират работници и от по-далечни места, а хората там стигат до работа.' },
  branch: { m: 0, pot: [-.03, 2, 7, 99], pi: [.1, 3, .02], why: 'По-високите заплати вдигат и покупките, и цените. Част от малките фирми наемат по-малко хора.' },
  flexwork: { m: 0, pot: [.08, 2, 7, 99], pi: [-.03, 4, 0], why: 'Фирмите наемат по-смело, а хората по-често сменят работата си.' },
  safework: { m: .1, pot: [.01, 3, 8, 99], why: 'Когато има по-малко злополуки, се плащат по-малко болнични и пенсии за инвалидност.' },
  shortweek: { m: .1, pot: [-.18, 1, 4, 99], pi: [.12, 3, 0], why: 'За същата заплата се работи по-малко. По-отпочиналите хора наваксват само част от разликата.' },
  ngofund: { m: .3, pot: [.02, 3, 8, 99], why: 'Администрацията получава помощ и опит, които иначе трудно намира. Парите са малко, затова и ефектът е малък.' },
  ngoserv: { m: .4, pot: [.03, 2, 7, 99], why: 'Повече хора могат да работят, защото има кой да се грижи за близките им.' },
  ngoreg: { m: 0, pot: [-.01, 2, 7, 99], risk: .02, why: 'Европейските програми се бавят, а инвеститорите са малко по-предпазливи.' },
  comeback: { m: .3, pot: [.05, 2, 6, 99], why: 'Връщат се хора, които работят и плащат данъци тук. Повечето от тях са обучени в чужбина.' },
  flexret: { m: .4, pot: [.04, 2, 7, 99], why: 'Повече хора остават на работа по-дълго и плащат осигуровки.' },
  workperm: { m: .2, pot: [.1, 1, 4, 99], pi: [-.03, 4, 0], why: 'Фирмите намират хора и изпълняват повече поръчки.' },
  smartcustoms: { m: .2, pot: [.02, 3, 8, 99], why: 'Стоките минават по-бързо, а контрабандата носи по-малко загуби на честните фирми.' },
  localref: { m: 0, pot: [-.01, 2, 6, 99], why: 'Почти не влияе на икономиката. Някои големи строежи се бавят, докато хората гласуват.' },
  rufuelout: { m: .3, pi: [.06, 3, -.04], risk: -.02, why: 'Отначало горивата са малко по-скъпи, а после цените зависят по-малко от един доставчик.' },
  rufuelkeep: { m: .3, pi: [-.06, 3, .04], risk: .02, why: 'Отначало горивата са малко по-евтини, а после цените зависят повече от един доставчик.' },
  sover: { m: 0, pot: [-.03, 2, 7, 99], risk: .04, ext: .03, why: 'Европейските пари идват по-бавно, но правилата за фирмите остават същите.' },
  referendum: { m: 0, pot: [0, 1, 2, 99], risk: .02, why: 'Законът почти не влияе на икономиката, но инвеститорите са малко по-предпазливи.' },
  grey: { m: .2, pot: [.03, 3, 8, 99], why: 'Приходът расте, а честните фирми губят по-малко от тези, които крият данъци.' },
  roads: { m: .3, pot: [.01, 3, 8, 99], why: 'По-малко катастрофи значи по-малко загубени работни години. В растежа се вижда слабо.' }
};
var CV = { grey: { m: .2, pot: [.03, 3, 8, 99] }, staff: { m: .45, pot: [.03, 3, 8, 99] }, excise: { m: .35, pi: [.18, 2, 0] }, capex: { m: .65, pot: [-.12, 2, 7, 99] }, profit: { m: .15, pot: [-.05, 1, 4, 99], risk: .02 }, debt: { m: 0, risk: .12, ext: .15 } };
/* Редовете на бюджета и данъците в управлението, за 1% от БВП. Същите правила като при обещанията */
/* ДДС е несиметрично: при увеличение цените поемат повечето от данъка, при намаление само около една трета от това (dn), останалото задържат търговците.
   Посоката е по Benzarti, Carloni, Harju, Kosonen, „What Goes Up May Not Come Down“, JPE 2020; точните числа са допускане на играта. */
var BL = {
  pens: { m: .6, pot: [-.03, 3, 10, 99], pi: [.07, 4, .02], risk: .05, ext: .07, why: 'Пенсионерите харчат парите веднага, и то отчасти за вносни стоки.', less: 'Пенсионерите харчат по-малко още същата година, а с това намалява и вносът.' }, health: { m: .5, pot: [.1, 6, 14, 99], why: 'По-здравите хора работят по-дълго, но ползата личи чак след десетилетие.', less: 'Бюджетът спестява сега, но след десетилетие повече хора спират работа по болест.' },
  edu: { m: .5, pot: [.3, 6, 15, 99], why: 'Парите за училище се връщат, когато учениците започнат работа.', less: 'Икономията личи веднага, а загубата чак когато учениците започнат работа.' }, order: { m: .4, pot: [.03, 3, 8, 99], why: 'Новите заплати се харчат през първите години, а после растежът почти не се променя.', less: 'Полицията и съдът харчат по-малко, но след първите години растежът почти не се променя.' }, def: { m: .25, pot: [.02, 3, 8, 99], ext: .15, why: 'Голяма част от парите отива за техника от чужбина, затова растежът у нас е малък.', less: 'Купува се по-малко техника от чужбина, затова растежът у нас почти не пострадва.' },
  infra: { m: .6, pot: [.22, 3, 9, 99], why: 'Парите за пътища и водопроводи се връщат бавно.', less: 'Бюджетът харчи по-малко, но без нови пътища и водопроводи икономиката расте по-бавно.' }, local: { m: .6, pot: [.1, 4, 10, 99], why: 'Общините харчат парите бързо, но ползата зависи от това къде се строи.', less: 'Общините отлагат ремонти и това се усеща още същата година.' }, green: { m: .5, pot: [.12, 6, 12, 99], pi: [.07, 6, -.06], ext: .08, why: 'Първо се купуват скъпи машини, а после намалява вносът на газ.', less: 'Сега се харчи по-малко, но вносът на газ остава висок.' },
  biz: { m: .3, pot: [.1, 1, 5, 99], why: 'Фирмите започват нови проекти, но част от тях щяха да се случат и без помощ.', less: 'Част от проектите на фирмите ще се случат и без помощ, а други ще отпаднат.' }, admin: { m: .5, pot: [.02, 3, 8, 99], why: 'Парите отиват за заплати и малко по-бързо обслужване.', less: 'Бюджетът спестява от заплати, а обслужването става малко по-бавно.' },
  rich: { m: .3, pot: [-.07, 1, 4, 99], why: 'По-високият данък носи приходи, но фирмите отлагат част от инвестициите си.', less: 'По-ниският данък привлича инвестиции, но в бюджета влизат по-малко пари.' }, vat: { m: .5, pot: [-.02, 1, 4, 99], pi: [.75, 1, 0], dn: { m: .25, pot: [-.02, 1, 4, 99], pi: [.25, 1, 0] }, why: 'Цените в магазина се вдигат още първата година и хората купуват по-малко.', less: 'Цените падат слабо, затова хората купуват само малко повече, а бюджетът събира по-малко.' }, soc: { m: .5, pot: [-.09, 1, 4, 99], why: 'Трудът става по-скъп за фирмите и те наемат по-малко хора.', less: 'Трудът става по-евтин за фирмите и те наемат повече хора, но в осигурителните фондове влизат по-малко пари.' }
};
function ramp(a, t) { if (!a) return 0; return t < a[1] ? 0 : t > a[3] ? Math.max(0, a[0] * (1 - (t - a[3]) / 4)) : a[0] * Math.min(1, (t - a[1] + 1) / (a[2] - a[1] + 1)); }
function blank() { var o = {}; ['b', 'dem', 'pot', 'pi', 'risk', 'ext'].forEach(function (k) { o[k] = []; for (var t = 0; t <= N; t++) o[k][t] = 0; }); return o; }
var PULSE = [0, .7, .5, .1, -.15, -.15]; /* търсенето идва бързо и после си взима част обратно */
function add(v, l, q, b) { for (var t = 1; t <= N; t++) { var on = Math.min(1, t * .5), bb = (b || 0) * q * on; v.b[t] += bb; v.dem[t] += -(b || 0) * q * (l.m || 0) * (PULSE[t] || 0); v.pot[t] += ramp(l.pot, t) * q; if (l.pi) v.pi[t] += (t <= l.pi[1] ? l.pi[0] : l.pi[2]) * q; v.risk[t] += (l.risk || 0) * q; v.ext[t] += (l.ext || 0) * q; } return v; }

/* „Фарватер“ излиза на четири седмици, а в кратка кампания на три */
X.every = function (S) { return S.pace > 1 ? 3 : 4; };
function D(S) { return G.m(S, 'econ', { words: {}, spot: [], rv: {}, issues: [], pub: null, aff: {}, last: 0, next: X.every(S), start: null, year: X.BASE_YEAR, mpub: null }); }
X.data = D;
/* Всички лостове на партия: [{kind,id,name,q,l,b,why}] */
X.levers = function (S, pid, over) {
  var d = D(S), P = S.parties[pid], o = [], md = pid === 'me' && G.Media ? G.Media.data(S) : null, iss = Object.assign({}, P.issues, over && over.issues);
  G.ISSUE_IDS.forEach(function (i) { var v = iss[i] + (pid === 'me' ? cl(d.words[i] || 0, -1, 1) * .5 : 0); if (Math.abs(v) < .05) return; var s = v < 0 ? 'lo' : 'hi', l = ISS[i][s];
    o.push({ kind: 'issue', id: i, name: G.byId(G.ISSUES, i).name + ': ' + G.byId(G.ISSUES, i)[s], icon: G.byId(G.ISSUES, i).icon, q: Math.abs(v), l: l, b: G.Media.issueCost(i, s === 'lo' ? -1 : 1) / GDP, why: l.why }); });
  ((over && over.pledges) || (md ? md.pledges.map(function (p) { return p.id; }) : (d.rv[pid] || []))).forEach(function (id) { var p = G.Media.pledge(id); o.push({ kind: 'pledge', id: id, name: p.name, icon: p.icon, q: 1, l: PL[id], b: -p.cost / GDP }); });
  ((over && over.covers) || (md ? md.covers : [])).forEach(function (id) { var c = G.byId(G.Media.COVERS, id); o.push({ kind: 'cover', id: id, name: c.name, icon: c.icon, q: 1, l: CV[id], b: c.debt ? 0 : c.v * (c.real || 1) / GDP }); });
  if (pid === 'me') d.spot.forEach(function (x) { o.push({ kind: 'word', id: x.id, name: x.name, icon: 'message-square', q: 1, l: x.l, b: x.l.b || 0 }); });
  return o;
};
/* age: преди колко години е започнала мярката. Без age тя тръгва от нула и първата година действа наполовина */
function pulse(a) { var i = Math.floor(a), f = a - i; return (PULSE[i] || 0) * (1 - f) + (PULSE[i + 1] || 0) * f; }
function addAged(v, x) { var l = x.l, q = x.q; for (var t = 0; t <= N; t++) { var a = t + x.age; v.b[t] += x.b * q; v.dem[t] += -x.b * q * (l.m || 0) * pulse(a); v.pot[t] += ramp(l.pot, a) * q; if (l.pi) v.pi[t] += (a <= l.pi[1] ? l.pi[0] : l.pi[2]) * q; v.risk[t] += (l.risk || 0) * q; if (t) v.ext[t] += (l.ext || 0) * q; } }
function vec(ls, k) { var v = blank(); ls.forEach(function (x) { if (x.age !== undefined) addAged(v, x); else add(v, x.l, x.q * (k || 1), x.b); }); return v; }

/* ---- Управление: приетите закони и промените в бюджета са същите лостове ---- */
X.lawLever = function (l, k) { var n = Math.abs(l.d) || 1, w = l.pl ? PL[l.pl] : LAW[l.id]; if (w) n = 1; return { kind: 'law', id: l.id, pl: l.pl, name: l.name, icon: 'gavel', q: n * (k || 1), l: w || ISS[l.i][l.d < 0 ? 'lo' : 'hi'], b: (l.bud || 0) / n, age: 0, why: w ? w.why || '' : ISS[l.i][l.d < 0 ? 'lo' : 'hi'].why }; };
function budLever(id, d, age) { var tx = G.byId(G.Government.TAX, id), b = tx || G.byId(G.Government.BUD, id); return { kind: 'bud', id: id, name: b.name + (d > 0 ? ': повече' : ': по-малко'), icon: b.icon, q: d, l: d < 0 && BL[id].dn || BL[id], b: tx ? tx.k : -1, age: age, why: d > 0 ? BL[id].why : BL[id].less }; }
X.govLevers = function (S, over) {
  var V = S.m.government, o = [], st = S.m.state; if (!V) return o; over = over || {}; var off = {}; (over.laws || []).forEach(function (id) { G.Government.CONFLICT.forEach(function (x) { if (x[0] === id) off[x[1]] = 1; if (x[1] === id) off[x[0]] = 1; }); });
  for (var id in V.laws) if (V.laws[id].st === 'passed' && st.laws[id] && !off[id]) { var x = X.lawLever(G.Government.law(id), V.laws[id].am ? .65 : 1); x.age = Math.max(0, V.q - V.laws[id].q) / 4; o.push(x); }
  (over.laws || []).forEach(function (id) { if (!st.laws[id]) o.push(X.lawLever(G.Government.law(id))); });
  (V.bh || []).forEach(function (h) { o.push(budLever(h.id, h.d, Math.max(0, V.q - h.q) / 4)); });
  if (over.bud) for (var k in over.bud) { var d = r2(over.bud[k] - st.bud[k]); if (d && BL[k]) o.push(budLever(k, d, 0)); }
  return o;
};
/* Какво правят взетите решения точно сега: {g: п.п. растеж, p: п.п. инфлация} */
X.impulse = function (S) { var g = 0, p = 0; X.govLevers(S).forEach(function (x) { var l = x.l, dem = -x.b * x.q * (l.m || 0) * pulse(x.age); g += dem + ramp(l.pot, x.age) * x.q; p += .45 * dem + (l.pi ? (x.age <= l.pi[1] ? l.pi[0] : l.pi[2]) * x.q : 0); }); return { g: g, p: p }; };
/* Откъде тръгва прогнозата днес: в управлението – от истинското състояние */
function now(S) {
  var d = D(S), V = S.m.government, st = S.m.state; if (S.phase !== 'government' || !V || !V.hist || !V.hist.length || !st) return d.start || {};
  var A = X.actual(S), I = st.ind, el = ((d.start || {}).el || 0) + Math.floor(A.q / 4), z = base0(el), i = X.impulse(S), B = G.sum(X.govLevers(S).map(function (x) { return x.b * x.q; }));
  return { el: el, g: I.growth - z.g - i.g, p: I.infl - z.p - i.p, b: I.bal + .028 * A.debt - z.prim - B, bal: I.bal, debt: A.debt, ext: A.ext, gdp: A.gdp };
}

/* ---- Базова линия и смятане ---- */
var G0 = [2.7, 2.1, 2.3], P0 = [4.6, 3.9, 3.3], B0 = [-4.1, -3.1, -3.8];
function base0(t) { return { g: t < 3 ? G0[t] : 2.3 - (t - 2) / 18, p: t < 3 ? P0[t] : t < 6 ? 3.3 - (t - 2) * .27 : 2.45 - (t - 5) * .015, prim: t < 3 ? B0[t] : t < 8 ? -3.8 + (t - 2) * .4 : -1.4 - (t - 8) * .03 }; }
function run(S, v, ref, st) {
  st = st || now(S); var o = { growth: [], infl: [], ext: [], debt: [], bal: [], yield: [], inc: [], gdp: [] }, debt = st.debt === undefined ? 33 : st.debt, ext = st.ext === undefined ? 56 : st.ext, imp = 2.8, inc = 100, gap = 0, y = 3.6, comp = 0, gdp = st.gdp || 128, t, def = 0;
  for (t = 0; t <= N; t++) {
    var z = base0(t + (st.el || 0)), f = Math.pow(.86, t), dem = v.dem[t], g = z.g + (st.g || 0) * f + v.pot[t] + dem - .01 * Math.max(0, debt - 60) - .14 * Math.max(0, y - 4.6);
    gap = gap * .6 + dem; var pi = Math.max(-1, z.p + (st.p || 0) * f + v.pi[t] + .45 * gap), nom = (1 + g / 100) * (1 + pi / 100), prim = z.prim + (st.b || 0) * Math.pow(.97, t) + v.b[t] + .3 * gap;
    if (t) { imp += (y - imp) * .16; var intr = imp * debt / nom / 100; debt = debt / nom + intr - prim; if (debt < 0) debt = 0; def = prim - intr; gdp *= nom; inc *= 1 + (g + .6) / 100; } else def = t === 0 && st.bal !== undefined ? st.bal : -5;
    y = 3.6 + .022 * Math.max(0, debt - 45) + .13 * Math.max(0, -def - 3) + v.risk[t] + .25 * Math.max(0, pi - 3.9);
    if (t && !ref) ext = Math.max(20, 56 + ((st.ext === undefined ? 56 : st.ext) - 56) * Math.pow(.95, t) + t * .25);
    else if (t) { comp += pi - ref.infl[t]; ext += (ref.ext[t] - ref.ext[t - 1]) + v.ext[t] + .5 * ((ref.bal[t] - def)) + .4 * dem + .06 * comp - .03 * (inc / ref.inc[t] - 1) * 100 - (ext - ref.ext[t - 1]) * .02; ext = Math.max(15, ext); }
    o.growth.push(r2(g)); o.infl.push(r2(pi)); o.debt.push(r1(debt)); o.ext.push(r1(ext)); o.bal.push(r2(def)); o.yield.push(r2(y)); o.inc.push(r1(inc)); o.gdp.push(Math.round(gdp));
  }
  return o;
}
/* Тежест на партията в очакванията: по последното проучване. Под прага почти не се брои */
X.weights = function (S) { var p = S.polls && S.polls[0] ? S.polls[0].s : {}, o = {}, t = 0; S.order.forEach(function (k) { if (k === 'oth') return; if (S.phase !== 'campaign' && S.gov && S.gov.cab) { o[k] = k === S.gov.pm ? 1 : S.gov.cab.indexOf(k) >= 0 ? .6 : 0; } else { var s = p[k] || (k === 'me' ? 3 : 8); o[k] = s < 4 ? s * .4 : Math.pow(s, 1.25); } t += o[k]; }); for (var k in o) o[k] /= t || 1; return o; };
/* who: 'base' (нищо не се променя) | 'me' и всяка партия (цялата програма, изпълнена) | 'market' (средно по шанс, 60% изпълнение).
   → {growth:[21 години], infl, ext, debt, bal, yield, inc, gdp(млрд. €)}; индекс 0 е изходната година */
X.path = function (S, who, over) {
  var b = run(S, blank()); if (who === 'base') return b;
  if (who === 'gov') return run(S, vec(X.govLevers(S, over)), b);
  if (who !== 'market') return run(S, vec(X.levers(S, who, over)), b);
  var w = X.weights(S), v = blank(); S.order.forEach(function (p) { if (!w[p]) return; var a = vec(X.levers(S, p, p === 'me' ? over : null), .6 * w[p]); for (var k in a) for (var t = 0; t <= N; t++) v[k][t] += a[k][t]; }); return run(S, v, b);
};
X.holeOf = function (S, p) { return Math.max(0, Math.round(-GDP * G.sum(X.levers(S, p).map(function (l) { return l.b * l.q; })))); };
X.preview = function (S, over) { return X.path(S, 'me', over); };
X.year = function (S, h) { var V = S.m.government; return D(S).year + h + (S.phase === 'government' && V && V.hist && V.hist.length ? Math.floor(Math.min(V.hist.length - 1, (V.max || 16) - 1) / 4) : 0); };
/* Растеж, инфлация, баланс и лихва се показват като средно за последните (до) 5 години преди хоризонта, запасите – към края на годината */
X.at = function (p, id, h) { if (['growth', 'infl', 'bal', 'yield'].indexOf(id) < 0) return p[id][h]; var a = Math.max(1, h - 4), s = 0; for (var t = a; t <= h; t++) s += p[id][t]; return r2(s / (h - a + 1)); };
/* {ind:{5:Δ,10:Δ,20:Δ}} на a спрямо b */
X.diff = function (a, b) { var o = {}; X.INDS.forEach(function (i) { o[i.id] = {}; X.HORIZONS.forEach(function (h) { o[i.id][h] = r2(X.at(a, i.id, h) - X.at(b, i.id, h)); }); }); return o; };
/* Кой лост колко мести показателя: махаме ги един по един. → [{name, icon, kind, id, v, why}] по сила */
/* Обяснението под числото: според показателя, посоката и годините. Празно значи, че важи общото изречение за мярката */
function because(x, ind, h) {
  var up = x.v > 0, l = x.l, sg = function (n) { return n > 0 ? 1 : n < 0 ? -1 : 0; };
  if (ind === 'debt' || ind === 'ext' || ind === 'bal') { var bad = ind === 'bal' ? !up : up; return bad ? (x.b < 0 ? 'В бюджета остават по-малко пари и държавата взема повече заеми.' : 'По-бавен растеж или по-скъпи заеми влошават сметката на държавата.') : (x.b > 0 ? 'Държавата събира повече пари или харчи по-малко, затова взема по-малко заеми.' : 'По-бърз растеж или по-евтини заеми подобряват сметката на държавата.'); }
  if (ind === 'yield') return up ? (x.b < 0 ? 'Държавата взема повече заеми и кредиторите искат по-висока лихва.' : 'Кредиторите виждат повече риск и искат по-висока лихва.') : (x.b > 0 ? 'Държавата взема по-малко заеми и плаща по-ниска лихва.' : 'Кредиторите виждат по-малко риск и приемат по-ниска лихва.');
  if (ind === 'infl') {
    if (x.id === 'vat') return x.q > 0 ? up && x.age >= 1 ? 'Спадът в харченето вече отминава, затова цените растат малко по-бързо.' : !up ? 'Цените вече са се вдигнали. Сега растат малко по-бавно, защото хората купуват по-малко.' : 'През първата година по-голямата част от увеличението влиза в цените и те скачат. После растат малко по-бавно, защото хората купуват по-малко.' : up ? 'Цените вече са паднали леко. Сега растат малко по-бързо, защото хората купуват повече.' : 'Търговците задържат по-голямата част от намалението, затова цените почти не се променят.';
    if (l.pi && sg((h <= l.pi[1] + 1 ? l.pi[0] : l.pi[2]) * x.q) === sg(x.v)) return x.why;
    if (up ? x.b > 0 : x.b < 0) return l.pi && sg(l.pi[0] * x.q) === sg(x.v) ? (up ? 'През първите години самата мярка вдига част от цените.' : 'През първите години самата мярка сваля част от цените.') : up ? 'Спадът в харченето вече отминава, затова цените растат малко по-бързо.' : 'Тласъкът от похарчените пари вече отслабва, затова цените растат малко по-бавно.';
    return up ? 'Харчат се повече пари, затова цените растат малко по-бързо.' : 'Харчат се по-малко пари, затова цените растат малко по-бавно.'; }
  /* растеж и доходи */
  var pot = l.pot && h >= l.pot[1] ? sg(l.pot[0] * x.q) : 0; if (pot === sg(x.v) && !(x.id === 'pens' && h > 5)) return x.why;
  if (h <= 5 && (up ? x.b > 0 : x.b < 0)) return up ? 'Първоначалният спад от по-малкото харчене вече отминава.' : 'Първоначалният тласък от похарчените пари вече отслабва.';
  if (h <= 5) return up ? 'През първите години ефектът идва само от това, че се харчат повече пари.' : 'През първите години ефектът идва от това, че се харчат по-малко пари.';
  return up ? (x.b > 0 ? 'Дългът намалява и след години това помага на икономиката.' : x.why) : (x.b < 0 ? 'Мярката увеличава дълга и след години лихвите по него изяждат ползата.' : x.why);
}
X.why = function (S, who, ind, h, over) {
  var ls = who === 'gov' ? X.govLevers(S, over) : X.levers(S, who, over), b = run(S, blank()), full = X.at(run(S, vec(ls), b), ind, h);
  function same(z, l) { return z.kind === l.kind && z.id === l.id; }
  return ls.filter(function (l, i) { return !ls.some(function (z, j) { return j < i && same(z, l); }); }).map(function (l) {
    /* няколко промени на един и същ ред: името и посоката идват от сбора им */
    var all = ls.filter(function (z) { return same(z, l); }), q = r2(G.sum(all.map(function (z) { return z.q; }))), mix = all.some(function (z) { return z.q * l.q < 0; }), z = mix ? all.filter(function (y) { return y.q * q > 0; })[0] : l;
    return { name: z ? z.name : l.name.split(':')[0] + ': променено и върнато обратно', mix: mix, age: l.age || 0, icon: l.icon, kind: l.kind, id: l.id, pl: l.pl, l: (z || l).l || {}, q: q, b: G.sum(all.map(function (y) { return y.b * y.q; })), why: (z || l).why || '', v: r2(full - X.at(run(S, vec(ls.filter(function (y) { return !same(y, l); })), b), ind, h)) };
  }).filter(function (x) { return Math.abs(x.v) >= .01; }).map(function (x) {
    x.why = x.mix ? 'Решението е променяно и в двете посоки. Числото показва общия ефект.' : because(x, ind, h);
    if (!x.mix && ['debt', 'ext', 'bal', 'yield'].indexOf(ind) >= 0) { var bad = ind === 'bal' ? x.v < 0 : x.v > 0; x.std = bad ? x.b < 0 : x.b > 0; } /* std: ефектът идва просто от парите в бюджета */
    delete x.l; delete x.q; delete x.mix; delete x.age; return x; }).sort(function (a, c) { return Math.abs(c.v) - Math.abs(a.v); });
};
/* Оценка 0–100: повече доход, без да се прехвърля сметката */
X.grade = function (S, who, over) { var d = X.diff(X.path(S, who, over), X.path(S, 'base')); var x = d.inc[10] * 2.2 + d.inc[20] * 1.3 - Math.max(0, d.debt[10]) * .75 + Math.max(0, -d.debt[10]) * .3 - d.debt[20] * .12 - Math.max(0, d.debt[20] - 12) * .5 - d.infl[5] * 9 - d.ext[10] * .3; return Math.round(50 + 42 * Math.tanh(x / 75)); };
X.gradeText = function (n, hole) { return n >= 55 && hole >= 300 ? 'добра посока, дупка в сметката' : n >= 70 ? 'икономистите одобряват' : n >= 55 ? 'сметката излиза' : n >= 42 ? 'има въпроси' : n >= 25 ? 'сметката не излиза' : 'икономистите се хващат за главата'; };

/* ---- Политически ефект: излиза с всеки брой на списанието, не веднага ---- */
X.reaction = function (S, d) { var o = {
    seniors: -1.5 * d.infl[5] - .03 * d.debt[10], families: -1.1 * d.infl[5] + .35 * d.inc[5] + .12 * d.inc[10], business: -.07 * d.debt[10] + .22 * d.inc[10] - .8 * d.yield[5], youth: .13 * d.inc[20] - .035 * d.debt[20],
    'public': .15 * d.inc[10] - .04 * d.debt[10], regions: -1.1 * d.infl[5] + .15 * d.inc[5], lost: -.7 * d.infl[5], diaspora: .12 * d.inc[20] - .03 * d.ext[10] };
  for (var g in o) o[g] = r1(cl(o[g], -2.5, 2)); return o; };
function sync(S, want) { var d = D(S), me = S.parties.me, gain = G.Engine.diff(S).gain, g; for (g in d.aff) me.aff[g] = r2((me.aff[g] || 0) - d.aff[g]); d.aff = {}; for (g in want) { d.aff[g] = r2(want[g] * (want[g] > 0 ? gain : 1)); me.aff[g] = r2((me.aff[g] || 0) + d.aff[g]); } }

/* Нов брой: пази снимка на прогнозата и дава текст. G.Press.article(S, ctx) → {rubric, head, dek, paras:[], line} */
X.publish = function (S) {
  var d = D(S), me = X.path(S, 'me'), b = X.path(S, 'base'), mk = X.path(S, 'market'), df = X.diff(me, b), n = X.grade(S, 'me'), old = d.pub, tops = {}, debt2;
  ['growth', 'infl', 'ext', 'debt', 'inc'].forEach(function (i) { var ho = i === 'infl' ? 5 : 10; tops[i] = X.why(S, 'me', i, ho).filter(function (x) { return x.v * df[i][ho] > 0; })[0] || null; });
  debt2 = tops.debt ? X.why(S, 'me', 'debt', 10).filter(function (x) { return x.v * tops.debt.v > 0 && x !== tops.debt && (x.id !== tops.debt.id || x.kind !== tops.debt.kind) && Math.abs(x.v) >= Math.abs(tops.debt.v) / 2; })[0] : null;
  var riv = S.order.filter(function (p) { return p !== 'me' && p !== 'oth'; }).map(function (p) { return { p: p, n: X.grade(S, p) }; }).sort(function (a, c) { return a.n - c.n; }), x = X.weights(S), front = riv.slice().sort(function (a, c) { return x[c.p] - x[a.p]; })[0];
  var c = { me: me, base: b, market: mk, d: df, debt2: debt2, last: S.weeks - S.week < X.every(S), grade: n, prevGrade: old ? old.grade : null, prevD: old ? old.d : null, tops: tops, rivals: riv, worst: riv[0], best: riv[riv.length - 1], front: front, no: d.issues.length + 1, hole: G.Media.programBudget(S).hole, levers: X.levers(S, 'me') };
  var a = (G.Press && G.Press.article ? G.Press.article(S, c) : null) || { rubric: 'България', head: 'Сметката, моля', dek: 'Какво струват обещанията.', paras: ['Програмата получава ' + n + ' от 100.'], line: '' };
  a.no = c.no; a.hole = c.hole; a.w = S.week; a.c = S.cycle; a.y = X.HORIZONS.map(function (h) { return X.year(S, h); }); a.grade = n; a.prev = c.prevGrade; a.snap = {}; ['growth', 'infl', 'ext', 'debt'].forEach(function (i) { a.snap[i] = X.HORIZONS.map(function (h) { return [X.at(me, i, h), X.at(b, i, h), X.at(mk, i, h)]; }); });
  a.react = X.reaction(S, df); var gn = G.Engine.diff(S).gain; for (var gk in a.react) if (a.react[gk] > 0) a.react[gk] = r1(a.react[gk] * gn); d.issues.unshift(a); if (d.issues.length > 8) d.issues.length = 8;
  d.pub = { grade: n, d: df, w: S.week }; d.mpub = X.HORIZONS.map(function (h) { return ['growth', 'infl', 'ext'].map(function (i) { return X.at(mk, i, h); }); }); sync(S, X.reaction(S, df));
  var fx = { trust: 0 /* списанието мести групите, които го четат, а не общото доверие */ }, sal = {}; if (df.infl[5] > .25 || X.at(mk, 'infl', 5) > 3.8) { sal.welfare = .2; sal.tax = .2; } fx.sal = sal; G.fx.apply(S, fx); a.trust = fx.trust;
  G.Engine.log(S, 'newspaper', 'Списание „' + X.MAG + '“: „' + a.head + '“. Оценка за програмата ти: ' + n + ' от 100.', n >= 55 ? 'up' : n < 42 ? 'down' : ''); return a;
};
/* Реакции на броя: [{id, label, text, icon, can}] */
X.replies = function (S, a) { if (a.gov) return [{ id: 'quiet', icon: 'coffee', label: 'Прочети го и продължи', text: 'Следващата равносметка е след година.', fx: { xp: 3 } }]; var good = a.grade >= 50 && !(a.hole >= 600), last = S.weeks - D(S).next < 1; return [
  { id: 'use', icon: 'megaphone', label: good ? 'Цитирай списанието' : last ? 'Признай грешката' : 'Поправи сметката', text: good ? 'Оценката влиза в речите ти. Бизнесът, учителите и лекарите одобряват. Разочарованите го намират за високомерно.' : last ? 'Казваш открито, че сметката не излиза. За нова програма вече няма време.' : 'Признаваш дупката и обещаваш промени до следващия брой. Ще проверят дали ' + (G.Media.programBudget(S).hole >= 100 ? 'дупката в програмата е намаляла поне с една четвърт' : 'прогнозният дълг е намалял поне с 2 пункта') + '.', fx: good ? { groups: { business: .8, 'public': .5, diaspora: .4, lost: -.6, regions: -.4 }, momentum: .3 } : last ? { groups: { 'public': .3 }, unity: -2 } : { trust: 1, unity: -2 }, promise: !good && !last },
  { id: 'fight', icon: 'sword', label: 'Скарай се с тях', text: 'Хората, които не четат списанието, обичат да се караш с икономистите.', fx: { groups: { lost: .9, regions: .5, business: -.8, 'public': -.5 }, trust: -1 } },
  { id: 'quiet', icon: 'coffee', label: 'Прочети го и продължи', text: 'Не отговаряш. Тази седмица имаш и друга работа.', fx: { xp: 3 } }]; };
X.reply = function (S, a, id) { var r = G.byId(X.replies(S, a), id); if (!r || a.reply) return null; a.reply = id; G.fx.apply(S, r.fx); S.stats.decisions++; if (r.promise) { D(S).owe = { w: S.week, g: a.grade, hole: G.Media.programBudget(S).hole, debt: X.at(X.path(S, 'me'), 'debt', 10) }; } return r; };

/* Думите от ситуациите: посоката по темата остава в очакванията, а econ добавя собствен лост */
G.on('eventChoice', function (S, e) {
  if (S.phase !== 'campaign' || !G.Events) return; var s = G.Events.get(e.id), o = s && s.options[e.option], d = D(S), k; if (!o) return; d.spotFx = null; if (!o.econ || e.won === false) { for (k in o.dir || {}) d.words[k] = cl(r2((d.words[k] || 0) + .2 * o.dir[k]), -1, 1); return; } var p0 = X.path(S, 'me');
  for (k in o.dir || {}) d.words[k] = cl(r2((d.words[k] || 0) + .2 * o.dir[k]), -1, 1);
  if (o.econ && e.won !== false) { d.spot = d.spot.filter(function (x) { return x.id !== e.id; }); d.spot.push({ id: e.id, name: o.econ.name || o.label, l: o.econ }); if (d.spot.length > 12) d.spot.shift(); }
  var p1 = X.path(S, 'me'); d.spotFx = { id: e.id, v: [['growth', 10], ['infl', 5], ['debt', 10], ['infl', 20]].map(function (i) { return r2(X.at(p1, i[0], i[1]) - X.at(p0, i[0], i[1])); }) };
});
/* Съперниците също обещават: веднъж на 2–4 седмици някой добавя скъпа мярка */
var SAY = { 'pension': 'по-високи пенсии', teachers: 'учителски заплати', kinder: 'градини', hospital: 'нови болници', taxpeace: 'данъчен мир', phone: 'държава в телефона', audit: 'проверка на поръчките', homes: 'жилища', screen: 'профилактични прегледи', longday: 'градини до вечерта', parttime: 'по-кратък ден за родителите', firstjob: 'първа работа за младите' };
function rivalPledge(S) {
  var d = D(S), c = []; S.order.forEach(function (p) { if (p === 'me' || p === 'oth' || (G.Rivals && G.Rivals.isMerged && G.Rivals.isMerged(S, p))) return; var has = d.rv[p] || []; if (has.length >= 2) return; G.Media.PLEDGES.forEach(function (q) { var st = S.parties[p].issues[q.issue]; if (has.indexOf(q.id) < 0 && (q.side ? st >= 1 : st >= .5)) c.push([p, q.id, st]); }); });
  if (!c.length) return; var x = G.weighted(S, c, function (y) { return y[2]; }), P = S.parties[x[0]], q = G.Media.pledge(x[1]), m0 = X.path(S, 'market'); (d.rv[x[0]] = d.rv[x[0]] || []).push(x[1]); var m1 = X.path(S, 'market'), dx = r1(X.at(m1, 'debt', 10) - X.at(m0, 'debt', 10));
  G.Engine.log(S, q.icon, '„' + P.name + '“ обещава: ' + q.name.charAt(0).toLowerCase() + q.name.slice(1) + '.' + (Math.abs(dx) >= .1 ? ' Очакваният държавен дълг след 10 години се променя с ' + G.sign(dx, 1) + ' п.п.' : ''));
}
G.on('newGame', function (S) { D(S); });
/* Нова кампания: икономиката тръгва оттам, където я остави управлението */
G.on('beforeCampaign', function (S) { D(S).last = X.actual(S); });
G.on('newCampaign', function (S) { var d = D(S), a = d.last, st = S.m.state; d.last = 0; if (st && a) { var y = Math.max(1, Math.round(a.q / 4)); d.year += y; var el = d.year - X.BASE_YEAR, z = base0(el); d.start = { el: el, g: r2(st.ind.growth - z.g), p: r2(st.ind.infl - z.p), b: r2(st.ind.bal + .028 * a.debt - z.prim), bal: st.ind.bal, debt: a.debt, ext: a.ext, gdp: a.gdp }; }
  sync(S, {}); d.words = {}; d.spot = []; d.rv = {}; d.issues = []; d.pub = null; d.next = X.every(S); d.owe = null; });
G.on('weekStart', function (S) {
  if (S.phase !== 'campaign' || S.week < 2) return; var d = D(S);
  if (S.week % 3 === 0 && G.chance(S, .8)) rivalPledge(S);
  /* и съперниците плащат за дупките си */
  if (S.week > 3 && S.week % 2 === 0) { var hr = S.order.filter(function (p) { return p !== 'me' && p !== 'oth' && !(G.Rivals && G.Rivals.isMerged && G.Rivals.isMerged(S, p)) && X.holeOf(S, p) > 1500; }); if (hr.length) { var hp = G.pick(S, hr), P = S.parties[hp]; P.trust = Math.max(20, P.trust - 1); if (G.chance(S, .35)) G.Engine.log(S, 'calculator', 'Журналист пита „' + P.name + '“ откъде ще дойдат ' + G.Media.holeText(X.holeOf(S, hp)) + ' за програмата им. Отговорът е дълъг и без числа.', ''); } }
  if (S.week >= d.next && S.weeks - S.week >= 1) { d.next = S.week + X.every(S); var a = X.publish(S);
    if (d.owe) { var w = d.owe, fixed = w.hole === undefined ? a.grade > w.g + 3 : (w.hole >= 100 && a.hole <= w.hole * .75) || (w.hole < 100 && a.snap.debt[1][0] <= w.debt - 2); if (!fixed) { G.fx.apply(S, { trust: -3 }); a.owed = false; G.Engine.log(S, 'calculator', 'Обеща да поправиш сметката. „' + X.MAG + '“ проверява и не намира разлика.', 'down'); } else { G.fx.apply(S, { trust: 2 }); a.owed = true; G.Engine.log(S, 'calculator', '„' + X.MAG + '“ отбелязва поправената сметка.', 'up'); } d.owe = null; }
    G.Engine.push(S, { type: 'economist', no: a.no }); }
}, 40);

/* ---- По време на управлението: какво обеща прогнозата и какво става ----
   → {q, years:[{y, growth, infl, bal, debt, ext}], debt, ext, gdp} по тримесечната история */
X.actual = function (S) {
  var V = S.m.government; if (!V || !V.hist || !V.hist.length) return null; var st = D(S).start || {}, debt = st.debt === undefined ? 33 : st.debt, ext = st.ext === undefined ? 56 : st.ext, gdp = st.gdp || 128, base = run(S, blank(), null, st), out = { q: V.hist.length - 1, rows: [] };
  V.hist.forEach(function (h, i) { var I = h.ind; if (i) { var nom = 1 + (I.growth + I.infl) / 400; gdp *= nom; debt = debt / nom - I.bal / 4; var t = Math.min(N, Math.ceil(i / 4)); ext += (base.ext[t] - base.ext[t - 1]) / 4 + .5 * (base.bal[t] - I.bal) / 4 - .15 * (I.growth - base.growth[t]) / 4 + .1 * (I.infl - base.infl[t]) / 4; } out.rows.push({ q: h.q, growth: I.growth, infl: I.infl, bal: I.bal, debt: r1(debt), ext: r1(ext) }); });
  out.debt = r1(debt); out.ext = r1(ext); out.gdp = Math.round(gdp); return out;
};
/* ---- Какво е състоянието сега: новините и ситуациите питат тук, преди да твърдят нещо ---- */
X.state = function (S, id) { var st = S.m.state; if (st && st.ind && st.ind[id] !== undefined) return st.ind[id]; return id === 'bal' ? -5 : id === 'infl' ? P0[0] : id === 'growth' ? G0[0] : G.Government.ind(id).base; };
/* Среден дефицит за първите пет години, ако програмата ти се изпълни (в % от БВП, с плюс) */
X.planDeficit = function (S) { return -X.at(X.path(S, 'me'), 'bal', 5); };
/* Европейската процедура за дефицита: отворена от 2026 г., закрива се след цяла година до 3%, може да започне нова */
X.edpCheck = function (S) {
  var A = X.actual(S), d = D(S); if (!A || A.q < 4) return; var l = A.rows.slice(-4), low = l.every(function (r) { return r.bal >= -3; });
  if (d.edp !== 'closed' && low) { d.edp = 'closed'; G.Engine.log(S, 'circle-check', 'Дефицитът вече цяла година е до 3% от БВП. Европейският съюз закрива процедурата срещу България.', 'up'); }
  else if (d.edp === 'closed' && l.every(function (r) { return r.bal < -3; })) { d.edp = 'again'; G.Engine.log(S, 'triangle-alert', 'Дефицитът цяла година е над 3% от БВП. Европейският съюз започва нова процедура срещу България.', 'down'); }
};
X.edpOpen = function (S) { return D(S).edp !== 'closed'; };
X.edpText = function (S) { var e = D(S).edp; return e === 'closed' ? 'Предишната процедура на ЕС беше закрита, но при такъв дефицит може да започне нова.' : e === 'again' ? 'България е в нова процедура на ЕС заради прекомерен дефицит.' : 'От юли 2026 г. България е в процедура на ЕС заради прекомерен дефицит. ' + (X.year(S, 0) <= 2029 ? 'Срокът за поправка е 2029 г.' : 'Срокът за поправка беше 2029 г. и вече мина.'); };

/* Очакванията дават тон на първите тримесечия */
G.on('phase', function (S, ph) { if (ph !== 'government' || !S.gov) return; var d = D(S), V = S.m.government; if (!V || d.gov === S.cycle) return; d.gov = S.cycle; var m = X.diff(X.path(S, 'market'), X.path(S, 'base')); V.shock.growth += cl(m.growth[5] * .8, -.6, .6); V.shock.infl += cl(m.infl[5] * .8, -.6, .6); d.promise = X.path(S, S.gov.role === 'opposition' ? 'market' : 'me'); ['gdp', 'yield'].forEach(function (k) { delete d.promise[k]; }); }, 5); /* след Q.start (-5) */

/* Веднъж годишно списанието сравнява обещаното и станалото */
X.yearly = function (S) {
  var d = D(S), A = X.actual(S), p = d.promise, V = S.m.government; X.edpCheck(S); if (!A || !p || A.q < 4) return null; var y = Math.floor(A.q / 4), l = A.rows[A.q], f = { growth: l.growth - p.growth[y], infl: l.infl - p.infl[y], debt: A.debt - p.debt[y] }, opp = S.gov.role === 'opposition', c = function (n, k) { return G.pct(rnd(n, k === undefined ? 1 : k), k === undefined ? 1 : k); };
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function rnd(n, k) { var m = Math.pow(10, k); return Math.round(n * m) / m; }
  var me = X.path(S, 'gov'), b = X.path(S, 'base'), g = X.grade(S, 'gov'), df = X.diff(me, b), top = X.why(S, 'gov', 'debt', 10).filter(function (x) { return x.v * df.debt[10] > 0; })[0], plus = [f.growth > .2 && 'по-бърз растеж', f.infl < -.3 && 'по-ниска инфлация', f.debt < -1 && 'по-малък дълг'].filter(Boolean), minus = [f.growth < -.2 && 'по-бавен растеж', f.infl > .3 && 'по-висока инфлация', f.debt > 1 && 'по-голям дълг'].filter(Boolean), mixed = plus.length && minus.length, good = mixed ? 0 : plus.length ? 1 : minus.length ? -1 : 0, prv = d.issues.filter(function (x) { return x.gov && x.c === S.cycle; })[0], yr = X.year(S, 0), who = opp ? 'кабинетът' : 'правителството';
  var H1 = good > 0 ? ['Приятна грешка в прогнозата', 'По-добре от очакваното', 'Повече от обещаното на плаката'] : good < 0 ? ['На плаката изглеждаше по-добре', 'Прогнозата не се сбъдна', 'Обещаното не се получи'] : mixed ? ['Едното добре, другото зле', 'Половин победа', 'Числата сочат в различни посоки'] : ['Обещано, станало, отметнато', 'Скучно и точно', 'Година по график'];
  var a = { gov: 1, no: d.issues.length ? d.issues[0].no + 1 : 1, w: S.week, q: V.q - 1, c: S.cycle, rubric: 'Година ' + y + ' от мандата', head: H1[(y - 1) % 3], dek: 'Какво обеща прогнозата преди ' + G.pl(y, 'година', 'години') + ' и какво стана.', paras: [
    'Растежът е ' + c(l.growth) + ' при обещани ' + c(p.growth[y]) + '. Инфлацията е ' + c(l.infl) + ' при обещани ' + c(p.infl[y]) + '. ' + (good > 0 ? [ 'Рядко пишем такова изречение: ' + who + ' се справя по-добре от собствената си прогноза.', cap(who) + ' обеща по-малко, отколкото постигна. Икономистите проверяват сметката втори път.', 'Числата са по-добри от обещаните. Въпросът вече е дали ще останат такива.' ][(y || 0) % 3] : good < 0 ? 'Министрите обясняват разликата с външни фактори. Външните фактори отказаха коментар.' : mixed ? cap(plus.join(' и ')) + ', но ' + minus.join(' и ') + ' от обещаното. ' + ['Министрите говорят за първото, опозицията – за второто.', 'Всяка партия вече си е избрала коя половина от това изречение да цитира.', 'И двете са верни, но на плаката ще влезе само едното.'][(y - 1) % 3] : 'Разликите са толкова малки, че пресконференцията продължи девет минути.'),
    'Държавният дълг вече е ' + c(A.debt, 0) + ' от БВП. ' + (Math.abs(df.debt[10]) < 1 ? 'Приетите досега закони и бюджет почти не променят прогнозата за следващите десет години.' : 'С приетите закони и бюджет през ' + X.year(S, 10) + ' г. ще е ' + c(X.at(me, 'debt', 10), 0) + ', а без тях би бил ' + c(X.at(b, 'debt', 10), 0) + '.' + (top ? ' Най-силно влияе „' + top.name + '“.' : '')),
    l.bal < -3 ? 'В края на годината дефицитът е ' + c(-l.bal) + ' от БВП, над границата от 3%. ' + X.edpText(S) + ' ' + ['Брюксел чете бюджета внимателно и без чувство за хумор.', 'Писмата оттам стават по-къси, което не е добър знак.', 'Финансовият министър вече знае наизуст разписанието на полетите до Брюксел.'][(y - 1) % 3] : (l.bal >= 0 ? 'В края на годината бюджетът няма дефицит. ' : 'В края на годината дефицитът е ' + c(-l.bal) + ' от БВП, в границата от 3%. ') + ['Брюксел мълчи, а това е добър знак.', 'Никой не организира празник, а би трябвало.', 'В бюджетната комисия това минава за вълнуваща новина.'][(y - 1) % 3],
    ['Избирателите помнят последната година, а дългът се трупа през всички години.', 'Остава да се види дали прогнозата ще остарее по-добре от предизборните плакати.', 'Следващата равносметка е след година. Лихвите текат и дотогава.'][(y - 1) % 3]], line: '', main: 'debt', grade: g, prev: prv ? prv.grade : null, react: {}, trust: S.gov.role === 'pm' ? (good > 0 ? 1 : good < 0 ? -1 : 0) : 0, snap: {} };
  ['growth', 'infl', 'ext', 'debt'].forEach(function (i) { a.snap[i] = X.HORIZONS.map(function (h) { return [X.at(me, i, h), X.at(b, i, h), X.at(me, i, h)]; }); }); a.y = X.HORIZONS.map(function (h) { return X.year(S, h); });
  if (a.trust) G.fx.apply(S, { trust: a.trust }); d.issues.unshift(a); if (d.issues.length > 8) d.issues.length = 8; G.Engine.push(S, { type: 'economist', no: a.no }); return a;
};
G.scenes.economist = { title: function (S, it) { return 'Списание „' + X.MAG + '“, брой ' + it.no; }, render: null,
  auto: function (S, it, skill) { var a = G.byId(D(S).issues.map(function (x) { return Object.assign(x, { id: x.no }); }), it.no); if (a) X.reply(S, a, skill > .5 ? (a.grade >= 50 ? 'use' : 'quiet') : G.pick(S, ['use', 'fight', 'quiet'])); G.Engine.done(S); } };
/* Умният бот маха най-вредната за оценката добавка веднъж на брой */
G.bot = (G.bot || []).concat(function (S, skill) { if (S.phase !== 'campaign' || skill < .7 || !G.Engine.early(S)) return; var m = G.Media.data(S), id, g = X.grade(S, 'me'); if (g < 45 && !m.covers.length) { id = 'staff'; G.Media.toggleCover(S, id); } });
})();
