/* Корен — ядро (KOREN.engine). Собственик: агент Ядро.
 *
 * Отговаря за: граф на уменията и разполагането му, напредък в localStorage,
 * сесии (упражнение, тест на раздел, предизвикателство, преговор), проверка на
 * отговорите, нива, интервално повторение, точки, препоръки, статистики, събития.
 *
 * Без модули, без външни библиотеки, без eval. Работи и от file://.
 * Съдържанието идва от KOREN.content (registry.js + app/data/*.js), което се
 * зарежда СЛЕД този файл — затова индексите се строят мързеливо (при init()
 * или при първото извикване и наново, ако съдържанието се промени).
 */
window.KOREN = window.KOREN || {};
(function (K) {
  "use strict";

  // Учебници (data/textbooks.js): KOREN.registerTextbook({id, subject, grade, title, publisher, year, note, chapters}).
  // registry.js не се променя, затова функцията е тук (engine.js се зарежда преди data/*.js).
  K.content = K.content || { subjects: [], units: [], skills: [], generators: {} };
  if (typeof K.registerTextbook !== "function") {
    K.registerTextbook = function (tb) { (K.content.textbooks = K.content.textbooks || []).push(tb); };
  }
  // Клончета (data/branches.js, v0.5): KOREN.registerBranch({...}). Обикновено идва от registry.js.
  if (typeof K.registerBranch !== "function") {
    K.registerBranch = function (b) { (K.content.branches = K.content.branches || []).push(b); };
  }
  K.branches = function (f) { return K.engine && K.engine.branches ? K.engine.branches(f) : []; };
  K.branch = function (id) { return K.engine && K.engine.branch ? K.engine.branch(id) : null; };
  // v0.6: истински изпити (data/exams.js, 16.1), връзки към видеа и статии (data/resources.js, 15.2),
  // 3D преживявания (data/experiences.js, 15.3). Файловете с данни се зареждат след engine.js.
  if (typeof K.registerExamPaper !== "function") {
    K.registerExamPaper = function (p) { (K.content.examPapers = K.content.examPapers || []).push(p); };
  }
  if (typeof K.registerResources !== "function") {
    K.registerResources = function (map) { (K.content.resources = K.content.resources || []).push(map); };
  }
  if (typeof K.registerExperiences !== "function") {
    K.registerExperiences = function (list) {
      var a = K.content.experiences = K.content.experiences || [];
      (Array.isArray(list) ? list : [list]).forEach(function (x) { a.push(x); });
    };
  }

  var STORAGE_KEY = "koren.v1";
  var DAY = 24 * 60 * 60 * 1000;

  var LEVELS = [
    { id: 0, name: "Не е започнато", points: 0 },
    { id: 1, name: "Опитано", points: 0 },
    { id: 2, name: "Запознат", points: 50 },
    { id: 3, name: "Владее", points: 80 },
    { id: 4, name: "Усвоено", points: 100 }
  ];
  var INTERVALS = [1, 3, 7, 16, 35];          // дни до следващия преговор според поредицата успехи (ниво „Запознат“)
  var RETEST_INTERVALS = [3, 7, 16, 35, 90];  // дни до следващото препитване на доказано умение (ниво ≥ „Владее“)
  var DROPS_MAX = 200;                         // пазим последните N загубени нива
  var UPS_MAX = 300;                           // v0.6.13: и последните N нови нива (за седмичното резюме за родителя)
  // Тест за ниво. maxGuess: най-голям общ шанс за налучкване на задачите на умение, за да се докаже („Владее“);
  // при „Сигурен съм“ на всички задачи – sureMaxGuess. repeatHours: в този срок повторният тест дава други задачи.
  var PLACEMENT = { perSkill: 2, maxItems: 30, maxGuess: 0.1, sureMaxGuess: 0.26, repeatHours: 24, seenMax: 600 };
  var POINTS_CORRECT = 10;                     // енергийни точки за верен отговор
  var POINTS_LEVELUP = 50;                     // енергийни точки за ново ниво
  var HISTORY_MAX = 50;                        // пазим последните N опита на умение
  // Ред на предметите (v0.4, 16 предмета): основните, после по класа, в който започват, после изкуствата.
  var SUBJECT_ORDER = ["math", "bulgarian", "homeland", "nature", "society", "physics", "chemistry", "biology",
    "history", "geography", "philosophy", "civics", "it", "tech", "music", "art"];
  var MIXED_KINDS = { quiz: 1, challenge: 1, review: 1, retest: 1 };
  // Засичане на гадаене: толкова поредни грешни отговора, всеки по-бърз от fastMs.
  var GUESS = { fastMs: 4000, streak: 3 };
  // BKT (Bayesian Knowledge Tracing): начална вероятност, учене, грешка по невнимание,
  // гадаене (по подразбиране; за всеки опит се пази и guess според типа задача).
  var BKT = { pInit: 0.15, pLearn: 0.1, pSlip: 0.1, pGuess: 0.2 };

  // Размери за layout() — UI може да ги промени преди да извика layout().
  var LAYOUT = { nodeW: 168, nodeH: 60, gapX: 28, gapY: 76, pad: 24 };

  /* ------------------------------------------------------------------ */
  /* Помощни функции                                                     */
  /* ------------------------------------------------------------------ */

  var nowFn = function () { return Date.now(); };
  function now() { return nowFn(); }

  function clone(x) { return x === undefined ? undefined : JSON.parse(JSON.stringify(x)); }
  function isObj(x) { return x !== null && typeof x === "object" && !Array.isArray(x); }
  function warn(msg) { if (typeof console !== "undefined" && console.warn) console.warn("[Корен] " + msg); }

  function dateKey(t) {
    var d = new Date(t);
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  }

  // Детерминиран генератор на случайни числа (mulberry32). rng() → [0, 1)
  function makeRng(seed) {
    var a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var seedCounter = 0;
  function freshSeed() { seedCounter++; return ((now() ^ (seedCounter * 2654435761)) >>> 0) || 7; }

  function shuffle(arr, rng) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  // Нормализиране на текстов отговор: малки букви, без интервали в краищата,
  // единични интервали, ё → е, без крайна точка/удивителна/запетая, кавички махнати.
  var HOMO = { "А": "A", "В": "B", "С": "C", "Е": "E", "Н": "H", "К": "K", "М": "M", "О": "O", "Р": "P", "Т": "T", "Х": "X", "У": "Y",
    "а": "a", "с": "c", "е": "e", "о": "o", "р": "p", "х": "x", "у": "y", "і": "i", "І": "I" };
  var SUBSUP = "₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹";
  // Отговор-формула: само латински букви, цифри, скоби и знаци, с поне една главна латинска буква и без дума от 4+ малки букви.
  function isFormula(a) {
    a = String(a == null ? "" : a).trim();
    return a.length <= 60 && /[A-Z]/.test(a) && /^[A-Za-z0-9()\[\]₀-₉⁰-⁹⁺⁻+\-−=→·.\s]+$/.test(a) && !/[a-z]{4,}/.test(a);
  }
  function formulaKey(s) {
    s = String(s == null ? "" : s);
    if (s.normalize) s = s.normalize("NFC");
    return s.replace(/[\s.]+$/, "").split("").map(function (c) {
      if (HOMO[c]) return HOMO[c];
      var i = SUBSUP.indexOf(c);
      if (i >= 0) return String(i % 10);
      return c === "⁺" ? "+" : c === "⁻" || c === "−" ? "-" : c;
    }).join("").replace(/\s+/g, "");
  }
  // М-06: латинска буква, която изглежда като българска („K“, „a“) → българската. Другите латински букви остават.
  var LOOK = {};
  "AА BВ CС EЕ HН KК MМ OО PР TТ XХ YУ aа cс eе oо pр xх yу kк".split(" ").forEach(function (p) { LOOK[p.charAt(0)] = p.charAt(1); });
  function lookCyr(s) { return String(s == null ? "" : s).replace(/[A-Za-z]/g, function (c) { return LOOK[c] || c; }); }
  /* У-08: верният отговор плюс думи от самия въпрос („деятелен залог“ на „Какъв е залогът?“) или „това е …“.
   * Не важи за въпроси с „или“, а цитатите „…“ и изброеното след двоеточие не се броят за думи от въпроса. */
  function extraWordsOk(u, a, prompt) {
    var p = plainText(prompt, 2000).toLowerCase();
    if (/(^|\s)или(\s|$)/.test(p) || !/[а-я]{3,}/.test(a)) return false;
    p = p.replace(/„[^“]*“/g, " ").replace(/:.*$/, " ");
    var w = (" " + u + " "), i = w.indexOf(" " + a + " ");
    if (i < 0) return false;
    var rest = (w.slice(0, i) + " " + w.slice(i + a.length + 2)).replace(/[.,!?–-]/g, " ").split(/\s+/).filter(Boolean);
    var words = p.split(/[^а-яa-z]+/), be = /(^| )(е|са|се) /.test(w.slice(0, i + 1));
    return rest.length > 0 && rest.length <= 4 && rest.every(function (x) {
      if (/^(това|е|са|се|казва|нарича)$/.test(x)) return true;
      if (/^(той|тя|то|те)$/.test(x)) return !!be;                   // „тя е точка“, но не „което то“
      if (x.length < 4 || x === "през") return false;                // „през Ботев“ не е „Ботев“, макар че „през“ е от въпроса
      var st = x.slice(0, Math.max(4, x.length - 2));
      return words.some(function (y) { return y.indexOf(st) === 0; });
    });
  }
  /* М-12: въпросът започва с предлог („В кой град…“, „С какво…“, „Къде…“) – приема се и отговор със същия предлог („в Охрид“, „с игла“).
   * „на“ при „Къде…“ – само ако и някой от записаните отговори е с „на“. */
  var ASKS = "(къде|откъде|накъде|докъде|(в|във|на|от|с|със|до|за|при|към|през|по) (?:кой|коя|кое|кои|кого|какъв|каква|какво|какви))(?![а-я])";
  var Q_PREP = new RegExp("(?:^|[.!?“)] ?)" + ASKS, "i"), Q_PREP_IN = new RegExp("(?:^|[^а-я])" + ASKS, "gi");   // второто – и вътре: „В долината на коя река…?“
  function prepKey(p) { return p === "във" ? "в" : p === "със" ? "с" : p; }
  function askedPreps(q, answers, x) { // q – съвпадение с Q_PREP, x – думата без предлога → предлозите, които отговарят на този въпрос
    var w = q[1].toLowerCase();
    if (q[2]) return [prepKey(q[2].toLowerCase())];
    if (w !== "къде") return w === "откъде" ? ["от"] : w === "докъде" ? ["до"] : ["на", "към"];   // „Накъде…“
    // „Къде…“: думата е записана с предлог („до прозореца“) → само с него; иначе „в“, а „на“ – ако и друг записан отговор е с „на“.
    var own = answers.map(function (a) { var m = LEAD.exec(a); return m && a.replace(LEAD, "") === x ? prepKey(m[1]) : ""; }).filter(Boolean);
    return own.length ? own : answers.some(function (a) { return /^на /.test(a); }) ? ["в", "на"] : ["в"];
  }
  function askedPrepOk(u, answers, prompt) {
    var q = Q_PREP.exec(plainText(prompt, 2000)), m = q && /^([а-я]+) (.+)$/.exec(u);
    return !!m && askedPreps(q, answers, m[2]).indexOf(prepKey(m[1])) >= 0 && answers.some(function (a) { return a.length > 2 && a === m[2]; });
  }
  /* М-35: разликата е само член („точката“ = „точка“), предлог („във фурната“ = „фурна“) или „р.“, „гр.“ пред името („р. Дунав“).
   * М-38: предлогът сменя смисъла („до главата“ не е „в главата“). Затова се приема само без предлог, с предлога от записания отговор
   * или с предлога от въпроса; „на“ при „Къде…“ – само ако и записан отговор е с „на“.
   * Думата е същата, затова отговорът е верен, а отдолу пише пълният отговор (loose).
   * Не важи, когато задачата пита за самата форма: член, предлог, число, правопис, допълване на изречение… */
  var FORM_ASKED = new RegExp("член|предлог|форма|окончани|представк|наставк|множествено|единствено|числ[оа] на|съглас|гласна|буква|букви|звук|сричк|ударени|правопис|правилно|поправ|препиш|" +
    "допълн|попълн|довърш|липсва|изпусн|постав|превърни|преобразув|образувай|замени|глагол|сказуем|подлог|определени|причасти|деепричаст|местоимени|наречи|прилагателн|съществителн|времето|наклонени|залог|степен|" +
    "сродн|корен|синоним|антоним|противополож|рима|рими|извади|от текста|от изречението|цитат|заглави|изговаря|дума|изречение в|съюз|запиши|надпис|_|…|\\.\\.\\.", "i");
  var LEAD = /^(в|във|на|от|с|със|до|за|при|към|през|по) (?=[а-я]{2}|[а-я]\. ?[а-я])/, KINDS = /^(?:р\.|река|гр\.|град|с\.|село|вр\.|връх|о\.|остров|ез\.|езеро|пл\.|планина) ?(?=[а-я]{3})/;
  function definite(w) { // всички възможни членувани форми на една дума
    if (w.length < 3 || !/^[а-я-]+$/.test(w)) return [];
    if (/[ая]$/.test(w)) return [w + "та"];
    if (/[ое]$/.test(w)) return /е$/.test(w) ? [w + "то", w + "те"] : [w + "то"];
    if (/и$/.test(w)) return /[шсчзц]ки$/.test(w) ? [w + "те", w + "я", w + "ят"] : [w + "те"];   // „българи“ не е „България“
    if (/й$/.test(w)) return [w.slice(0, -1) + "я", w.slice(0, -1) + "ят"];
    if (/[ую]$/.test(w)) return [w + "то"];
    return [w + "а", w + "ът", w + "я", w + "ят", w + "та"].concat(/(ен|ов|ев|ин|ск)$/.test(w) ? [w + "ия", w + "ият", w.replace(/ен$/, "н") + "ия", w.replace(/ен$/, "н") + "ият"] : []);
  }
  function sameButArticle(x, y, clear) { // y е x с един член (в коя да е от думите); clear – без „-а/-я“ („лирик“ не е „лирика“ без член)
    var a = x.split(" "), b = y.split(" "), diff = -1;
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) { if (diff >= 0) return false; diff = i; }
    return diff < 0 || definite(a[diff]).filter(function (w) { return !clear || /(ът|ят|та|то|те)$/.test(w); }).indexOf(b[diff]) >= 0;
  }
  function looseOk(u, answers, prompt, only) { // only – сравнява само с този записан отговор
    var p = plainText(prompt, 2000), pu = LEAD.exec(u);
    p = p.replace(/\(?(?:Напиши |с )?(?:една|само една|една сложна|две|2|1) дум[аи]\)?|Напиши (?:я|го) с една дума/gi, "");
    if (FORM_ASKED.test(p) || !/\?\s*(?:\([^)]*\)\s*)?(?:Напиши[^?]*|Отговори[^?]*)?[\s.]*$/.test(p)) return false;
    var kp = pu ? prepKey(pu[1]) : "";
    function asked(x) { // пита ли въпросът с този предлог
      var q;
      Q_PREP_IN.lastIndex = 0;
      while ((q = Q_PREP_IN.exec(p))) { if (askedPreps(q, answers, x).indexOf(kp) >= 0) return true; Q_PREP_IN.lastIndex--; }
      return false;
    }
    var su = u.replace(LEAD, "").replace(KINDS, "");
    return (only ? [only] : answers).some(function (a) {
      var pa = LEAD.exec(a), sa = a.replace(LEAD, "").replace(KINDS, "");
      if (!/^[а-я][а-я -]{2,}$/.test(sa) || !/^[а-я][а-я -]{2,}$/.test(su)) return false;
      if (pu && (pa ? prepKey(pa[1]) !== kp : !asked(a))) return false;
      return su === sa || sameButArticle(sa, su) || sameButArticle(su, sa, true);
    });
  }
  function normalizeText(s) {
    s = String(s == null ? "" : s);
    if (s.normalize) s = s.normalize("NFC");
    s = s.toLowerCase().replace(/ё/g, "е").replace(/[„“”"«»]/g, "");
    s = s.replace(/\s+/g, " ").trim().replace(/[.!?;:,]+$/, "").trim();
    s = s.replace(/\s*([\/:,])\s*/g, "$1");     // „5 / 7“ = „5/7“, „1 :4“ = „1:4“
    return s;
  }

  // Смесено число „1 2/3“ (цяло, интервал, дроб) → [числител, знаменател] на неправилната дроб; друго → null.
  // „12 000/3“ (три цифри след интервала и по-голямо от знаменателя) е интервал за хиляди, а не смесено число.
  function mixedParts(v) {
    var m = /^([-−–+]?)\s*(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(String(v == null ? "" : v).trim());
    if (!m || +m[4] === 0 || (m[3].length === 3 && (m[3].charAt(0) === "0" || +m[3] >= +m[4]))) return null;
    var n = +m[2] * +m[4] + +m[3];
    return [m[1] && m[1] !== "+" ? -n : n, +m[4]];
  }

  // Число от текст: приема запетая или точка, интервали за хиляди, „−“, дроб „a/b“ и смесено число „1 2/3“.
  function parseNumber(v) {
    if (typeof v === "number") return isFinite(v) ? v : NaN;
    var mixed = mixedParts(v);
    if (mixed) return mixed[0] / mixed[1];
    var s = String(v == null ? "" : v).trim().replace(/[\s  ]/g, "").replace(/[−–—]/g, "-");
    if (!s) return NaN;
    var frac = /^(-?\d+(?:[.,]\d+)?)\/(-?\d+(?:[.,]\d+)?)$/.exec(s);
    if (frac) {
      var den = parseFloat(frac[2].replace(",", "."));
      return den === 0 ? NaN : parseFloat(frac[1].replace(",", ".")) / den;
    }
    s = s.replace(",", ".");
    if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return NaN;
    return parseFloat(s);
  }

  /* Мерни единици в числов отговор.
   * Опашката след числото се приема САМО ако е единицата на задачата
   * (exercise.unit) или неин правописен вариант: „35 см“, „35см“, „35 cm“,
   * „35 см.“, „35 сантиметра“; „кв. см“ = „см²“ = „cm2“. Друга единица → грешно
   * и checkAnswer връща wrongUnit:true. Число без единица остава вярно. */
  var UNIT_ALIASES = {
    "мм": ["mm", "милиметър", "милиметра", "милиметри"],
    "см": ["cm", "сантиметър", "сантиметра", "сантиметри"],
    "дм": ["dm", "дециметър", "дециметра", "дециметри"],
    "м": ["m", "метър", "метра", "метри"],
    "км": ["km", "километър", "километра", "километри"],
    "г": ["g", "гр", "грам", "грама", "грамове"],
    "кг": ["kg", "килограм", "килограма", "килограми"],
    "т": ["t", "тон", "тона", "тонове"],
    "мл": ["ml", "милилитър", "милилитра", "милилитри"],
    "л": ["l", "литър", "литра", "литри"],
    "с": ["s", "сек", "секунда", "секунди"],
    "мин": ["min", "минута", "минути"],
    "ч": ["h", "час", "часа", "часове"],
    "°": ["º", "градус", "градуса", "градуси", "deg"],
    "°c": ["°с", "ºc", "ºс"],
    "%": ["процент", "процента", "проценти", "на сто", "насто"],
    "евро": ["€", "eur", "euro", "евра"],
    "лв": ["лев", "лева", "bgn"],
    "м/с": ["m/s", "м в секунда", "мвсекунда", "метра в секунда", "метравсекунда", "метра за секунда", "метразасекунда"],
    "км/ч": ["km/h", "кмч", "км в час", "кмвчас", "км за час", "кмзачас", "километра в час", "километравчас", "километра за час", "километразачас"],
    // Физика и химия: кирилица, латиница и символи (сравнява се с малки букви)
    "н": ["n", "нютон", "нютона", "нютони"],
    "кн": ["kn", "килонютон", "килонютона"],
    "а": ["a", "ампер", "ампера"],
    "в": ["v", "волт", "волта"],
    "ом": ["ω", "ω", "ohm", "ома"],
    "дж": ["j", "джаул", "джаула"],
    "кдж": ["kj", "килоджаул", "килоджаула"],
    "вт": ["w", "ват", "вата"],
    "квт": ["kw", "киловат", "киловата"],
    "па": ["pa", "паскал", "паскала"],
    "кпа": ["kpa", "килопаскал", "килопаскала"],
    "мол": ["mol", "мола", "молове"],
    "г/мол": ["g/mol"],
    "мг": ["mg", "милиграм", "милиграма", "милиграми"],
    "ма": ["милиампер", "милиампера"],
    "мв": ["mv", "миливолт", "миливолта"],
    "кв": ["kv", "киловолт", "киловолта"],
    "ком": ["kω", "kohm", "килоом", "килоома"],
    "хпа": ["hpa", "хектопаскал", "хектопаскала"],
    // Физика 8.–10. клас: светлина, атом и ядро, космос, радиация.
    // Сравнява се с малки букви: „К“ (келвин) става „к“ — самостоятелно „к“ няма друго значение,
    // а представката „к-“ (км, кг, кДж…) винаги е с още букви, затова не се бъркат.
    "нм": ["nm", "нанометър", "нанометра", "нанометри"],
    "мкм": ["µm", "μm", "um", "микрометър", "микрометра", "микрометри", "микрон", "микрона"],
    "ев": ["ev", "електронволт", "електронволта"],
    "мев": ["mev", "мегаелектронволт", "мегаелектронволта"],
    "км/с": ["km/s", "км в секунда", "кмвсекунда", "километра в секунда", "километравсекунда"],
    "к": ["k", "келвин", "келвина"],
    // А-03: в 5.–12. клас единиците в задачите са с латиница; ученикът може да пише и с кирилица.
    "кл": ["кулон", "кулона", "кулони"], "мкл": ["mc", "миликулон", "миликулона"], "мккл": ["µc", "uc", "микрокулон", "микрокулона"], "нкл": ["nc", "нанокулон", "нанокулона"],
    "мкф": ["µf", "uf", "микрофарад", "микрофарада"], "тл": ["тесла", "тесли"], "мн": ["mn", "милинютон", "милинютона"],
    "мдж": ["mj", "милиджаул", "милиджаула"], "мвт": ["mw", "миливат", "миливата"], "мпа": ["mpa", "мегапаскал", "мегапаскала"],
    "хц": ["hz", "херц", "херца", "херци"], "кхц": ["khz", "килохерц", "килохерца"], "мхц": ["mhz", "мегахерц", "мегахерца"],
    "дб": ["db", "децибел", "децибела"], "мкс": ["µs", "us", "микросекунда", "микросекунди"], "мс": ["ms", "милисекунда", "милисекунди"],
    "ха": ["ha", "хектар", "хектара"], "ккал": ["kcal", "килокалория", "килокалории"], "кал": ["cal", "калория", "калории"],
    "мпк": ["mpc", "мегапарсек", "мегапарсека"], "вб": ["wb", "вебер", "вебера"],
    "мгр": ["mgy", "милигрей", "милигрея"],
    "мзв": ["msv", "милизиверт", "милизиверта"],
    "зв": ["sv", "зиверт", "зиверта"],
    // Енергия у дома (Технологии, физика): „кВт.ч“, „kWh“, „kW·h“.
    "квтч": ["kwh", "kw·h", "квт·ч", "киловатчас", "киловатчаса", "киловатчасове", "киловат-час", "киловат-часа", "киловат-часове"],
    "втч": ["wh", "w·h", "вт·ч", "ватчас", "ватчаса", "ват-час", "ват-часа"]
    // „Гр“ за грей нарочно липсва: „гр“ е грам. Пишете „mGy“/„мГр“.
  };
  // Множествено число и други форми, които също значат единицата.
  [["н", "нютони"], ["а", "ампери"], ["в", "волтове"], ["ом", "оми"], ["дж", "джаули"], ["кдж", "килоджаули"],
   ["вт", "вата", "ватове"], ["квт", "киловати"], ["па", "паскали"], ["кпа", "килопаскали"], ["кн", "килонютони"], ["ма", "ma"]
  ].forEach(function (r) { r.slice(1).forEach(function (a) { if (UNIT_ALIASES[r[0]].indexOf(a) < 0) UNIT_ALIASES[r[0]].push(a); }); });

  /* Кратни единици: семейство и множител към основната. „0,6 кДж“ е вярно за 600 Дж,
   * освен ако задачата е за превръщане (виж conversionAsked). Площ и обем се
   * получават от дължината (см2 = 0,0001 м2); л = дм3, мл = см3. */
  var UNIT_FACTORS = {
    "мм": ["L", 0.001], "см": ["L", 0.01], "дм": ["L", 0.1], "м": ["L", 1], "км": ["L", 1000],
    "мг": ["M", 0.001], "г": ["M", 1], "кг": ["M", 1000], "т": ["M", 1e6],
    "мл": ["L3", 1e-6], "л": ["L3", 0.001],
    "с": ["T", 1], "мин": ["T", 60], "ч": ["T", 3600],
    "м/с": ["V", 1], "км/ч": ["V", 1 / 3.6],
    "н": ["F", 1], "кн": ["F", 1000],
    "дж": ["E", 1], "кдж": ["E", 1000],
    "вт": ["P", 1], "квт": ["P", 1000],
    "па": ["Pr", 1], "хпа": ["Pr", 100], "кпа": ["Pr", 1000],
    "а": ["I", 1], "ма": ["I", 0.001],
    "в": ["U", 1], "мв": ["U", 0.001], "кв": ["U", 1000],
    "ом": ["R", 1], "ком": ["R", 1000],
    "нм": ["L", 1e-9], "мкм": ["L", 1e-6],
    "км/с": ["V", 1000],
    "ев": ["EV", 1], "мев": ["EV", 1e6],          // еВ ↔ МеВ (не ги смесваме с Дж)
    "мзв": ["Sv", 0.001], "зв": ["Sv", 1],
    "кл": ["Q", 1], "мкл": ["Q", 0.001], "мккл": ["Q", 1e-6], "нкл": ["Q", 1e-9], "мн": ["F", 0.001],
    "хц": ["Hz", 1], "кхц": ["Hz", 1000], "мхц": ["Hz", 1e6], "мс": ["T", 0.001], "мкс": ["T", 1e-6],
    "втч": ["E", 3600], "квтч": ["E", 3.6e6]
    // К (келвин) няма множител: °C ↔ К не е умножение, затова друга единица остава грешна.
  };
  function unitFactor(canon) {
    if (UNIT_FACTORS[canon]) return UNIT_FACTORS[canon];
    var m = /^(.+)([23])$/.exec(canon || "");
    if (m && UNIT_FACTORS[m[1]] && UNIT_FACTORS[m[1]][0] === "L") return ["L" + m[2], Math.pow(UNIT_FACTORS[m[1]][1], +m[2])];
    return null;
  }

  // Задачата пита за превръщане или за определена единица? Тогава друга единица не се приема.
  // Признаци: „превърни/изрази“; „колко <единица>“ или „в <единица>“ с единицата на задачата;
  // числото на ученика е в условието („Колко г са 0,6 кг?“ → „0,6 кг“ не е отговор).
  function conversionAsked(ex, typedNum) {
    var p = String(ex.prompt || "").replace(/<[^>]*>/g, " ");
    if (/превър|преобраз|изрази|изразете/i.test(p)) return true;
    var want = canonUnit(ex.unit);
    var words = p.toLowerCase().replace(/[(),.;:!?„“"]/g, " ").split(/\s+/).filter(Boolean);
    for (var i = 0; i < words.length - 1; i++) {
      if ((words[i] === "колко" || words[i] === "в" || words[i] === "във") && canonUnit(words[i + 1]) === want) return true;
    }
    var num = String(typedNum).trim().replace(/[−–]/g, "-").replace(".", ",");
    var nums = p.replace(/[−–]/g, "-").match(/-?\d+(?:[.,]\d+)?/g) || [];
    return nums.some(function (n) { return n.replace(".", ",") === num; });
  }
  var UNIT_CANON = {};
  Object.keys(UNIT_ALIASES).forEach(function (k) {
    UNIT_CANON[k] = k;
    UNIT_ALIASES[k].forEach(function (a) { UNIT_CANON[a] = k; });
  });

  // Знаци, при които главната буква носи смисъл: „C“ е кулон (не „с“ – секунда), „T“ е тесла (не „т“ – тон),
  // „MJ“ е мегаджаул (не „mJ“ – милиджаул).
  var UNIT_CASED = {
    "C": "кл", "С": "кл", "Кл": "кл", "T": "тл", "Т": "тл", "Тл": "тл",
    "MJ": "мега-дж", "МДж": "мега-дж", "mJ": "мдж", "мДж": "мдж", "MW": "мега-вт", "МВт": "мега-вт", "mW": "мвт", "мВт": "мвт",
    "MPa": "мпа", "МПа": "мпа", "MN": "мега-н", "МН": "мега-н", "mN": "мн", "мН": "мн", "MV": "мега-в", "МВ": "мега-в", "mV": "мв", "мВ": "мв",
    "MA": "мега-а", "МА": "мега-а", "mA": "ма", "мА": "ма"
  };
  function casedUnit(u) {
    var s = String(u == null ? "" : u).trim().replace(/\.$/, "");
    return Object.prototype.hasOwnProperty.call(UNIT_CASED, s) ? UNIT_CASED[s] : "";
  }

  // Канонична форма: малки букви, без интервали и точки, ²/³ → 2/3, „кв.“/„куб.“ → 2/3.
  function canonUnit(u) {
    var s = String(u == null ? "" : u);
    if (s.normalize) s = s.normalize("NFC");
    // Съставна единица („g/cm³“, „N/C“, „J/(kg·K)“): всяка част поотделно, та „г/см³“ и „g/cm³“ да са едно и също.
    if (/[\/·]/.test(s) && !UNIT_CANON[s.toLowerCase().replace(/[\s.]/g, "")]) {
      return s.split(/([\/·()])/).map(function (x) { return /^[\/·()]?$/.test(x) ? x : casedUnit(x) || canonUnit(x); }).join("");
    }
    s = s.toLowerCase().replace(/μ/g, "µ").replace(/ё/g, "е").replace(/[\s.]/g, "").replace(/²/g, "2").replace(/³/g, "3").replace(/\^/g, "");
    if (!s) return "";
    if (UNIT_CANON[s]) return UNIT_CANON[s];   // първо познатите: „квт“ е киловат, не „кв. т“
    var pre = /^(квадратни|квадратен|квадратна|кв|sq)(.+)$/.exec(s);
    if (pre) return canonUnit(pre[2]) + "2";
    pre = /^(кубични|кубичен|кубически|куб|cu)(.+)$/.exec(s);
    if (pre) return canonUnit(pre[2]) + "3";
    var pow = /^(.+?)([23])$/.exec(s);
    if (pow && UNIT_CANON[pow[1]]) return UNIT_CANON[pow[1]] + pow[2];
    return UNIT_CANON[s] || s;
  }

  // Съвпада ли написаната единица с тази на задачата?
  function unitMatches(given, expected) {
    var g = canonUnit(given), e = canonUnit(expected);
    if (!g || !e) return false;
    if (e === "°c" && /^\s*([cс]|градус[аи]?\s+(по\s+)?целзий)\.?\s*$/i.test(String(given))) return true;
    var cg = casedUnit(given), ce = casedUnit(expected);
    if (cg && ce) return cg === ce;
    if (g === e || cg === e || g === ce) return true;
    if (e === "°c" && g === "°") return true;
    // Брой предмети („книги“, „бонбона“, „ученици“): същата основа, друго окончание.
    if (/^[а-я]{4,}$/.test(e) && /^[а-я]+$/.test(g) && !UNIT_CANON[g]) {
      var stem = e.slice(0, Math.max(4, e.length - 2));
      return g.indexOf(stem) === 0 && g.length <= e.length + 2;
    }
    return false;
  }

  // Разделя „35 см“ на {num:"35", unit:"см"}. Без опашка → unit:null.
  // Не пипа научен запис („1e5“) и дроби („7/2“).
  function splitUnit(v) {
    if (typeof v === "number") return { num: v, unit: null };
    var s = String(v == null ? "" : v).trim();
    var m = /^(.*?\d)\s*([^\d\s.,+\-−–\/].*)$/.exec(s);
    if (!m || /^e[-+]?\d+$/i.test(m[2])) return { num: s, unit: null };
    return { num: m[1], unit: m[2].trim() };
  }

  function formatNumber(n) {
    var s = String(Math.round(n * 1e9) / 1e9);
    return s.replace(".", ",");
  }

  /* ------------------------------------------------------------------ */
  /* Хранилище: localStorage с резервен вариант в паметта               */
  /* ------------------------------------------------------------------ */

  var ls = null;            // реалният localStorage, ако е достъпен
  var memoryOnly = false;   // true → пазим само в паметта
  var state = null;         // целият напредък

  function emptyState() {
    return { version: 1, created: now(), skills: {}, activity: {}, points: 0, ext: {}, drops: [], paths: { custom: {}, active: {}, grade: {} },
      checkup: { last: null, seen: [] }, exams: {}, placementSeen: { at: 0, keys: [] }, examsSeen: [] };
  }

  function detectStorage() {
    try {
      var s = (typeof window !== "undefined" && window.localStorage) || null;
      if (!s) throw new Error("няма localStorage");
      var probe = STORAGE_KEY + ".probe";
      s.setItem(probe, "1"); s.removeItem(probe);
      ls = s; memoryOnly = false;
    } catch (e) {
      ls = null; memoryOnly = true;
      warn("localStorage не е достъпен — напредъкът се пази само в паметта.");
    }
  }

  function sanitizeState(obj) {
    if (!isObj(obj) || obj.version !== 1) return null;
    var st = emptyState();
    st.created = typeof obj.created === "number" ? obj.created : st.created;
    st.points = typeof obj.points === "number" && obj.points >= 0 ? obj.points : 0;
    st.ext = isObj(obj.ext) ? obj.ext : {};
    if (isObj(obj.activity)) {
      Object.keys(obj.activity).forEach(function (k) {
        var a = obj.activity[k];
        if (/^\d{4}-\d{2}-\d{2}$/.test(k) && isObj(a)) {
          st.activity[k] = { attempts: +a.attempts || 0, correct: +a.correct || 0, ms: +a.ms || 0 };
        }
      });
    }
    if (isObj(obj.skills)) {
      Object.keys(obj.skills).forEach(function (id) {
        var s = obj.skills[id];
        if (!isObj(s)) return;
        var lv = Math.max(0, Math.min(4, Math.floor(+s.level || 0)));
        st.skills[id] = {
          level: lv,
          points: +s.points || 0,
          attempts: +s.attempts || 0,
          correct: +s.correct || 0,
          lastPracticed: typeof s.lastPracticed === "number" ? s.lastPracticed : null,
          nextReview: typeof s.nextReview === "number" ? s.nextReview : null,
          streak: Math.max(0, Math.floor(+s.streak || 0)),
          history: Array.isArray(s.history) ? s.history.slice(-HISTORY_MAX).map(cleanHistory).filter(Boolean) : [],
          nextRetest: typeof s.nextRetest === "number" && isFinite(s.nextRetest) ? s.nextRetest : null,
          retestStep: Math.max(0, Math.min(RETEST_INTERVALS.length - 1, Math.floor(+s.retestStep || 0))),
          inferred: s.inferred === true && lv === 2,
          practicedAt: typeof s.practicedAt === "number" && isFinite(s.practicedAt) ? s.practicedAt : null
        };
        if (Array.isArray(s.seenAns)) st.skills[id].seenAns = s.seenAns.filter(function (x) { return typeof x === "string" && x.length < 20; }).slice(-60);
        var k = st.skills[id];
        if (!k.level && k.attempts > 0) k.level = 1;            // У-19: има отговори → „Опитано“ (и за стари недовършени упражнения)
        // Преход от v0.2: доказано умение без срок за препитване получава срока на стария преговор.
        if (k.level >= 3 && k.nextRetest == null) k.nextRetest = k.nextReview != null ? k.nextReview : dayStart(now() + RETEST_INTERVALS[0] * DAY);
        if (k.level >= 3) k.nextReview = k.nextRetest;
        if (k.level < 3) { k.nextRetest = null; k.retestStep = 0; }
      });
    }
    if (Array.isArray(obj.drops)) {
      st.drops = obj.drops.filter(function (d) {
        return isObj(d) && typeof d.skillId === "string" && d.skillId.length < 120 && typeof d.t === "number" &&
          [0, 1, 2, 3, 4].indexOf(d.from) >= 0 && [0, 1, 2, 3, 4].indexOf(d.to) >= 0;
      }).slice(-DROPS_MAX).map(function (d) { return { skillId: d.skillId, t: d.t, from: d.from, to: d.to, kind: typeof d.kind === "string" ? d.kind.slice(0, 20) : "" }; });
    }
    if (Array.isArray(obj.ups)) {
      st.ups = obj.ups.filter(function (d) {
        return isObj(d) && typeof d.skillId === "string" && d.skillId.length < 120 && typeof d.t === "number" &&
          [0, 1, 2, 3].indexOf(d.from) >= 0 && [2, 3, 4].indexOf(d.to) >= 0 && d.to > d.from;
      }).slice(-UPS_MAX).map(function (d) { return { skillId: d.skillId, t: d.t, from: d.from, to: d.to, kind: typeof d.kind === "string" ? d.kind.slice(0, 20) : "" }; });
    }
    if (isObj(obj.paths)) {
      var P = obj.paths;
      if (isObj(P.custom)) Object.keys(P.custom).forEach(function (id) {
        var cp = cleanPath(P.custom[id]);
        if (cp && cp.id === id) st.paths.custom[id] = cp;
      });
      if (isObj(P.active)) Object.keys(P.active).forEach(function (k) {
        if (/^[a-z][a-z0-9-]*\|\d{1,2}$/.test(k) && typeof P.active[k] === "string" && P.active[k].length < 200) st.paths.active[k] = P.active[k];
      });
      if (isObj(P.grade)) Object.keys(P.grade).forEach(function (k) {
        var g = +P.grade[k];
        if (/^[a-z][a-z0-9-]*$/.test(k) && g >= 1 && g <= 12 && g % 1 === 0) st.paths.grade[k] = g;
      });
    }
    st.checkup = cleanCheckup(obj.checkup);
    st.exams = cleanExams(obj.exams);
    st.examsOpen = cleanExamsOpen(obj.examsOpen);
    if (Array.isArray(obj.examsSeen)) st.examsSeen = obj.examsSeen.filter(function (x) { return typeof x === "string" && /^paper\.[a-z0-9.-]{1,100}$/.test(x); }).slice(-300);
    if (isObj(obj.placementSeen) && typeof obj.placementSeen.at === "number" && isFinite(obj.placementSeen.at) && Array.isArray(obj.placementSeen.keys)) {
      st.placementSeen = { at: obj.placementSeen.at, keys: obj.placementSeen.keys.filter(function (x) { return typeof x === "string" && /^[a-z0-9]{1,12}$/.test(x); }).slice(-PLACEMENT.seenMax) };
    }
    return st;
  }

  // v0.6: тест за напредъка — последната снимка (преди теста) и промените от него; seen — ключове на
  // вече решавани задачи (без точки за повторение).
  var CHECKUP_SEEN_MAX = 3000, CHECKUP_SNAPSHOT_MAX = 6000;
  var ANY_SKILL_RE = /^[a-z][a-z0-9-]*\.[a-z0-9.-]+$/;
  function lvlOk(x) { return x === 0 || x === 1 || x === 2 || x === 3 || x === 4; }
  function cleanCheckup(c) {
    var out = { last: null, seen: [] };
    if (!isObj(c)) return out;
    if (Array.isArray(c.seen)) out.seen = c.seen.filter(function (x) { return typeof x === "string" && /^[a-z0-9]{1,12}$/.test(x); }).slice(-CHECKUP_SEEN_MAX);
    var L = c.last;
    if (isObj(L) && typeof L.at === "number" && isObj(L.before) && Array.isArray(L.changes)) {
      var before = {}, n = 0;
      Object.keys(L.before).forEach(function (id) {
        if (n >= CHECKUP_SNAPSHOT_MAX || !ANY_SKILL_RE.test(id) || id.length > 120 || !lvlOk(L.before[id]) || !L.before[id]) return;
        before[id] = L.before[id]; n++;
      });
      var toInt = function (x) { x = Math.floor(+x); return isFinite(x) && x >= 0 ? Math.min(x, 100000) : 0; };
      out.last = {
        at: L.at, before: before,
        branches: (Array.isArray(L.branches) ? L.branches : []).filter(function (x) { return typeof x === "string" && x.length < 120; }).slice(0, 60),
        requested: toInt(L.requested), total: toInt(L.total), answered: toInt(L.answered), correct: toInt(L.correct), up: toInt(L.up), down: toInt(L.down), low: L.low === true, held: toInt(L.held),
        changes: L.changes.filter(function (x) {
          return isObj(x) && typeof x.skillId === "string" && ANY_SKILL_RE.test(x.skillId) && lvlOk(x.from) && lvlOk(x.to);
        }).slice(0, 500).map(function (x) { return { skillId: x.skillId, from: x.from, to: x.to }; })
      };
    }
    return out;
  }
  // v0.6: решени истински изпити → {paperId: {best, bestPoints, total, maxPoints, last, lastPoints, at, times}}
  function cleanExams(o) {
    var out = {};
    if (!isObj(o)) return out;
    Object.keys(o).slice(0, 300).forEach(function (id) {
      var x = o[id];
      if (!/^paper\.[a-z0-9.-]{1,100}$/.test(id) || !isObj(x)) return;
      var num = function (v) { v = +v; return isFinite(v) && v >= 0 ? Math.min(v, 100000) : 0; };
      out[id] = { best: num(x.best), bestPoints: num(x.bestPoints), total: num(x.total), maxPoints: num(x.maxPoints),
        last: num(x.last), lastPoints: num(x.lastPoints), at: typeof x.at === "number" ? x.at : 0, times: Math.floor(num(x.times)) };
      var lt = cleanTry(x.lastTry);
      if (lt) out[id].lastTry = lt;
    });
    return out;
  }
  // v0.6.15 (Г-01, Г-02, Г-07): отговорите в един изпит. Пазим само отговорите (не и задачите – те са в data/exams.js):
  //   examsOpen[paperId] – започнат и недовършен изпит (отделно от упражненията, по един на изпит, EXAM_KEEP_DAYS дни);
  //   exams[paperId].lastTry – последният завършен опит, за да може да се прегледат грешките по всяко време.
  //   {at, mode: "learn"|"real", ms, a: [{u: отговор, h?: 1 (подсказка), t?: ms}], cur?, draft?: {номер на задача: отговор}}
  var EXAM_KEEP_DAYS = 30;
  function cleanAnswer(u) {
    if (typeof u === "number") return isFinite(u) && Math.abs(u) < 1e15 ? u : null;
    if (typeof u === "string") return u.replace(/[\u0000-\u001f]/g, " ").slice(0, 300);
    if (Array.isArray(u)) return u.filter(function (x) { return typeof x === "number" && x % 1 === 0 && x >= 0 && x < 20; }).slice(0, 20);
    return null;
  }
  function cleanTry(x) {
    if (!isObj(x) || typeof x.at !== "number" || !isFinite(x.at) || !Array.isArray(x.a) || x.a.length > 200) return null;
    var out = { at: x.at, mode: x.mode === "real" ? "real" : "learn", ms: Math.max(0, Math.min(+x.ms || 0, 1e9)), a: [] };
    for (var i = 0; i < x.a.length; i++) {
      var a = x.a[i];
      if (!isObj(a)) return null;
      var o = { u: cleanAnswer(a.u) };
      if (a.h) o.h = 1;
      if (+a.t > 0) o.t = Math.min(Math.round(+a.t), 1e8);
      out.a.push(o);
    }
    if (isObj(x.draft)) {
      out.draft = {};
      Object.keys(x.draft).slice(0, 200).forEach(function (k) { if (/^\d{1,3}$/.test(k)) out.draft[k] = cleanAnswer(x.draft[k]); });
      out.cur = Math.max(0, Math.min(Math.floor(+x.cur || 0), 199));
    }
    return out;
  }
  function cleanExamsOpen(o) {
    var out = {};
    if (!isObj(o)) return out;
    Object.keys(o).slice(0, 100).forEach(function (id) {
      var t = /^paper\.[a-z0-9.-]{1,100}$/.test(id) ? cleanTry(o[id]) : null;
      if (t) { if (o[id].repeat) t.repeat = true; out[id] = t; }
    });
    return out;
  }

  // Път (учебник/мой учебник): само познатите полета, с ограничения на размера.
  var SKILL_ID_RE = /^[a-z]+\.[a-z0-9-]+\.[a-z0-9-]+$/;
  function cleanStr(x, max) { return typeof x === "string" ? x.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max) : ""; }
  function cleanPath(p) {
    if (!isObj(p)) return null;
    var id = cleanStr(p.id, 80), subject = cleanStr(p.subject, 30), grade = +p.grade;
    if (!/^custom:[a-z0-9-]{1,60}$/.test(id) || !/^[a-z][a-z0-9-]*$/.test(subject) || !(grade >= 1 && grade <= 12 && grade % 1 === 0)) return null;
    var chapters = (Array.isArray(p.chapters) ? p.chapters : []).slice(0, 200).map(function (c) {
      if (!isObj(c)) return null;
      var seen = {};
      var skills = (Array.isArray(c.skills) ? c.skills : []).filter(function (x) {
        if (typeof x !== "string" || !SKILL_ID_RE.test(x) || seen[x]) return false;
        seen[x] = 1; return true;
      }).slice(0, 500);
      return { title: cleanStr(c.title, 120) || "Глава", skills: skills };
    }).filter(Boolean);
    return {
      id: id, kind: "custom", subject: subject, grade: grade,
      title: cleanStr(p.title, 120) || "Мой учебник",
      note: cleanStr(p.note, 500),
      updated: typeof p.updated === "number" ? p.updated : 0,
      chapters: chapters
    };
  }

  // Запис от историята на умение: само познатите полета с верни типове.
  function cleanHistory(h) {
    if (!isObj(h) || typeof h.correct !== "boolean") return null;
    var o = { t: typeof h.t === "number" ? h.t : 0, kind: typeof h.kind === "string" ? h.kind.slice(0, 20) : "", correct: h.correct, hint: h.hint === true };
    if (typeof h.g === "number" && h.g >= 0 && h.g < 1) o.g = h.g;
    if (typeof h.ms === "number" && h.ms > 0 && isFinite(h.ms)) o.ms = Math.round(h.ms);
    if (h.conf === 1 || h.conf === 2 || h.conf === 3) o.conf = h.conf;
    if (h.dk === 1 && !h.correct) o.dk = 1;
    return o;
  }

  /* ---------------- Р1-В3: профили на едно устройство (братя и сестри) ----------------
     Всеки профил има свой напредък (и своя игра). Профил 1 ползва стария ключ „koren.v1“, другите – „koren.v1.pN“.
     Името е по избор и кратко (без лични данни, напр. „Профил 2“). Списъкът е в „koren.profiles.v1“. */
  var PROFILES_KEY = "koren.profiles.v1", PROFILES_MAX = 8, PROFILE_ID_RE = /^p[1-9][0-9]{0,2}$/;
  var profilesMem = null;   // {active, list:[{id, name, created}]}
  function defaultProfiles() { return { active: "p1", list: [{ id: "p1", name: "Профил 1", created: 0 }] }; }
  function cleanProfileName(x, fallback) {
    var n = cleanStr(x, 30).replace(/[<>"'`\\]/g, "");
    return n || fallback;
  }
  function loadProfiles() {
    var raw = null, P = null;
    if (ls) { try { raw = ls.getItem(PROFILES_KEY); } catch (e) { raw = null; } }
    if (raw) { try { P = JSON.parse(raw); } catch (e) { P = null; } }
    else if (profilesMem) P = profilesMem;
    var out = defaultProfiles(), seen = {};
    if (isObj(P) && Array.isArray(P.list)) {
      var list = [];
      P.list.slice(0, PROFILES_MAX).forEach(function (x) {
        if (!isObj(x) || typeof x.id !== "string" || !PROFILE_ID_RE.test(x.id) || seen[x.id]) return;
        seen[x.id] = 1;
        list.push({ id: x.id, name: cleanProfileName(x.name, "Профил " + x.id.slice(1)), created: typeof x.created === "number" ? x.created : 0 });
      });
      if (list.length) { out.list = list; out.active = typeof P.active === "string" && seen[P.active] ? P.active : list[0].id; }
    }
    profilesMem = out;
    return out;
  }
  function saveProfiles() {
    if (!ls || !profilesMem) return;
    try { ls.setItem(PROFILES_KEY, JSON.stringify(profilesMem)); } catch (e) { warn("Не мога да запиша профилите: " + e.message); }
  }
  function profs() { if (!profilesMem) loadProfiles(); return profilesMem; }
  function currentProfile() { return profs().active; }
  // Ключ в localStorage за профила: за Профил 1 – самият base (както досега), за другите – base + ".pN".
  function profileKey(base, id) { id = id || currentProfile(); return id === "p1" ? base : base + "." + id; }
  function storageKey() { return profileKey(STORAGE_KEY); }
  function profiles() {
    var P = profs();
    return P.list.map(function (x) { return { id: x.id, name: x.name, created: x.created, active: x.id === P.active }; });
  }
  function addProfile(name) {
    st();
    var P = profs();
    if (P.list.length >= PROFILES_MAX) return null;
    var n = 1, ids = {};
    P.list.forEach(function (x) { ids[x.id] = 1; });
    while (ids["p" + n]) n++;
    var id = "p" + n;
    P.list.push({ id: id, name: cleanProfileName(name, "Профил " + n), created: now() });
    saveProfiles();
    return id;
  }
  function renameProfile(id, name) {
    var x = profs().list.filter(function (p) { return p.id === id; })[0];
    if (!x) return false;
    x.name = cleanProfileName(name, x.name);
    saveProfiles();
    return true;
  }
  function switchProfile(id) {
    st();
    var P = profs();
    if (!P.list.some(function (x) { return x.id === id; })) return false;
    if (P.active === id) return true;
    save();
    forgetSession();
    P.active = id; saveProfiles();
    state = null; load(); applyDecay();
    emit("profile", { id: id });
    emit("progress", { profile: id });
    return true;
  }
  // T07-1: напредъкът на профил от това устройство (JSON като „Изтегли напредъка“, без играта) – за таблото „За учители“.
  function exportProfile(id) {
    st();
    if (!profs().list.some(function (x) { return x.id === id; })) return null;
    if (id === currentProfile()) return JSON.stringify(state);
    var raw = null;
    if (ls) { try { raw = ls.getItem(profileKey(STORAGE_KEY, id)); } catch (e) { raw = null; } }
    var clean = null;
    if (raw) { try { clean = sanitizeState(JSON.parse(raw)); } catch (e) { clean = null; } }
    return JSON.stringify(clean || emptyState());
  }
  function profileDataKeys(id) {
    var k = profileKey(STORAGE_KEY, id);
    // Доклад 16, т. 1: и връзката с „Клас онлайн“ (иначе нов профил със същия номер я наследява).
    return [k, k + ".backup", profileKey("koren.game.v1", id), "koren.class.student." + id, "koren.class.gone." + id];
  }
  // Трие профила и данните му. Последният профил не се трие (за него е „Изтрий напредъка“).
  function deleteProfile(id) {
    st();
    var P = profs();
    if (P.list.length <= 1 || !P.list.some(function (x) { return x.id === id; })) return false;
    var wasActive = P.active === id;
    P.list = P.list.filter(function (x) { return x.id !== id; });
    if (ls) profileDataKeys(id).forEach(function (k) { try { ls.removeItem(k); } catch (e) { /* пропускаме */ } });
    if (wasActive) {
      forgetSession();
      P.active = P.list[0].id; saveProfiles();
      state = null; load(); applyDecay();
      emit("profile", { id: P.active, deleted: id });
      emit("progress", { profile: P.active });
    } else saveProfiles();
    return true;
  }

  // Г-18: последният запис, който този раздел е прочел или написал. По него pull() познава чужд запис.
  var lastRaw = null;
  function load() {
    detectStorage();
    state = emptyState();
    lastRaw = null;
    if (!ls) { loadProfiles(); return; }
    var raw = null;
    loadProfiles();
    try { raw = ls.getItem(storageKey()); } catch (e) { raw = null; }
    if (!raw) return;
    lastRaw = raw;
    var parsed = null;
    try { parsed = sanitizeState(JSON.parse(raw)); } catch (e) { parsed = null; }
    if (parsed) { state = parsed; return; }
    // Повреден запис: пазим копие, за да не се загуби, и започваме наново.
    warn("Записът на напредъка е повреден — започвам наново (копие в " + storageKey() + ".backup).");
    try { ls.setItem(storageKey() + ".backup", raw); } catch (e2) { /* няма място — пропускаме */ }
  }

  function save() {
    if (!ls) return;
    try { var raw = JSON.stringify(state); ls.setItem(storageKey(), raw); lastRaw = raw; }
    catch (e) { memoryOnly = true; warn("Не мога да запиша напредъка (" + e.message + ") — продължавам в паметта."); }
  }

  function st() { if (!state) load(); return state; }
  // Доклад 15, т. 6: „Корен“ отворен в два раздела. Когато другият раздел запише, взимаме новия запис,
  // за да не го презапишем със старото състояние.
  if (typeof window !== "undefined" && window.addEventListener) {
    window.addEventListener("storage", function (ev) {
      if (!ev || !ls || ev.storageArea !== ls || ev.key !== storageKey() || ev.newValue == null) return;
      if (adopt(ev.newValue)) emit("sync", {});
    });
    // Г-18: „замразен“ раздел (телефон, „Назад“ в браузъра) може да изпусне събитието – проверяваме при връщане.
    var back = function () { if (typeof document === "undefined" || document.visibilityState !== "hidden") { if (pull()) emit("sync", {}); } };
    window.addEventListener("pageshow", back);
    if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("visibilitychange", back);
  }
  function adopt(raw) {
    var parsed = null;
    try { parsed = sanitizeState(JSON.parse(raw)); } catch (e) { parsed = null; }
    if (!parsed) return false;
    state = parsed; lastRaw = raw;
    return true;
  }
  // Взима записа от localStorage, ако друг раздел го е сменил. Връща true при промяна.
  function pull() {
    if (!ls || memoryOnly || !state) return false;
    var raw = null;
    try { raw = ls.getItem(storageKey()); } catch (e) { return false; }
    return raw != null && raw !== lastRaw ? adopt(raw) : false;
  }

  function skillState(id, create) {
    var s = st().skills[id];
    if (!s && create) {
      s = st().skills[id] = { level: 0, points: 0, attempts: 0, correct: 0, lastPracticed: null, nextReview: null, streak: 0, history: [], nextRetest: null, retestStep: 0, inferred: false };
    }
    return s || null;
  }

  /* ------------------------------------------------------------------ */
  /* Събития                                                             */
  /* ------------------------------------------------------------------ */

  var listeners = {};
  function on(evt, cb) {
    (listeners[evt] = listeners[evt] || []).push(cb);
    return function off() {
      var arr = listeners[evt] || [];
      var i = arr.indexOf(cb);
      if (i >= 0) arr.splice(i, 1);
    };
  }
  function emit(evt, detail) {
    (listeners[evt] || []).slice().forEach(function (cb) {
      try { cb(detail); } catch (e) { warn("Грешка в слушател за „" + evt + "“: " + e.message); }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Индекси на съдържанието и проверка на графа                         */
  /* ------------------------------------------------------------------ */

  var idx = null; // { sig, subjects:{}, units:{}, skills:{}, order:{}, dependents:{} }

  function content() { return K.content || { subjects: [], units: [], skills: [], generators: {} }; }
  function signature() {
    var c = content();
    // Индексът зависи само от предметите, разделите и уменията. Без Object.keys(generators): той се вика
    // при всяко getSkill и при ~700 генератора забавяше страниците (v0.5, клончета).
    return c.subjects.length + "/" + c.units.length + "/" + c.skills.length;
  }

  function subjRank(id) { var i = SUBJECT_ORDER.indexOf(id); return i < 0 ? 100 : i; }

  function buildIndex() {
    var c = content();
    var ix = { sig: signature(), subjects: {}, units: {}, skills: {}, order: {}, dependents: {} };
    c.subjects.forEach(function (s) { if (s && s.id && !ix.subjects[s.id]) ix.subjects[s.id] = s; });
    c.units.forEach(function (u) { if (u && u.id && !ix.units[u.id]) ix.units[u.id] = u; });
    c.skills.forEach(function (s, i) {
      if (!s || !s.id || ix.skills[s.id]) return;
      ix.skills[s.id] = s;
      ix.order[s.id] = i;
      ix.dependents[s.id] = ix.dependents[s.id] || [];
    });
    c.skills.forEach(function (s) {
      if (!s || ix.skills[s.id] !== s) return;
      (s.prereqs || []).forEach(function (p) {
        if (ix.skills[p] && ix.dependents[p].indexOf(s.id) < 0) ix.dependents[p].push(s.id);
      });
    });
    idx = ix;
    return ix;
  }
  function ix() { if (!idx || idx.sig !== signature()) buildIndex(); return idx; }

  // Сортиране: предмет → клас → раздел (order) → ред на регистрация.
  function skillCmp(a, b) {
    var I = ix();
    var sa = I.skills[a], sb = I.skills[b];
    if (!sa || !sb) return 0;
    var d = subjRank(sa.subject) - subjRank(sb.subject); if (d) return d;
    if (sa.subject !== sb.subject) return sa.subject < sb.subject ? -1 : 1;
    d = (sa.grade || 0) - (sb.grade || 0); if (d) return d;
    d = orderKey(sa, I) - orderKey(sb, I); if (d) return d;
    return I.order[a] - I.order[b];
  }
  // Ред в годината: order на умението (по програмата); без order — след тях, по реда на раздела.
  function orderKey(s, I) {
    if (typeof s.order === "number" && isFinite(s.order)) return s.order;
    var u = I.units[s.unitId];
    return 1e6 + ((u && typeof u.order === "number") ? u.order : 0) * 1000;
  }

  var ALLOWED_TAGS = { p: 1, b: 1, u: 1, i: 1, em: 1, strong: 1, ul: 1, ol: 1, li: 1, br: 1, sub: 1, sup: 1, code: 1, table: 1, tr: 1, td: 1, th: 1, thead: 1, tbody: 1 };

  // Проверка на HTML фрагмент: само разрешени тагове, без атрибути on*, без javascript:.
  function checkHtml(html) {
    var errs = [];
    if (html == null) return errs;
    var s = String(html);
    var re = /<\s*\/?\s*([a-zA-Z0-9]+)([^>]*)>/g, m;
    while ((m = re.exec(s))) {
      var tag = m[1].toLowerCase();
      if (!ALLOWED_TAGS[tag]) errs.push("неразрешен таг <" + tag + ">");
      if (/\son\w+\s*=/i.test(m[2])) errs.push("атрибут on* в <" + tag + ">");
    }
    if (/javascript:/i.test(s)) errs.push("„javascript:“ в текста");
    return errs;
  }

  // Проверка на една задача. Връща масив от грешки (празен = валидна).
  function validateExercise(ex) {
    var e = [];
    if (!isObj(ex)) return ["задачата не е обект"];
    if (typeof ex.prompt !== "string" || !ex.prompt.trim()) e.push("липсва prompt");
    if (!Array.isArray(ex.hints) || ex.hints.length < 2) e.push("нужни са поне 2 подсказки");
    else if (ex.hints.some(function (h) { return typeof h !== "string" || !h.trim(); })) e.push("празна подсказка");
    if (typeof ex.explanation !== "string" || !ex.explanation.trim()) e.push("липсва explanation");
    if (ex.fig != null && (!isObj(ex.fig) || typeof ex.fig.alt !== "string" || !ex.fig.alt.trim() || !/^<svg [^]*<\/svg>$/.test(String(ex.fig.svg)))) e.push("fig: нужни са alt и svg");
    var nCh = Array.isArray(ex.choices) ? ex.choices.length : 0;
    switch (ex.type) {
      case "choice":
        if (nCh < 2) e.push("choice: нужни са поне 2 избора");
        if (typeof ex.answer !== "number" || ex.answer % 1 !== 0 || ex.answer < 0 || ex.answer >= nCh) e.push("choice: answer извън обхвата на choices");
        break;
      case "multi":
        if (nCh < 2) e.push("multi: нужни са поне 2 избора");
        if (!Array.isArray(ex.answer) || !ex.answer.length) e.push("multi: answer трябва да е непразен масив");
        else if (ex.answer.some(function (a) { return typeof a !== "number" || a % 1 !== 0 || a < 0 || a >= nCh; })) e.push("multi: answer извън обхвата на choices");
        else if (ex.answer.length !== Object.keys(ex.answer.reduce(function (o, a) { o[a] = 1; return o; }, {})).length) e.push("multi: повтарящи се индекси в answer");
        break;
      case "number":
        // answer: число или масив от числа (всички се приемат; първото се показва като верен отговор)
        var nums = Array.isArray(ex.answer) ? ex.answer : [ex.answer];
        if (!nums.length || nums.some(function (a) { return typeof a !== "number" || !isFinite(a); })) e.push("number: answer трябва да е число или непразен масив от числа");
        if (ex.tolerance != null && (typeof ex.tolerance !== "number" || ex.tolerance < 0)) e.push("number: tolerance трябва да е неотрицателно число");
        break;
      case "text":
        var arr = Array.isArray(ex.answer) ? ex.answer : [ex.answer];
        if (!arr.length || arr.some(function (a) { return typeof a !== "string" || !normalizeText(a); })) e.push("text: answer трябва да е непразен низ или масив от низове");
        if (ex.roots != null && (!Array.isArray(ex.roots) || !ex.roots.length || ex.roots.some(function (a) { return typeof a !== "number" || !isFinite(a); }))) e.push("text: roots трябва да е непразен масив от числа");
        if (ex.caseSensitive != null && typeof ex.caseSensitive !== "boolean") e.push("text: caseSensitive трябва да е true или false");
        break;
      default:
        e.push("непознат тип „" + ex.type + "“");
    }
    if (nCh && ex.choices.some(function (c) { return typeof c !== "string" && typeof c !== "number"; })) e.push("choices трябва да са текст");
    if (nCh && (ex.type === "choice" || ex.type === "multi")) {
      var seen = {};
      ex.choices.forEach(function (c) { var k = normalizeText(c); if (seen[k]) e.push("повтарящ се избор „" + c + "“"); seen[k] = 1; });
    }
    [ex.prompt, ex.explanation].concat(ex.hints || [], ex.choices || []).forEach(function (h) {
      checkHtml(h).forEach(function (x) { e.push(x); });
    });
    return e;
  }

  // Проверка на графа: дубликати, липсващи раздели/предпоставки, цикли.
  // Връща {errors:[], warnings:[]} — текст на български.
  function validateGraph() {
    var c = content(), I = ix();
    var errors = [], warnings = [];
    var seen = {};
    c.subjects.forEach(function (s) { if (seen["s:" + s.id]) errors.push("Повтарящ се предмет: " + s.id); seen["s:" + s.id] = 1; });
    c.units.forEach(function (u) {
      if (seen["u:" + u.id]) errors.push("Повтарящ се раздел: " + u.id);
      seen["u:" + u.id] = 1;
      if (!I.subjects[u.subject]) errors.push("Раздел " + u.id + ": непознат предмет „" + u.subject + "“");
    });
    c.skills.forEach(function (s) {
      if (!s || !s.id) { errors.push("Умение без id"); return; }
      if (seen["k:" + s.id]) errors.push("Повтарящо се умение: " + s.id);
      seen["k:" + s.id] = 1;
      if (!I.subjects[s.subject]) errors.push(s.id + ": непознат предмет „" + s.subject + "“");
      var u = I.units[s.unitId];
      if (!u) errors.push(s.id + ": несъществуващ раздел (unitId) „" + s.unitId + "“");
      else if (u.subject !== s.subject) warnings.push(s.id + ": разделът " + s.unitId + " е от друг предмет");
      (s.prereqs || []).forEach(function (p) {
        if (!I.skills[p]) errors.push(s.id + ": несъществуваща предпоставка „" + p + "“");
        if (p === s.id) errors.push(s.id + ": умението е предпоставка само на себе си");
      });
      if (s.generator && !(c.generators || {})[s.generator]) errors.push(s.id + ": несъществуващ генератор „" + s.generator + "“");
    });
    findCycles().forEach(function (cyc) { errors.push("Цикъл в предпоставките: " + cyc.join(" → ")); });
    return { errors: errors, warnings: warnings };
  }

  // Намира цикли (DFS с три цвята). Връща масив от пътища.
  function findCycles() {
    var I = ix(), color = {}, stack = [], cycles = [];
    function dfs(id) {
      color[id] = 1; stack.push(id);
      (I.skills[id].prereqs || []).forEach(function (p) {
        if (!I.skills[p]) return;
        if (color[p] === 1) cycles.push(stack.slice(stack.indexOf(p)).concat(p));
        else if (!color[p]) dfs(p);
      });
      stack.pop(); color[id] = 2;
    }
    Object.keys(I.skills).forEach(function (id) { if (!color[id]) dfs(id); });
    return cycles;
  }

  /* ------------------------------------------------------------------ */
  /* Достъп до съдържанието и граф                                       */
  /* ------------------------------------------------------------------ */

  function getSubjects() {
    var I = ix();
    return Object.keys(I.subjects).map(function (k) { return I.subjects[k]; })
      .sort(function (a, b) { return subjRank(a.id) - subjRank(b.id) || (a.id < b.id ? -1 : 1); });
  }
  function getSubject(id) { return ix().subjects[id] || null; }
  function getUnits(subjectId) {
    var I = ix();
    return Object.keys(I.units).map(function (k) { return I.units[k]; })
      .filter(function (u) { return !subjectId || u.subject === subjectId; })
      .sort(function (a, b) {
        return subjRank(a.subject) - subjRank(b.subject) || (a.grade || 0) - (b.grade || 0) || (a.order || 0) - (b.order || 0);
      });
  }
  function getUnit(id) { return ix().units[id] || null; }
  function getSkill(id) { return ix().skills[id] || null; }
  function getSkills(filter) {
    filter = filter || {};
    var I = ix(), plain = !filter.unitId && filter.grade == null, key = "s:" + (filter.subject || "");
    // Списъкът по предмет се подрежда веднъж за всеки индекс (страницата „Начало“ го иска стотици пъти).
    if (plain && I.lists && I.lists[key]) return I.lists[key].slice();
    var out = Object.keys(I.skills).filter(function (id) {
      var s = I.skills[id];
      if (filter.subject && s.subject !== filter.subject) return false;
      if (filter.unitId && s.unitId !== filter.unitId) return false;
      if (filter.grade != null && s.grade !== filter.grade) return false;
      return true;
    }).sort(skillCmp).map(function (id) { return I.skills[id]; });
    if (plain) { if (!I.lists) I.lists = {}; I.lists[key] = out.slice(); }
    return out;
  }

  // grades(subjectId?) → [1, 2, …] — класовете, в които предметът има умения (с planned).
  function grades(subjectId) {
    var I = ix(), seen = {};
    Object.keys(I.skills).forEach(function (id) {
      var s = I.skills[id];
      if ((!subjectId || s.subject === subjectId) && typeof s.grade === "number") seen[s.grade] = 1;
    });
    return Object.keys(seen).map(Number).sort(function (a, b) { return a - b; });
  }

  function prereqsOf(id) {
    var s = getSkill(id), I = ix();
    return s ? (s.prereqs || []).filter(function (p) { return !!I.skills[p]; }) : [];
  }
  function dependentsOf(id) { return (ix().dependents[id] || []).slice(); }
  function levelOf(id) { var s = skillState(id); return s ? s.level : 0; }
  // Planned умение (само в каталога): няма урок и задачи, не се упражнява.
  function isPlanned(id) { var s = getSkill(id); return !!(s && s.planned === true); }
  // Може ли да се упражнява: съществува, не е planned и има поне една задача или генератор.
  function isPracticable(id) {
    var s = getSkill(id);
    if (!s || s.planned === true) return false;
    if (s.stub === true) return s.practicable === true;   // от каталога: задачите още не са заредени
    return (Array.isArray(s.exercises) && s.exercises.length > 0) || !!s.generator;
  }
  // Отключено е, когато всички предпоставки са поне „Запознат“.
  // Planned предпоставка не пречи: тя още не може да се докаже.
  // Доказано умение (ниво ≥ „Запознат“) е винаги отключено — дори ако предпоставка е паднала или е сгрешена
  // в тест за ниво (доклад 8, т. 1): иначе картата показва „Владее“ и „Заключено“ едновременно.
  function isUnlocked(id) {
    if (levelOf(id) >= 2) return true;
    return prereqsOf(id).every(function (p) { return levelOf(p) >= 2 || !isPracticable(p); });
  }

  // gapFor(id) → първото липсващо умение под id, което вече може да се учи (най-дълбоката отключена
  // предпоставка под „Запознат“). Ако самото id е отключено и неусвоено – null. Ползва се, за да върнем
  // слабия ученик към пропуска (рояк тестери 2026-12, доклади 03 и 04).
  function gapFor(id) {
    if (!getSkill(id) || isUnlocked(id)) return null;
    var guard = {};
    function walk(sid, depth) {
      if (depth > 30 || guard[sid]) return null;
      guard[sid] = 1;
      var miss = prereqsOf(sid).filter(function (q) { return isPracticable(q) && levelOf(q) < 2; })
        .sort(function (a, b) { return ((getSkill(b) || {}).grade || 0) - ((getSkill(a) || {}).grade || 0) || skillCmp(a, b); });
      for (var i = 0; i < miss.length; i++) {
        if (isUnlocked(miss[i])) return miss[i];
        var d = walk(miss[i], depth + 1);
        if (d) return d;
      }
      return null;
    }
    return walk(id, 0);
  }

  /* ------------------------------------------------------------------ */
  /* Разполагане за визуализация                                         */
  /* ------------------------------------------------------------------ */

  // layout(subjectId|null)
  // Слой = най-дългата верига от предпоставки (в рамките на показаните възли).
  // При изглед на предмет се добавят и преките предпоставки от други предмети
  // като възли с external:true (за да се виждат мостовете между предметите).
  // Възел: {id, x, y, w, h, cx, cy, layer, subject, title, external}
  //   x, y — горен ляв ъгъл в пиксели; cx, cy — център.
  // Ребро: {from: предпоставка, to: умение, cross: от различни предмети}
  // layout(subjectId | null | {subject?, grade?}) — с grade показва само класа (+ външните преки предпоставки).
  function layout(filter) {
    var I = ix();
    var subjectId = filter && typeof filter === "object" ? filter.subject || null : filter;
    var gradeF = filter && typeof filter === "object" && filter.grade != null && filter.grade !== "" ? +filter.grade : null;
    var ids = Object.keys(I.skills).filter(function (id) {
      var s = I.skills[id];
      return (!subjectId || s.subject === subjectId) && (gradeF == null || s.grade === gradeF);
    });
    var inSet = {};
    ids.forEach(function (id) { inSet[id] = true; });
    if (subjectId || gradeF != null) {
      ids.slice().forEach(function (id) {
        prereqsOf(id).forEach(function (p) { if (!inSet[p]) { inSet[p] = "ext"; ids.push(p); } });
      });
    }
    ids.sort(skillCmp);

    // Слоеве (с памет; цикли се прекъсват)
    var layer = {}, visiting = {};
    function L(id) {
      if (layer[id] != null) return layer[id];
      if (visiting[id]) return 0;
      visiting[id] = true;
      var best = 0;
      if (inSet[id] === true) {   // външните възли не разширяваме нататък
        prereqsOf(id).forEach(function (p) { if (inSet[p]) best = Math.max(best, L(p) + 1); });
      }
      visiting[id] = false;
      return (layer[id] = best);
    }
    ids.forEach(L);

    var rows = [];
    ids.forEach(function (id) { (rows[layer[id]] = rows[layer[id]] || []).push(id); });
    for (var r = 0; r < rows.length; r++) rows[r] = rows[r] || [];

    // Подреждане в реда по барицентър (няколко прохода надолу и нагоре), за по-малко пресичания.
    var pos = {};
    function setPos(row) { row.forEach(function (id, i) { pos[id] = i - (row.length - 1) / 2; }); }
    rows.forEach(setPos);
    function bary(id, useDeps) {
      var nb = useDeps ? dependentsOf(id) : prereqsOf(id);
      nb = nb.filter(function (n) { return inSet[n] && pos[n] != null; });
      if (!nb.length) return null;
      return nb.reduce(function (a, n) { return a + pos[n]; }, 0) / nb.length;
    }
    function sortRow(row, useDeps) {
      var keyed = row.map(function (id, i) { var b = bary(id, useDeps); return { id: id, k: b == null ? pos[id] : b, i: i }; });
      keyed.sort(function (a, b) { return a.k - b.k || a.i - b.i; });
      return keyed.map(function (o) { return o.id; });
    }
    for (var pass = 0; pass < 4; pass++) {
      for (r = 1; r < rows.length; r++) { rows[r] = sortRow(rows[r], false); setPos(rows[r]); }
      for (r = rows.length - 2; r >= 0; r--) { rows[r] = sortRow(rows[r], true); setPos(rows[r]); }
    }

    // Пиксели: всеки ред е центриран спрямо най-широкия; без застъпване (фиксирана стъпка).
    var stepX = LAYOUT.nodeW + LAYOUT.gapX, stepY = LAYOUT.nodeH + LAYOUT.gapY;
    var maxRow = rows.reduce(function (m, row) { return Math.max(m, row.length); }, 0);
    var width = maxRow ? LAYOUT.pad * 2 + maxRow * stepX - LAYOUT.gapX : 0;
    var height = rows.length ? LAYOUT.pad * 2 + rows.length * stepY - LAYOUT.gapY : 0;
    var nodes = [];
    rows.forEach(function (row, ri) {
      var rowW = row.length * stepX - LAYOUT.gapX;
      var x0 = LAYOUT.pad + (width - 2 * LAYOUT.pad - rowW) / 2;
      row.forEach(function (id, i) {
        var s = I.skills[id];
        var x = Math.round(x0 + i * stepX), y = LAYOUT.pad + ri * stepY;
        nodes.push({
          id: id, x: x, y: y, w: LAYOUT.nodeW, h: LAYOUT.nodeH,
          cx: x + LAYOUT.nodeW / 2, cy: y + LAYOUT.nodeH / 2,
          layer: ri, subject: s.subject, title: s.title, external: inSet[id] === "ext",
          grade: s.grade, planned: s.planned === true
        });
      });
    });
    var edges = [];
    ids.forEach(function (id) {
      if (inSet[id] !== true) return;
      prereqsOf(id).forEach(function (p) {
        if (inSet[p]) edges.push({ from: p, to: id, cross: I.skills[p].subject !== I.skills[id].subject });
      });
    });
    return { nodes: nodes, edges: edges, width: width, height: height };
  }

  /* ------------------------------------------------------------------ */
  /* Напредък, нива, интервално повторение                               */
  /* ------------------------------------------------------------------ */

  function intervalDays(streak) { return INTERVALS[Math.max(0, Math.min(INTERVALS.length - 1, streak - 1))]; }
  function retestDays(step) { return RETEST_INTERVALS[Math.max(0, Math.min(RETEST_INTERVALS.length - 1, step || 0))]; }

  /* Два вида повторение (обединени):
   *  • Преговор (ниво „Запознат“): nextReview след [1, 3, 7, 16, 35] дни според поредицата успехи (streak).
   *  • Препитване (ниво ≥ „Владее“, доказано умение): nextRetest след [3, 7, 16, 35, 90] дни според
   *    retestStep. За тези умения nextReview === nextRetest, затова dueForReview()/startReview()
   *    ги показват също. Грешка в смесена сесия сваля едно ниво и почва интервала отначало. */

  // Успех (покачване до „Запознат“ или успешен преговор): удължава интервала.
  function scheduleSuccess(s) {
    s.streak = (s.streak || 0) + 1;
    s.nextReview = dayStart(now() + intervalDays(s.streak) * DAY);
  }
  // Начало на календарния ден (местно време): „след 1 ден“ = от утре сутринта.
  function dayStart(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  // Неуспех: поредицата се нулира. Не насрочваме нов преговор след провал:
  // старият срок остава (ако вече е дошъл, умението остава за преговор),
  // а под „Запознат“ срок няма.
  function scheduleFailure(s) {
    s.streak = 0;
    if (s.level < 2) s.nextReview = null;
  }
  // Препитване: стъпка step → срок след RETEST_INTERVALS[step] дни (от 00:00 на деня).
  function setRetest(s, step) {
    s.retestStep = Math.max(0, Math.min(RETEST_INTERVALS.length - 1, step));
    s.nextRetest = dayStart(now() + retestDays(s.retestStep) * DAY);
    s.nextReview = s.nextRetest;
  }
  function clearRetest(s) { s.nextRetest = null; s.retestStep = 0; }
  function retestDue(s) { return !!(s && s.level >= 3 && s.nextRetest != null && s.nextRetest <= now()); }
  // Записва загубено ниво (за честния отчет на ментора).
  function logDrop(id, from, to, kind) {
    if (to >= from) return;
    var d = st().drops = st().drops || [];
    d.push({ skillId: id, t: now(), from: from, to: to, kind: kind || "" });
    if (d.length > DROPS_MAX) st().drops = d.slice(-DROPS_MAX);
  }

  // v0.6.13: записва ново ниво („Запознат“ и нагоре). Ползва се само за седмичното резюме.
  function logUp(id, from, to, kind) {
    if (!(to > from) || to < 2) return;
    var d = st().ups = st().ups || [];
    d.push({ skillId: id, t: now(), from: from, to: to, kind: kind || "" });
    if (d.length > UPS_MAX) st().ups = d.slice(-UPS_MAX);
  }

  // Просрочено препитване с повече от 2 интервала сваля „Усвоено“ → „Владее“ (и става за препитване).
  function applyDecay() {
    var t = now(), changed = false;
    Object.keys(st().skills).forEach(function (id) {
      var s = st().skills[id];
      var due = s.nextRetest != null ? s.nextRetest : s.nextReview;
      var days = s.nextRetest != null ? retestDays(s.retestStep) : intervalDays(s.streak);
      if (s.level === 4 && due && t - due > 2 * days * DAY) {
        s.level = 3;
        s.streak = Math.max(0, s.streak - 1);
        s.retestStep = Math.max(0, (s.retestStep || 0) - 1);
        s.nextRetest = t; s.nextReview = t;
        logDrop(id, 4, 3, "decay");
        changed = true;
      }
    });
    if (changed) { save(); emit("progress", { decay: true }); }
  }

  function getSkillState(id) {
    var s = skillState(id);
    if (!s) return { level: 0, points: 0, attempts: 0, correct: 0, lastPracticed: null, nextReview: null, streak: 0, history: [], nextRetest: null, retestStep: 0, inferred: false, pKnown: BKT.pInit };
    var out = clone(s);
    out.pKnown = pKnownFrom(s.history);
    return out;
  }

  // dueForReview() → [skillId] — всичко с дошъл срок (преговор и препитване), най-старите първи.
  function dueForReview() {
    applyDecay();
    var t = now(), I = ix();
    return Object.keys(st().skills).filter(function (id) {
      var s = st().skills[id];
      return I.skills[id] && isPracticable(id) && s.level >= 2 && s.nextReview != null && s.nextReview <= t;
    }).sort(function (a, b) { return st().skills[a].nextReview - st().skills[b].nextReview || skillCmp(a, b); });
  }
  // dueForRetest() → [skillId] — доказани умения (ниво ≥ 3) с дошъл срок за препитване.
  function dueForRetest() {
    applyDecay();
    var t = now(), I = ix();
    return Object.keys(st().skills).filter(function (id) {
      var s = st().skills[id];
      return I.skills[id] && isPracticable(id) && s.level >= 3 && s.nextRetest != null && s.nextRetest <= t;
    }).sort(function (a, b) { return st().skills[a].nextRetest - st().skills[b].nextRetest || skillCmp(a, b); });
  }
  // upcomingRetests(limit=5) → [{skillId, nextRetest}] — следващите препитвания (и дошлите), по срок.
  function upcomingRetests(limit) {
    limit = limit == null ? 5 : limit;
    var I = ix();
    return Object.keys(st().skills).filter(function (id) {
      var s = st().skills[id];
      return I.skills[id] && isPracticable(id) && s.level >= 3 && s.nextRetest != null;
    }).sort(function (a, b) { return st().skills[a].nextRetest - st().skills[b].nextRetest || skillCmp(a, b); })
      .slice(0, limit).map(function (id) { return { skillId: id, nextRetest: st().skills[id].nextRetest }; });
  }
  // levelDrops(days=30) → [{skillId, t, from, to, kind}] — загубени нива, най-новите първи.
  function levelDrops(days) {
    days = days == null ? 30 : days;
    var from = now() - days * DAY;
    return (st().drops || []).filter(function (d) { return d.t >= from; }).slice().reverse().map(clone);
  }

  function addActivity(attempts, correct, ms) {
    var k = dateKey(now());
    var a = st().activity[k] = st().activity[k] || { attempts: 0, correct: 0, ms: 0 };
    a.attempts += attempts; a.correct += correct; a.ms += Math.max(0, Math.min(ms || 0, 3 * 60 * 1000)); // най-много 3 мин. на отговор: оставена отворена задача не е учене
  }

  /* ------------------------------------------------------------------ */
  /* Задачи и сесии                                                      */
  /* ------------------------------------------------------------------ */

  var badGenerators = {};
  // Ключ на задача. Изборите се подреждат, за да не зависи ключът от разбъркването им (mixChoices):
  // иначе повторена задача изглежда нова (точки ✦, „вече решавана“ в теста за напредъка, тест за ниво).
  // Задачите с картинка често имат едно и също условие („Колко е часът?“) – различава ги описанието на картинката.
  function exKey(ex) { return ex.type + "|" + normalizeText(ex.prompt) + "|" + (ex.choices || []).map(String).sort().join("|") + (ex.fig ? "|" + normalizeText(ex.fig.alt) : ""); }

  // М-24: готова и генерирана задача могат да са една и съща с малко по-различен край („Какво е това?“).
  // Близнаци: еднакъв верен отговор и едното условие е начало на другото.
  function answerText(ex) {
    var a = ex.type === "choice" ? ex.choices[ex.answer] : ex.type === "multi" ? ex.answer.map(function (i) { return ex.choices[i]; }).sort().join("|") : Array.isArray(ex.answer) ? ex.answer[0] : ex.answer;
    return normalizeText(a);
  }
  function bareText(p) { return normalizeText(p).replace(/[^а-яa-z0-9<>=+−\-·:?…]+/gi, " ").trim(); }
  function twins(a, b) {
    if (a.fig || b.fig) return !!(a.fig && b.fig) && a.fig.svg === b.fig.svg && normalizeText(a.prompt) === normalizeText(b.prompt);   // една и съща картинка с един и същ въпрос
    var x = bareText(a.prompt), y = bareText(b.prompt);
    if (Math.min(x.length, y.length) < 10 || (x.indexOf(y) !== 0 && y.indexOf(x) !== 0)) return false;
    return answerText(a) === answerText(b);
  }

  // А-19: „в“ и „с“ пред сглобена дума – „във вода“, „със Сърбия“ (само ако думата е от поне две букви: „в т. А“ остава).
  // Предлог веднага след кавичка („С сестра ми…“) е пример за грешка и не се пипа; изборите също.
  var PREP_V = /(^|[\s(])([вВ]) (?=(?:<[a-z][^>]*>|[„(])*[вВфФ][а-я])/g, PREP_S = /(^|[\s(])([сС]) (?=(?:<[a-z][^>]*>|[„(])*[сСзЗ][а-я])/g;
  function prep(t) { return typeof t === "string" ? t.replace(PREP_V, "$1$2ъв ").replace(PREP_S, "$1$2ъс ") : t; }
  function fixPrep(ex) {
    if (!isObj(ex)) return ex;
    ex.prompt = prep(ex.prompt); ex.explanation = prep(ex.explanation);
    if (Array.isArray(ex.hints)) ex.hints = ex.hints.map(prep);
    return ex;
  }

  // Пуска генератора безопасно; връща валидна задача или null.
  function runGenerator(name, rng) {
    var fn = (content().generators || {})[name];
    if (typeof fn !== "function") return null;
    try {
      var ex = fixPrep(fn(rng));
      var errs = validateExercise(ex);
      if (errs.length) {
        if (!badGenerators[name]) { badGenerators[name] = 1; warn("Генераторът „" + name + "“ върна невалидна задача: " + errs.join("; ")); }
        return null;
      }
      return ex;
    } catch (e) {
      if (!badGenerators[name]) { badGenerators[name] = 1; warn("Генераторът „" + name + "“ хвърли грешка: " + e.message); }
      return null;
    }
  }

  // Избира n различни задачи за умение. Ако има генератор — смесва
  // статични и генерирани (около половината генерирани). Никога не повтаря
  // задача в една сесия; ако уникалните не стигат, връща по-малко.
  // avoid: {shortHash(skillId|exKey): 1} – задачи, които първо се избягват (напр. от тест за ниво до 24 ч.);
  // ако другите не стигат, се ползват и те и се отбелязват с item.repeat = true.
  function pickExercises(skillId, n, rng, usedKeys, avoid) {
    var s = getSkill(skillId);
    if (!s || n <= 0 || !isPracticable(skillId)) return [];
    usedKeys = usedKeys || {};
    var statics = shuffle((s.exercises || []).filter(function (ex) { return !validateExercise(ex).length; }).map(function (ex) { return { ex: ex, src: "static" }; }), rng);
    var gens = [];
    if (s.generator) {
      var tries = 0, gKeys = {};
      while (gens.length < n && tries < n * 4) {
        tries++;
        var g = runGenerator(s.generator, rng);
        if (!g) continue;
        var k = exKey(g);
        if (gKeys[k]) continue;
        gKeys[k] = 1;
        gens.push({ ex: g, src: "generated" });
      }
    }
    // Квоти: при генератор — половината генерирани (закръглено нагоре).
    var wantGen = gens.length ? Math.min(gens.length, Math.ceil(n / 2)) : 0;
    var chosen = [], local = {};
    function avoided(c) { return !!(avoid && avoid[shortHash(skillId + "|" + exKey(c.ex))]); }
    function take(list, max, allowAvoided, allowTwin) {
      for (var i = 0; i < list.length && max > 0; i++) {
        var k = exKey(list[i].ex);
        if (usedKeys[k] || local[k]) continue;
        if (!allowAvoided && avoided(list[i])) continue;
        if (!allowTwin && chosen.some(function (c) { return twins(c.ex, list[i].ex); })) continue;
        local[k] = 1; chosen.push(list[i]); max--;
      }
    }
    take(gens, wantGen);
    take(statics, n - chosen.length);
    take(gens, n - chosen.length);                 // ако статичните не стигат
    if (chosen.length < n) { take(statics, n - chosen.length, false, true); take(gens, n - chosen.length, false, true); } // по-добре близнак, отколкото по-късо упражнение
    if (avoid && chosen.length < n) { take(statics, n - chosen.length, true, true); take(gens, n - chosen.length, true, true); }
    // Ако уникалните задачи не стигат, сесията е по-къса — не повтаряме задача.
    chosen.forEach(function (c) { usedKeys[exKey(c.ex)] = 1; });
    return shuffle(chosen, rng).map(function (c) {
      var rep = avoid ? avoided(c) : false;
      var ex = mixChoices(clone(c.ex), rng);
      ex._source = c.src;
      var it = { skillId: skillId, exercise: ex };
      if (rep) it.repeat = true;
      return it;
    });
  }

  // Тестер 07, т. 5: верният отговор беше „А“ в почти половината задачи. Разбъркваме изборите при всяко
  // показване. Не пипаме: числа (остават по ред), „да/не“, избори, които сочат други избори („всички изброени“),
  // и задачи, чиито подсказки или обяснение назовават буква („отговор Б“). ex.keepOrder спира разбъркването.
  var REFERS = /всички|нито (един|едно|една)|и двете|изброените|горните|никой от|друг отговор|^[АБВГ](\s*(и|,)\s*[АБВГ])+$/i;
  var NAMES_LETTER = /(^|[\s(„])[АБВГД]\)|отговор [АБВГД]\b|„[АБВГД]“|избор [АБВГД]\b/;
  var YESNO = /^(да|не|вярно|невярно|грешно|true|false)$/i;
  // T02-4: обяснение, което сочи изборите по ред („Първата е впечатление, а втората – факт“).
  var NAMES_ORDER = /(^|[\s.,;(])(първ|втор|трет|четвърт)(ата|ият|ия|ото|ите)\s*(е|са|[–—-])(\s|$)/i;
  function mixChoices(ex, rng) {
    if (!ex || (ex.type !== "choice" && ex.type !== "multi") || ex.keepOrder || !Array.isArray(ex.choices) || ex.choices.length < 2) return ex;
    var ch = ex.choices.map(String);
    if (ch.every(function (c) { return /^[\s\d.,−\-–+%€°:\/]+[a-zа-я.²³°%]*$/i.test(c); })) return ex;
    if (ch.every(function (c) { return YESNO.test(c.trim()); })) return ex;
    if (ch.some(function (c) { return REFERS.test(c.trim()); })) return ex;
    if ([ex.explanation].concat(ex.hints || []).some(function (h) { return typeof h === "string" && (NAMES_LETTER.test(h) || NAMES_ORDER.test(h)); })) return ex;
    var idx = ex.choices.map(function (c, i) { return i; });
    shuffle(idx, rng);
    ex.choices = idx.map(function (k) { return ex.choices[k]; });
    if (ex.type === "choice") ex.answer = idx.indexOf(ex.answer);
    else ex.answer = ex.answer.map(function (a) { return idx.indexOf(a); }).sort(function (a, b) { return a - b; });
    return ex;
  }

  function newSession(kind, extra, items, seed) {
    var ses = {
      id: kind + "-" + now() + "-" + seed,
      kind: kind, seed: seed, items: items, index: 0, answers: [],
      startedAt: now(), finished: false, result: null
    };
    Object.keys(extra || {}).forEach(function (k) { ses[k] = extra[k]; });
    return ses;
  }

  // T04-9: „започнато“ е умение с упражнение, верен отговор или ниво над „Опитано“ – не само задача от теста.
  // Г-21: nextAfter(id) → следващото умение за учене след id, или null.
  // Само от същия предмет и под „Владее“. Първо същият клас, после по-горните, накрая по-долните (най-близкият клас).
  // В класа: отключените преди заключените, при заключените – с най-малко липсващи предпоставки; своят раздел е пръв.
  // М-34: липсваща предпоставка от същия клас тежи повече от всички липсващи от по-долните (в 2. клас те липсват на почти всяко умение).
  function nextAfter(id) {
    var sk = getSkill(id); if (!sk) return null;
    var all = getSkills({ subject: sk.subject }), at = -1, g0 = sk.grade || 0;
    all.forEach(function (x, i) { if (x.id === id) at = i; });
    var list = all.map(function (x, i) {
      if (x.id === id || !isPracticable(x.id) || levelOf(x.id) >= 3) return null;
      var d = (x.grade || 0) - g0, miss = isUnlocked(x.id) ? 0 : prereqsOf(x.id).filter(function (p) { return isPracticable(p) && levelOf(p) < 2; })
        .reduce(function (n, p) { return n + (((getSkill(p) || {}).grade || 0) < (x.grade || 0) ? 1 : 100); }, 0);
      return { id: x.id, g: d >= 0 ? d : 100 - d, miss: miss, unit: x.unitId === sk.unitId ? 0 : 1, pos: i > at ? i : i + all.length };
    }).filter(Boolean).sort(function (a, b) { return a.g - b.g || a.miss - b.miss || a.unit - b.unit || a.pos - b.pos; });
    return list.length ? list[0].id : null;
  }
  function begun(id) {
    var s = skillState(id);
    return levelOf(id) >= 2 || !!s.practicedAt || (+s.correct || 0) > 0;
  }
  function contLabel(id) { return begun(id) ? "Продължи започнатото" : "Видя го в теста — започни с урока"; }
  function startPractice(skillId, n, opts) {
    n = n == null ? 7 : n;
    var seed = (opts && opts.seed) || freshSeed(), rng = makeRng(seed);
    if (!getSkill(skillId)) warn("startPractice: непознато умение " + skillId);
    var ses = newSession("practice", { skillId: skillId }, pickExercises(skillId, n, rng), seed);
    if (isRepeatOfFixedSet(skillId, n)) { ses.noPoints = true; ses.repeatNote = REPEAT_NOTE; }
    return ses;
  }
  // Доклад 8, т. 4: умение само със статични задачи (без генератор), които се побират в едно упражнение —
  // повторното упражнение до 24 ч дава същите задачи. Тогава без точки (нивата и препитването не се пипат).
  var REPEAT_HOURS = 24;
  var REPEAT_NOTE = "Това са всички задачи засега и вече си ги решавал. Опитай друго умение или се върни по-късно.";
  function isFixedSet(skillId) {
    var sk = getSkill(skillId);
    return !!sk && !(sk.generator && content().generators && typeof content().generators[sk.generator] === "function");
  }
  function isRepeatOfFixedSet(skillId, n) {
    var sk = getSkill(skillId), s = skillState(skillId);
    if (!sk || !s || typeof s.practicedAt !== "number") return false;
    if (sk.generator && content().generators && typeof content().generators[sk.generator] === "function") return false;
    var valid = (sk.exercises || []).filter(function (ex) { return !validateExercise(ex).length; }).length;
    if (valid > n) return false;
    return now() - s.practicedAt < REPEAT_HOURS * 3600 * 1000;
  }

  function mixedItems(skillIds, perSkill, rng) {
    var used = {}, items = [];
    skillIds.forEach(function (id) { items = items.concat(pickExercises(id, perSkill, rng, used)); });
    return shuffle(items, rng);
  }

  // Тест на раздел: по 2 задачи от всяко умение в раздела.
  function startQuiz(unitId, opts) {
    var seed = (opts && opts.seed) || freshSeed(), rng = makeRng(seed);
    var ids = getSkills({ unitId: unitId }).map(function (s) { return s.id; });
    return newSession("quiz", { unitId: unitId }, mixedItems(ids, 2, rng), seed);
  }

  // Предизвикателство за курса: по 1 задача от умение, до 30 умения.
  // При повече от 30 — предимство за започнатите, после случайни.
  function startCourseChallenge(subjectId, opts) {
    var seed = (opts && opts.seed) || freshSeed(), rng = makeRng(seed);
    var ids = shuffle(getSkills({ subject: subjectId }).filter(function (s) { return isPracticable(s.id); }).map(function (s) { return s.id; }), rng);
    ids.sort(function (a, b) { return (levelOf(b) > 0) - (levelOf(a) > 0); });
    return newSession("challenge", { subjectId: subjectId }, mixedItems(ids.slice(0, 30), 1, rng), seed);
  }

  // Преговор: до 10 умения с дошло време. Ако няма такива — „преговор напред“
  // с до 5 умения ниво ≥ 2 с най-близък срок (ahead:true). Иначе — празна сесия.
  function startReview(opts) {
    var seed = (opts && opts.seed) || freshSeed(), rng = makeRng(seed);
    var ids = dueForReview().slice(0, 10), ahead = false;
    if (!ids.length) {
      ahead = true;
      ids = Object.keys(st().skills).filter(function (id) { return isPracticable(id) && st().skills[id].level >= 2; })
        .sort(function (a, b) { return (st().skills[a].nextReview || 0) - (st().skills[b].nextReview || 0); }).slice(0, 5);
    }
    var per = ids.length && ids.length < 4 ? 2 : 1;
    return newSession("review", { ahead: ahead, skillIds: ids }, mixedItems(ids, per, rng), seed);
  }

  // Препитване: по 1 задача от до n доказани умения с дошъл срок (най-старите първи).
  // Няма такива → празна сесия (items: []).
  function startRetest(n, opts) {
    n = n == null ? 10 : Math.max(1, Math.floor(n));
    var seed = (opts && opts.seed) || freshSeed(), rng = makeRng(seed);
    var ids = dueForRetest().slice(0, n);
    return newSession("retest", { skillIds: ids }, mixedItems(ids, 1, rng), seed);
  }

  // Тест за ниво: по 2 задачи от всяко умение с упражнения в обхвата (предмет, клас или раздел),
  // най-много PLACEMENT.maxItems задачи. При повече умения — равномерно по реда на програмата,
  // като първо се взимат недоказаните (ниво < 3). Задачите вървят по реда на програмата (от лесно към трудно).
  function placementScope(o) {
    if (o.branch) {
      var bl = branchSkills(o.branch).filter(isPracticable);
      // С клас (напр. от „Учи“ при „Твоят клас“): само умения до този клас; ако няма такива – всички.
      var bg = o.grade != null && o.grade !== "" ? +o.grade : 0;
      if (bg) {
        var upTo = bl.filter(function (id) { var g = +((getSkill(id) || {}).grade) || 0; return g > 0 && g <= bg; });
        if (upTo.length) return upTo;
      }
      return bl;
    }
    var f = {};
    if (o.unitId) f.unitId = o.unitId;
    else { f.subject = o.subject; if (o.grade != null && o.grade !== "") f.grade = +o.grade; }
    if (!f.unitId && !f.subject) return [];
    return getSkills(f).filter(function (s) { return isPracticable(s.id); }).map(function (s) { return s.id; });
  }
  function spread(arr, k) {
    if (arr.length <= k) return arr.slice();
    var out = [];
    for (var i = 0; i < k; i++) out.push(arr[Math.floor((i + 0.5) * arr.length / k)]);
    return out;
  }
  function startPlacement(o, opts) {
    o = o || {}; opts = opts || {};
    var seed = opts.seed || freshSeed(), rng = makeRng(seed);
    var per = PLACEMENT.perSkill;
    var maxItems = opts.maxItems > 0 ? Math.floor(opts.maxItems) : PLACEMENT.maxItems;
    var unit = o.unitId ? getUnit(o.unitId) : null;
    var all = placementScope(o);
    var cand = all.filter(function (id) { return levelOf(id) < 3; });
    if (!cand.length) cand = all;
    var nPick = Math.max(1, Math.floor(maxItems / per));
    // Р1-В1: повторен тест до 24 ч. → първо други задачи (помним кратки ключове на показаните задачи).
    var PS = placementSeenState(), recent = PS.at && now() - PS.at < PLACEMENT.repeatHours * 3600 * 1000;
    // T02-1: повторен тест до 24 ч. → първо умения, които предишният тест не стигна.
    var seenSk = {};
    if (recent && Array.isArray(PS.skills)) PS.skills.forEach(function (id) { seenSk[id] = 1; });
    var fresh = cand.filter(function (id) { return !seenSk[id]; });
    var chosen = spread(fresh, Math.min(nPick, fresh.length));
    if (chosen.length < nPick) chosen = chosen.concat(spread(cand.filter(function (id) { return seenSk[id]; }), nPick - chosen.length));
    var avoid = {};
    if (recent) PS.keys.forEach(function (k) { avoid[k] = 1; });
    var used = {}, items = [];
    chosen.forEach(function (id) { items = items.concat(pickExercises(id, per, rng, used, avoid)); });
    if (items.length) {
      var keys = recent ? PS.keys.slice() : [];
      items.forEach(function (it) { var k = shortHash(it.skillId + "|" + exKey(it.exercise)); if (keys.indexOf(k) < 0) keys.push(k); });
      var sks = recent && Array.isArray(PS.skills) ? PS.skills.slice() : [];
      items.forEach(function (it) { if (sks.indexOf(it.skillId) < 0) sks.push(it.skillId); });
      st().placementSeen = { at: now(), keys: keys.slice(-PLACEMENT.seenMax), skills: sks.slice(-400) };
      save();
    }
    var tested = [];
    items.forEach(function (it) { if (tested.indexOf(it.skillId) < 0) tested.push(it.skillId); });
    var br = o.branch ? findBranch(o.branch) : null;
    var brSubj = null;
    if (br) { var subs = {}; br.ids.forEach(function (id) { var s = getSkill(id); if (s) subs[s.subject] = 1; }); if (Object.keys(subs).length === 1) brSubj = Object.keys(subs)[0]; }
    var ses = newSession("placement", {
      branchId: br ? br.b.id : null,
      subjectId: o.subject || (unit && unit.subject) || brSubj || null,
      grade: o.grade != null && o.grade !== "" ? +o.grade : null,
      unitId: o.unitId || null, skillIds: tested
    }, items, seed);
    // Вече доказаните умения („Владее“ и нагоре) не носят точки при повторен тест.
    if (ses) {
      ses.provenAtStart = {};
      tested.forEach(function (id) { if (levelOf(id) >= 3) ses.provenAtStart[id] = 1; });
      // T02-1: колко умения от обхвата (още недоказани) този тест не стигна.
      ses.untested = cand.filter(function (id) { return tested.indexOf(id) < 0 && !seenSk[id]; }).length;
    }
    return ses;
  }

  // Проверка на отговор (без запис). → {correct, expected}
  function fracOf(s) {
    var m = /^(-?\d+)\/(-?\d+)$/.exec(String(s).replace(/[−–]/g, "-"));
    if (!m || +m[2] === 0) return null;
    return [+m[1], +m[2]];
  }

  // Г-24: верният отговор се показва с толкова знаци, колкото иска задачата („с точност до десети“ → 3,1, а не 3,0822).
  // Само ако закръгленото число само е верен отговор (в допуска). Без изрично искане – както е в ключа.
  function shownNumber(ex, a) {
    var p = String(ex.prompt || ""), k = /до\s+хилядни/i.test(p) ? 3 : /до\s+стотни/i.test(p) ? 2 : /до\s+десети/i.test(p) ? 1 : /до\s+(цяло|цели|единици)/i.test(p) ? 0 : -1;
    if (k < 0) return a;
    var m = Math.pow(10, k), sg = a < 0 ? -1 : 1, v = Math.abs(a) * m, r = sg * Math.round(v + 1e-7) / m;
    // Точно на средата (0,6335) ключът може вече да е закръглен: 140/221 = 0,63348… → 0,633. Тогава важи числото от обяснението.
    if (Math.abs(v - Math.floor(v) - 0.5) < 1e-6) {
      var has = function (x) { return (" " + String(ex.explanation || "").replace(/<[^>]+>/g, "") + " ").search(new RegExp("[^\\d,]" + formatNumber(Math.abs(x)) + "(?![\\d]|,\\d)")) >= 0; };
      var lo = sg * Math.floor(v) / m;
      if (!has(r)) { if (has(lo)) r = lo; else return a; }
    }
    return Math.abs(r - a) <= (typeof ex.tolerance === "number" ? ex.tolerance : 0) + 1e-9 ? r : a;
  }
  /* М-36: 112 и 116 111 са истински номера за помощ. Ако детето напише единия, когато питаме за другия,
     не е грешка и не е опит – казваме за какво е всеки (sos: кой номер е написан). */
  function sosMixup(ex, ua) {
    if (ex.type !== "number" && ex.type !== "text") return "";
    var got = String(ua == null ? "" : ua).replace(/[^0-9]/g, "");
    if ((got !== "112" && got !== "116111") || !/номер|телефон|обажда|обади|звън/i.test(String(ex.prompt || ""))) return "";
    var want = [].concat(ex.answer).map(function (a) { return String(a).replace(/[^0-9]/g, ""); });
    return want.indexOf(got === "112" ? "116111" : "112") >= 0 ? got : "";
  }
  /* „116-111“ и „116 - 111“ са телефонът 116 111, а не сметка. Само когато се пита за номер и цифрите са точно от верния отговор. */
  function phoneAnswer(ex, ua) {
    var s = String(ua == null ? "" : ua).trim();
    if (!/^\d[\d\s‐‑–—−-]*\d[.!]?$/.test(s) || !/номер|телефон|обажда|обади|звън/i.test(String(ex.prompt || ""))) return ua;
    s = s.replace(/[^0-9]/g, "");
    var hit = [].concat(ex.answer).filter(function (a) { return /^\d[\d ]*$/.test(String(a)) && String(a).replace(/ /g, "") === s; });
    return hit.length ? hit[0] : ua;
  }
  function checkAnswer(ex, ua) {
    if (!isObj(ex)) return { correct: false, expected: "", wrongUnit: false, invalid: false };
    var correct = false, expected = "", wrongUnit = false, invalid = false, converted = false, noUnit = false, latin = false, thousands = false, needDecimal = false, needSlash = false, needCase = false, loose = false, sos = "";
    var ch = ex.choices || [];
    if (ex.type === "number" || ex.type === "text") ua = phoneAnswer(ex, ua);
    switch (ex.type) {
      case "choice": {
        expected = String(ch[ex.answer]);
        var n = typeof ua === "number" ? ua : (/^\s*\d+\s*$/.test(String(ua)) ? parseInt(ua, 10) : ch.map(normalizeText).indexOf(normalizeText(ua)));
        correct = n === ex.answer;
        break;
      }
      case "multi": {
        var exp = (ex.answer || []).slice().sort(function (a, b) { return a - b; });
        // не „ · “: в сметките се чете като умножение; „ • “ – ако изборите са цели изречения или имат „;“ в себе си
        expected = exp.map(function (i) { return ch[i]; });
        expected = expected.join(expected.some(function (c) { return /[.?!]\s*$|;/.test(String(c).replace(/&[a-z]+;|<[^>]*>/gi, "")); }) ? " • " : "; ");
        var got = (Array.isArray(ua) ? ua : (ua == null ? [] : [ua])).map(function (x) { return typeof x === "number" ? x : parseInt(x, 10); })
          .filter(function (x, i, a) { return !isNaN(x) && a.indexOf(x) === i; }).sort(function (a, b) { return a - b; });
        correct = got.length === exp.length && got.every(function (x, i) { return x === exp[i]; });
        break;
      }
      case "number": {
        var nAns = (Array.isArray(ex.answer) ? ex.answer : [ex.answer]).filter(function (a) { return typeof a === "number" && isFinite(a); });
        expected = (nAns.length ? formatNumber(shownNumber(ex, nAns[0])) : "") + (ex.unit ? (/^([′″]|°$)/.test(ex.unit) ? "" : " ") + ex.unit : "");
        // v0.7.0: „x = 10,8“ и „минус 6“ са същото число. Буквата трябва да е от условието.
        if (typeof ua === "string") {
          var eq = /^\s*([a-zа-я])\s*[₀-₉0-9]?\s*=\s*(.+)$/i.exec(ua), pl0 = String(ex.prompt || "").replace(/<[^>]*>/g, " ").toLowerCase(), lt = eq ? eq[1].toLowerCase() : "";
          if (eq && (pl0.indexOf(lt) >= 0 || { "х": "x", "у": "y", "а": "a", "с": "c", "в": "b" }[lt] && pl0.indexOf({ "х": "x", "у": "y", "а": "a", "с": "c", "в": "b" }[lt]) >= 0)) ua = eq[2];
          ua = ua.replace(/\s*([½¼¾⅓⅔⅕])/g, function (a, f) { return " " + { "½": "1/2", "¼": "1/4", "¾": "3/4", "⅓": "1/3", "⅔": "2/3", "⅕": "1/5" }[f]; }).trim();
          ua = ua.replace(/^\s*\(\s*([-+−–]?\s*[\d.,\/ ]+)\)\s*$/, "$1").replace(/^(\s*[-+−–]?[\d ]*[.,]?\d+)\.\s*$/, "$1");   // „(-3)“, „6,8.“
          ua = ua.replace(/^\s*минус\s+(?=[\d.,])/i, "-");
          // „5:00“ е точен час – само когато се пита колко е часът.
          if (/^((ч|часа?)\.?)?$/.test(ex.unit || "") && /часът|колко часа показва/.test(pl0)) ua = ua.replace(/^\s*0?(\d{1,2})[:.]00(?=\s*(ч|час|часа)?\.?\s*$)/, "$1");
        }
        var parts = splitUnit(ua);
        var v = parseNumber(parts.num);
        var tol = typeof ex.tolerance === "number" ? ex.tolerance : 1e-9;
        // Непразен текст, който не е число („abc“) → invalid: не е опит, а грешка във формата.
        if (isNaN(v)) { invalid = !isEmptyAnswer(ua); correct = false; break; }
        // v0.7.0: условието иска десетична дроб, а е написано „3/5“: не е опит, а бележка за записа.
        if (/\//.test(String(parts.num)) && /(като|с(ъс)?)\s+(<b>)?десетична(<\/b>)?\s+дроб/i.test(String(ex.prompt || ""))) {
          invalid = true; needDecimal = true; correct = false; break;
        }
        // М-05: „23.105“ или „2,000“ при голямо цяло число: точката не дели хилядите. Не е опит, а бележка.
        if (nAns.length && nAns.every(function (a) { return Math.round(a) === a && Math.abs(a) >= 1000; }) && /^\s*[-−–]?\d{1,3}([.,]\d{3})+\s*$/.test(String(parts.num))) {
          invalid = true; thousands = true; correct = false; break;
        }
        var near = function (x) { return nAns.some(function (a) { return Math.abs(x - a) <= Math.max(tol, Math.abs(a) * 1e-9) + 1e-12; }); };
        var numOk = nAns.some(function (a) { return Math.abs(v - a) <= tol + 1e-12; });
        // T08-7: условието не казва до коя цифра да се закръгли, а верният отговор е с много знаци (2,6667) →
        // приемаме вярно закръглен отговор с поне 2 знака след запетаята („2,67“, „2,667“).
        if (!numOk && !/закръгл|точност|до стотн|до десет|до хилядн|до цял|цели числа/i.test(String(ex.prompt || ""))) {
          var dm = /[.,](\d+)\s*$/.exec(String(parts.num == null ? "" : parts.num).trim()), dg = dm ? dm[1].length : 0;
          if (dg >= 2) numOk = nAns.some(function (a) {
            var messy = Math.abs(a * 100 - Math.round(a * 100)) > 1e-6;
            return messy && Math.abs(v - a) <= 0.5 * Math.pow(10, -dg) + 1e-9;
          });
        }
        // Задача без единица, а след числото има дума („3 монети“, „2007 г.“): ако думата е от условието —
        // приемаме числото; иначе не е опит (invalid + noUnit), а напомняне да се пише само числото.
        if (parts.unit !== null && !ex.unit) {
          if (wordFromPrompt(parts.unit, ex.prompt)) parts.unit = null;
          else { invalid = true; noUnit = true; correct = false; break; }
        }
        // „5√2“ при задача с единица: това е израз с корен, а не грешна единица → бележка, не опит.
        if (parts.unit !== null && /[√∛]/.test(parts.unit)) { invalid = true; correct = false; break; }
        if (parts.unit !== null && !unitMatches(parts.unit, ex.unit)) {
          // Кратна единица от същото семейство: „0,6 кДж“ = 600 Дж.
          var fg = unitFactor(casedUnit(parts.unit) || canonUnit(parts.unit)), fe = unitFactor(casedUnit(ex.unit) || canonUnit(ex.unit));
          if (fg && fe && fg[0] === fe[0] && !conversionAsked(ex, parts.num)) {
            numOk = near(v * fg[1] / fe[1]);
            converted = numOk;
            wrongUnit = !numOk;   // „35 м“ при 35 см: числото не отговаря на тази единица
          } else wrongUnit = true;
        }
        correct = numOk && !wrongUnit;
        break;
      }
      case "text": {
        var answers = Array.isArray(ex.answer) ? ex.answer : [ex.answer];
        expected = String(answers[0]);
        // Отговор само на кирилица: еднаквите на вид латински букви се приемат, а други латински букви не са опит (бележка).
        var cyr = !Array.isArray(ex.roots) && answers.every(function (a) { return /[а-я]/i.test(a) && !/[a-z]/i.test(a); });
        if (cyr) ua = lookCyr(ua);
        latin = cyr && /[a-z]/i.test(ua);
        var u = normalizeText(ua);
        correct = !!u && answers.some(function (a) { return normalizeText(a) === u; });
        // v0.7.0: „0.5“ е същото като „0,5“ и когато отговорът е дроб (записът се сравнява като текст).
        if (!correct && /^\s*[-−–]?\s*\d+\.\d+\s*$/.test(String(ua == null ? "" : ua))) {
          var dec = parseNumber(ua);
          correct = answers.some(function (a) { return /^\s*[-−–]?\s*\d+,\d+\s*$/.test(String(a)) && Math.abs(parseNumber(a) - dec) < 1e-12; });
        }
        // v0.7.0: „2 запетаи“, „1878 г.“, „300 000 km/s“, когато записаният отговор е число: думата не прави отговора грешен.
        if (!correct && !ex.caseSensitive) {
          var sp = function (s) { return normalizeText(s).replace(/(\d) (?=\d{3}(\D|$))/g, "$1"); };
          correct = answers.some(function (a) { return /\d{4}/.test(sp(a)) && sp(a) === sp(ua); });
          var nw = /^(\d+(?= ?[а-я°c])|[а-я]{3,}(?= )) ?([а-я]+|°?[cс]|°)( [а-я]+)?$/.exec(u), bare = nw && answers.some(function (a) { a = normalizeText(a); return a === nw[1] && (/^\d+$/.test(a) || answers.some(function (b) { return /^\s*\d+\s*$/.test(String(b)); })); });
          if (!correct && bare) {
            // „На колко власти…“: думата след числото трябва да е тази след „колко“, а не друга от въпроса.
            var qn = /колко\s+([а-я]{3,})/i.exec(String(ex.prompt || "").replace(/<[^>]*>/g, " ")), okw = qn ? nw[2].slice(0, Math.max(3, nw[2].length - 2)) === qn[1].toLowerCase().slice(0, Math.max(3, nw[2].length - 2)) : wordFromPrompt(nw[2], ex.prompt);
            if (/^(г|год|години?)$/.test(nw[2]) ? !qn || okw : /^(градус[аи]?|°?[cс]|°)$/.test(nw[2]) ? /температур|градус|ъгъл|°/i.test(String(ex.prompt || "")) : okw) correct = true;
            else { invalid = true; noUnit = true; break; }
          }
          // Подреждане: „1/4 < 1/3 < 1/2“ и „;“ вместо запетая.
          if (!correct && /подреди/i.test(String(ex.prompt || "")) && /[<>;]/.test(u)) {
            var up = /възход|най-малк\S*\s+към/i.test(ex.prompt), down = /низход|най-голям\S*\s+към/i.test(ex.prompt);
            if (!/[<>]/.test(u) || up && !/>/.test(u) || down && !/</.test(u))
              correct = answers.some(function (a) { return normalizeText(a) === normalizeText(u.replace(/\s*[<>;]\s*/g, ",")); });
          }
        }
        // Главна буква: „рила“ не е „Рила“, когато задачата е за главната буква (доклад 06, т. 6).
        if (correct && ex.caseSensitive) {
          var raw = String(ua == null ? "" : ua).trim().replace(/[.!?;:,]+$/, "").replace(/\s+/g, " ");
          correct = answers.some(function (a) { return String(a).trim().replace(/\s+/g, " ") === raw; });
        }
        if (!correct && u && !ex.caseSensitive) correct = answers.some(function (a) { return extraWordsOk(u, normalizeText(a), ex.prompt); }) || askedPrepOk(u, answers.map(normalizeText), ex.prompt);
        // Корени на уравнение: всички числа от отговора, в какъвто и да е ред и запис
        // („0 и 25“, „x1=0; x2=25“, „0 или 25“). „0,25“ е едно число и не е верен отговор (доклади 01, 09).
        if (!correct && Array.isArray(ex.roots)) {
          var txt = String(ua == null ? "" : ua).replace(/[a-zа-я]\s*[₀-₉0-9]*\s*[=]/gi, " ").replace(/[−–]/g, "-");
          var got = (txt.match(/-?\d+(?:[.,]\d+)?/g) || []).map(function (x) { return parseFloat(x.replace(",", ".")); });
          var want = ex.roots.slice().sort(function (a, b) { return a - b; });
          got.sort(function (a, b) { return a - b; });
          correct = got.length === want.length && got.every(function (x, i) { return Math.abs(x - want[i]) < 1e-9; });
        }
        // T08-2: формула (H2SO4, NaCl, Fe2O3): приемаме кирилица вместо латиница с еднакъв вид (Н/H, С/C, О/O…),
        // индекси ₂ и степени ² като цифри и интервали вътре. Главните и малките букви остават важни (Co ≠ CO).
        if (!correct && u) {
          var fk = formulaKey(ua);
          correct = answers.some(function (a) { return isFormula(a) && formulaKey(a) === fk; });
        }
        // Формула само с малки букви („mgcl2“): не е опит, а бележка за главните букви.
        if (correct && /формула/i.test(String(ex.prompt || "")) && answers.every(function (a) { return isFormula(formulaKey(a)); }) && !answers.some(function (a) { return formulaKey(a) === formulaKey(ua); })
          && answers.some(function (a) { return formulaKey(a).toLowerCase() === formulaKey(ua).toLowerCase(); })) { correct = false; invalid = true; needCase = true; break; }
        // Равна дроб („2/12“ = „1/6“), освен ако условието иска съкращаване.
        if (!correct && !/съкрат|несъкратим/i.test(String(ex.prompt || ""))) {
          // Смесено число („1 2/3“ = „5/3“) – освен когато задачата е точно за този запис.
          var fu = fracOf(u) || (/смесен|неправилн/i.test(String(ex.prompt || "")) ? null : mixedParts(u));
          if (fu) correct = answers.some(function (a) { var fa = fracOf(normalizeText(a)); return fa && fa[0] * fu[1] === fu[0] * fa[1]; });
        }
        if (!correct && u && !latin && !ex.caseSensitive && !Array.isArray(ex.roots)) {
          // Показваме записания отговор, който е най-близо до написаното („в пекарната“ → „пекарна“, а не „хлебозавод“).
          var near = answers.filter(function (a) { return !(/^[А-Я][а-я]+$/.test(a) && /(^|[\s(„])(син|брат|геро|момче|мъж|фамили|учен|космонавт|писател|автор|поет|композитор|художник|президент|подпредседател)/i.test(String(ex.prompt || "")) && u === normalizeText(a) + "а") && looseOk(u, answers.map(normalizeText), ex.prompt, normalizeText(a)); })[0];
          if (near !== undefined) { loose = correct = true; expected = String(near); }
        }
        if (latin && !correct) invalid = true; else latin = false;
        // „4:6“ вместо „4/6“: не е опит, а бележка за записа.
        if (!correct && /^\s*\d+\s*:\s*\d+\s*$/.test(String(ua == null ? "" : ua)) && answers.some(function (a) { return /^\s*\d+\/\d+\s*$/.test(String(a)); })
          && !answers.some(function (a) { return String(a).indexOf(":") >= 0; })) { invalid = true; needSlash = true; }
        break;
      }
    }
    var out = { correct: correct, expected: expected, wrongUnit: wrongUnit, invalid: invalid };
    if (converted) out.converted = true;
    if (noUnit) out.noUnit = true;
    if (latin) out.latin = true;
    if (thousands) out.thousands = true;
    if (needDecimal) out.needDecimal = true;
    if (needSlash) out.needSlash = true;
    if (needCase) out.needCase = true;
    if (loose) out.loose = true;
    sos = !correct ? sosMixup(ex, ua) : "";
    if (sos) { out.sos = sos; out.invalid = true; }
    return out;
  }

  // Думата след числото взета ли е от условието? („Колко монети…“ → „3 монети“; „През коя година…“ → „2007 г.“)
  var WORD_SYN = { "г": "годин", "год": "годин", "лв": "лев", "ст": "стотин", "сек": "секунд", "с": "секунд", "мин": "минут", "ч": "час", "бр": "" };
  function wordFromPrompt(word, prompt) {
    var w = String(word || "").toLowerCase().replace(/[.,;:!?„“"']+$/g, "").replace(/^[„“"']+/, "").trim();
    if (!w || /\d/.test(w) || w.split(/\s+/).length > 2) return false;
    var p = String(prompt || "").replace(/<[^>]*>/g, " ").toLowerCase();
    if (w === "%") return /процент|%/.test(p);
    if (Object.prototype.hasOwnProperty.call(WORD_SYN, w)) return WORD_SYN[w] === "" ? true : p.indexOf(WORD_SYN[w]) >= 0;
    if (w.length < 3) return false;
    var stem = w.length > 5 ? w.slice(0, w.length - 2) : w.length > 3 ? w.slice(0, w.length - 1) : w;
    return p.indexOf(stem) >= 0;
  }

  // Записва ПЪРВИЯ опит за текущата задача и преминава към следващата.
  // За повторни опити по същата задача ползвайте checkAnswer() (не се записва).
  function submitAnswer(session, ua, opts) {
    opts = opts || {};
    if (!session || session.finished || session.index >= session.items.length) return null;
    var item = session.items[session.index];
    var res = checkAnswer(item.exercise, ua);
    // Нечислов текст в числова задача: не е опит. Задачата остава текуща, нищо не се записва,
    // а верният отговор не се издава.
    if (res.invalid) {
      return { correct: false, invalid: true, noUnit: !!res.noUnit, latin: !!res.latin, thousands: !!res.thousands, needDecimal: !!res.needDecimal, needSlash: !!res.needSlash, needCase: !!res.needCase, sos: res.sos || "", expected: "", wrongUnit: false, item: item, explanation: "", pointsDelta: 0, done: false, guessing: guessingSignal(session) };
    }
    var hinted = !!opts.usedHint;
    var timeMs = typeof opts.timeMs === "number" && isFinite(opts.timeMs) && opts.timeMs > 0 ? opts.timeMs : 0;
    var conf = validConfidence(opts.confidence);
    var rec = { skillId: item.skillId, correct: res.correct, usedHint: hinted, timeMs: timeMs, userAnswer: ua, empty: isEmptyAnswer(ua) };
    if (conf) rec.confidence = conf;
    var noPts = !!(session.noPoints || (session.provenAtStart && session.provenAtStart[item.skillId]));
    // v0.6, 16.1: истински изпит — записва се само отговорът и активността. Нивата на уменията не се пипат.
    if (session.kind === "exam") {
      rec.n = item.n;
      session.answers.push(rec);
      session.index++;
      var XS = st().examsSeen || (st().examsSeen = []);
      if (XS.indexOf(session.paperId) < 0) { XS.push(session.paperId); if (XS.length > 300) XS.shift(); }
      addActivity(1, res.correct ? 1 : 0, timeMs);
      // Г-01: недовършеният изпит се пази отделно – друго упражнение не го изтрива.
      var XO = examsOpen();
      session.savedAt = now();
      XO[session.paperId] = { at: session.savedAt, mode: session.mode === "real" ? "real" : "learn", ms: 0, repeat: !!session.repeat, a: examAnswers(session) };
      save();
      touchActive(session);
      var evx = { correct: res.correct, session: session.id, exam: session.paperId };
      if (item.skillId) evx.skillId = item.skillId;
      emit("progress", evx);
      var gx = res.correct ? gameEvent("task-correct", { skillId: item.skillId || session.paperId, key: exKey(item.exercise), usedHint: hinted, noPoints: !!session.repeat, examTask: true }) : null;
      return {
        correct: res.correct, expected: res.expected, wrongUnit: res.wrongUnit, invalid: false, item: item,
        explanation: item.exercise.explanation || "", pointsDelta: 0, done: session.index >= session.items.length,
        loose: !!res.loose, guessing: guessingSignal(session), game: gx
      };
    }
    // v0.6, 15.4: тест за напредъка — без точки за задача, решавана в предишен тест.
    if (session.kind === "checkup") {
      var hk = shortHash(item.skillId + "|" + exKey(item.exercise)), C = checkupState();
      if (C.seen.indexOf(hk) >= 0) noPts = true;
      else { C.seen.push(hk); if (C.seen.length > CHECKUP_SEEN_MAX) C.seen = C.seen.slice(-CHECKUP_SEEN_MAX); }
      rec.noPoints = noPts;
    }
    session.answers.push(rec);
    session.index++;

    var s = skillState(item.skillId, true);
    // Доклад 15, т. 3: задача, чийто верен отговор е бил показан, не доказва умението (само е запомнена).
    // Само за умения без генератор (там задачите се повтарят). Помним видения отговор 7 дни.
    if (session.kind !== "checkup" && isFixedSet(item.skillId)) {
      var seenKey = shortHash(exKey(item.exercise)), dayNo = Math.floor(now() / DAY), SA = Array.isArray(s.seenAns) ? s.seenAns : (s.seenAns = []);
      SA = s.seenAns = SA.filter(function (x) { return dayNo - (+String(x).split(":")[1] || 0) <= 7; });
      var wasSeen = SA.some(function (x) { return String(x).split(":")[0] === seenKey; });
      if (res.correct && wasSeen) { rec.seen = true; noPts = true; }
      else if (!res.correct && !wasSeen) { SA.push(seenKey + ":" + dayNo); if (SA.length > 60) SA.shift(); }
    }
    var pts = noPts ? 0 : POINTS_CORRECT;
    s.attempts++;
    if (res.correct) { s.correct++; s.points += pts; st().points += pts; }
    s.lastPracticed = now();
    if (session.kind === "practice") s.practicedAt = now();
    // У-19: първият отговор вече е опит – „Опитано“ не чака края на упражнението. В края броим от старото ниво 0.
    if (session.kind !== "checkup" && !s.level) { s.level = 1; (session.tried = session.tried || {})[item.skillId] = 1; }
    var h = { t: now(), kind: session.kind, correct: res.correct, hint: hinted, g: guessProb(item.exercise) };
    if (timeMs) h.ms = Math.round(timeMs);
    if (conf) h.conf = conf;
    if (rec.empty) h.dk = 1;                                // „Не знам“ (У-33)
    s.history.push(h);
    if (s.history.length > HISTORY_MAX) s.history = s.history.slice(-HISTORY_MAX);
    addActivity(1, res.correct ? 1 : 0, timeMs);
    if (session.kind === "checkup" && res.correct) session.points = (session.points || 0) + pts;
    save();
    touchActive(session);
    emit("progress", { skillId: item.skillId, correct: res.correct, session: session.id });
    // Игра (16.2): „Успех“ за вярно решена задача. Повторенията играта сама не брои.
    // T05-4: грешен или празен отговор показва верния → играта помни задачата и после не дава ✦ за нея.
    // Г-03: в теста за напредъка ✦ за верните задачи идват накрая (checkup-done), а при под 40 % верни не идват.
    var isCk = session.kind === "checkup";
    var g = res.correct ? gameEvent("task-correct", { skillId: item.skillId, key: exKey(item.exercise), usedHint: hinted, noPoints: noPts, atEnd: isCk })
      : gameEvent("task-revealed", { skillId: item.skillId, key: exKey(item.exercise) });
    if (isCk && g && g.reason === "at-end") { session.earned = (session.earned || 0) + 1; touchActive(session); }
    return {
      correct: res.correct, expected: res.expected, wrongUnit: res.wrongUnit, invalid: false, item: item,
      explanation: item.exercise.explanation || "",
      pointsDelta: res.correct ? pts : 0,
      done: session.index >= session.items.length,
      loose: !!res.loose,                                   // М-35: разлика само в члена или предлога
      guessing: guessingSignal(session),
      game: g
    };
  }

  /* ---------------- Р1-В2: текуща сесия при презареждане (sessionStorage) ----------------
     keepSession(session, meta) – запомня сесията (и малко данни за екрана) в sessionStorage на раздела.
       След всеки submitAnswer ядрото само обновява записа; finishSession го трие.
     resumeSession(route?) → {session, meta} | null – запазената сесия (проверена наново), ако е за този маршрут
       (meta.route), за същия профил и не по-стара от ACTIVE_MAX_H часа. Сесията продължава от session.index.
     forgetSession() – трие записа (напр. „Откажи“). */
  var ACTIVE_KEY = "koren.active.v1", ACTIVE_MAX_H = 12;
  var ACTIVE_KINDS = { practice: 1, quiz: 1, challenge: 1, review: 1, retest: 1, placement: 1, exam: 1, checkup: 1 };
  var activeId = null, activeMeta = null;
  function sessStore() {
    // T01-1: localStorage, за да продължи и в нов раздел или след затваряне на браузъра (до ACTIVE_MAX_H часа, само за същия профил).
    try { var s = typeof window !== "undefined" ? (window.localStorage || window.sessionStorage) : null; return s && typeof s.getItem === "function" ? s : null; }
    catch (e) { return null; }
  }
  function cleanMeta(m) {
    var out = {};
    if (!isObj(m)) return out;
    ["kind", "title", "subtitle", "route", "subject"].forEach(function (k) { if (typeof m[k] === "string") out[k] = cleanStr(m[k], 300); });
    if (typeof m.back === "string" && /^#\/[^\s"'<>]{0,300}$/.test(m.back)) out.back = m.back;
    if (typeof m.grade === "number" && isFinite(m.grade)) out.grade = m.grade;
    if (typeof m.arg === "string" || typeof m.arg === "number") out.arg = typeof m.arg === "string" ? cleanStr(m.arg, 300) : m.arg;
    else if (isObj(m.arg)) {
      out.arg = {};
      Object.keys(m.arg).slice(0, 20).forEach(function (k) {
        var v = m.arg[k];
        if (/^[a-zA-Z_]{1,20}$/.test(k) && (typeof v === "string" || typeof v === "number" || typeof v === "boolean")) out.arg[k] = typeof v === "string" ? cleanStr(v, 200) : v;
      });
    }
    return out;
  }
  function writeActive(session) {
    var ss = sessStore();
    if (!ss) return false;
    try { ss.setItem(ACTIVE_KEY, JSON.stringify({ v: 1, profile: currentProfile(), at: now(), meta: activeMeta || {}, session: session })); return true; }
    catch (e) { return false; }
  }
  function keepSession(session, meta) {
    if (!isObj(session) || !ACTIVE_KINDS[session.kind] || session.finished || !Array.isArray(session.items) || !session.items.length) return false;
    activeId = session.id; activeMeta = cleanMeta(meta);
    return writeActive(session);
  }
  function touchActive(session) { if (activeId && session && session.id === activeId) writeActive(session); }
  function forgetSession() {
    activeId = null; activeMeta = null;
    var ss = sessStore();
    if (ss) { try { ss.removeItem(ACTIVE_KEY); } catch (e) { /* няма запис */ } }
  }
  // Строга проверка: сесията идва от хранилището, затова всичко се проверява наново (задачите – с validateExercise).
  function checkStoredSession(x) {
    if (!isObj(x) || !ACTIVE_KINDS[x.kind] || x.finished || typeof x.id !== "string" || x.id.length > 200) return null;
    if (!Array.isArray(x.items) || !x.items.length || x.items.length > 200 || !Array.isArray(x.answers)) return null;
    var idx2 = x.index;
    if (typeof idx2 !== "number" || idx2 % 1 !== 0 || idx2 < 0 || idx2 > x.items.length || x.answers.length !== idx2) return null;
    for (var i = 0; i < x.items.length; i++) {
      var it = x.items[i];
      if (!isObj(it) || !isObj(it.exercise) || validateExercise(it.exercise).length) return null;
      if (it.skillId !== null && !(typeof it.skillId === "string" && ANY_SKILL_RE.test(it.skillId) && it.skillId.length < 120)) return null;
      if (x.kind !== "exam" && !getSkill(it.skillId)) return null;
    }
    for (var j = 0; j < x.answers.length; j++) {
      var a = x.answers[j];
      if (!isObj(a) || typeof a.correct !== "boolean" || a.skillId !== x.items[j].skillId) return null;
    }
    if (typeof x.startedAt !== "number" || !isFinite(x.startedAt)) x.startedAt = now();
    x.result = null;
    return x;
  }
  // Г-22: до v0.6.14 недовършеният изпит стоеше само в ACTIVE_KEY и следващото упражнение го презаписваше.
  // При първото зареждане го преместваме в examsOpen (EXAM_KEEP_DAYS дни). Отговорите се сверяват по номера на задачата.
  function moveOldExam() {
    var ss = sessStore(), rec = null;
    if (!ss) return false;
    try { rec = JSON.parse(ss.getItem(ACTIVE_KEY) || "null"); } catch (e) { rec = null; }
    var x = isObj(rec) && rec.v === 1 && typeof rec.at === "number" && rec.profile === currentProfile() && isObj(rec.session) ? rec.session : null;
    if (!x || x.kind !== "exam" || x.finished || typeof x.paperId !== "string" || !Array.isArray(x.answers) || !x.answers.length || !Array.isArray(x.items)) return false;
    var p = xx().paperById[x.paperId]; if (!p || examsOpen()[x.paperId]) return false;
    var tasks = p.tasks.filter(usableTask), a = [];
    for (var i = 0; i < x.answers.length && i < tasks.length; i++) {
      var it = x.items[i], r = x.answers[i];
      if (!isObj(it) || !isObj(r) || !isObj(it.exercise) || String(it.n) !== String(tasks[i].n) || it.exercise.type !== tasks[i].exercise.type) break;
      a.push({ userAnswer: r.userAnswer, usedHint: r.usedHint, timeMs: r.timeMs });
    }
    if (!a.length) return false;
    examsOpen()[x.paperId] = { at: Math.min(rec.at, now()), mode: x.mode === "real" ? "real" : "learn", ms: 0, repeat: x.repeat === true, a: examAnswers({ answers: a }) };
    if (!examOpen(x.paperId)) { delete examsOpen()[x.paperId]; return false; }
    save(); forgetSession();
    return true;
  }
  function resumeSession(route) {
    var ss = sessStore();
    if (!ss) return null;
    var rec = null;
    try { rec = JSON.parse(ss.getItem(ACTIVE_KEY) || "null"); } catch (e) { rec = null; }
    if (!isObj(rec) || rec.v !== 1 || typeof rec.at !== "number" || rec.profile !== currentProfile() ||
        now() - rec.at > ACTIVE_MAX_H * 3600 * 1000 || rec.at > now() + 60000) { if (rec) forgetSession(); return null; }
    var meta = cleanMeta(rec.meta);
    if (route != null && meta.route !== route) return null;
    var ses = checkStoredSession(rec.session);
    if (!ses) { forgetSession(); return null; }
    activeId = ses.id; activeMeta = meta;
    return { session: ses, meta: clone(meta) };
  }

  // Събитие към играта (KOREN.game, js/game.js). Без игра — нищо. Грешка в играта не спира ядрото.
  var gameOn = true;
  function gameEvent(type, data) {
    var G = K.game;
    if (!gameOn || !G || typeof G.onEvent !== "function") return null;
    try { return G.onEvent(type, data); } catch (e) { warn("Грешка в играта (" + type + "): " + e.message); return null; }
  }
  // Кратък стабилен ключ (djb2, base36) — за „вече решавана задача“ без да пазим текста.
  function shortHash(str) {
    var h = 5381; str = String(str);
    for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }
  function placementSeenState() {
    var S = st();
    if (!isObj(S.placementSeen) || !Array.isArray(S.placementSeen.keys)) S.placementSeen = { at: 0, keys: [] };
    return S.placementSeen;
  }
  function checkupState() {
    var S = st();
    if (!isObj(S.checkup)) S.checkup = { last: null, seen: [] };
    if (!Array.isArray(S.checkup.seen)) S.checkup.seen = [];
    return S.checkup;
  }

  /* ------------------------------------------------------------------ */
  /* Увереност, гадаене, BKT                                             */
  /* ------------------------------------------------------------------ */

  // Увереност: 1 = „Не съм сигурен“, 2 = „Донякъде“, 3 = „Сигурен съм“. Друго → null.
  function validConfidence(c) { return c === 1 || c === 2 || c === 3 ? c : null; }

  // „Не знам“ (празен отговор) е честен отговор, не гадаене.
  function isEmptyAnswer(ua) {
    if (ua == null) return true;
    if (Array.isArray(ua)) return ua.length === 0;
    if (ua === -1) return true;                              // „Не знам“ в задача с избор
    return typeof ua === "string" && !ua.trim();
  }

  // Вероятност за случайно познаване според типа задача (за BKT).
  function guessProb(ex) {
    if (!isObj(ex)) return BKT.pGuess;
    var n = Array.isArray(ex.choices) ? ex.choices.length : 0;
    if (ex.type === "choice" && n >= 2) return Math.round(100 / n) / 100;
    if (ex.type === "multi") return 0.05;
    return 0.05;   // number, text
  }

  // guessingSignal(session) → {guessing, fastWrong}
  // fastWrong = поредни грешни отговори в края на сесията, всеки с 0 < timeMs < GUESS.fastMs.
  // Верен или бавен отговор (или без време) прекъсва поредицата.
  // Празен отговор („Не знам“) е неутрален: нито се брои, нито прекъсва.
  function guessingSignal(session) {
    var ans = (session && Array.isArray(session.answers)) ? session.answers : [];
    var n = 0;
    for (var i = ans.length - 1; i >= 0; i--) {
      var a = ans[i];
      if (!a) break;
      var empty = a.empty !== undefined ? a.empty : isEmptyAnswer(a.userAnswer);
      if (empty && !a.correct) continue;
      if (!a.correct && a.timeMs > 0 && a.timeMs < GUESS.fastMs) n++;
      else break;
    }
    return { guessing: n >= GUESS.streak, fastWrong: n };
  }

  // calibration(skillId|null) → {sure, maybe, unsure, total}; всяко {n, correct, rate}.
  // Колко често ученикът е бил прав при дадена увереност (от историята на уменията).
  function calibration(skillId) {
    var out = { sure: bucket(), maybe: bucket(), unsure: bucket(), total: 0 };
    var names = { 1: "unsure", 2: "maybe", 3: "sure" };
    var ids = skillId ? [skillId] : Object.keys(st().skills);
    ids.forEach(function (id) {
      var s = st().skills[id];
      if (!s || !Array.isArray(s.history)) return;
      s.history.forEach(function (h) {
        var c = h && validConfidence(h.conf);
        if (!c) return;
        var b = out[names[c]];
        b.n++; if (h.correct === true) b.correct++;
        out.total++;
      });
    });
    ["sure", "maybe", "unsure"].forEach(function (k) {
      var b = out[k];
      b.rate = b.n ? Math.round(1000 * b.correct / b.n) / 1000 : null;
    });
    return out;
    function bucket() { return { n: 0, correct: 0, rate: null }; }
  }

  // BKT: P(умението е усвоено) след историята на опитите. Опит с подсказка не е
  // доказателство (само преход „учене“), освен ако е грешен.
  function pKnownFrom(history) {
    var p = BKT.pInit;
    (Array.isArray(history) ? history : []).forEach(function (h) {
      if (!isObj(h) || typeof h.correct !== "boolean") return;
      var g = typeof h.g === "number" && h.g >= 0 && h.g < 1 ? h.g : BKT.pGuess;
      var sl = BKT.pSlip;
      if (!(h.hint && h.correct)) {
        var post = h.correct
          ? p * (1 - sl) / (p * (1 - sl) + (1 - p) * g)
          : p * sl / (p * sl + (1 - p) * (1 - g));
        if (isFinite(post)) p = post;
      }
      p = p + (1 - p) * BKT.pLearn;
    });
    // Никога 0 % или 100 %: една грешка или един верен отговор винаги имат значение.
    return Math.round(1000 * Math.max(0.01, Math.min(0.99, p))) / 1000;
  }

  // Г-03: „Владее“ и „Усвоено“ искат доказателство, което не може да е късмет: задачите на умението в сесията
  // трудно се налучкват (отворен отговор или няколко с избор) ИЛИ има верен отговор без подсказка и в друг ден.
  // При под LOW_SCORE верни в целия тест (колкото при налучкване) не се вдига нито едно ниво.
  var MIX_MAX_GUESS = 0.12, LOW_SCORE = 0.4;
  function otherDayEvidence(s) {
    var d0 = dayStart(now());
    return (Array.isArray(s.history) ? s.history : []).some(function (h) { return isObj(h) && h.correct === true && !h.hint && h.t < d0; });
  }
  // Г-23: познати задачи с избор са доказателство само ако целият тест не прилича на налучкване:
  // поне SURE_TEST.min отговорени задачи и поне SURE_TEST.ok от тях верни. „Не знам“ и верните с подсказка не се броят –
  // ученикът честно е казал, че не знае. (Най-дългият отговор познава около половината, знаещият – почти всички.)
  var SURE_TEST = { min: 4, ok: 0.8 };
  function testStats(session) {
    var n = 0, good = 0, open = {};
    session.answers.forEach(function (a, i) {
      var it = session.items[i]; if (!it || a.empty || a.correct && a.usedHint) return;
      n++; if (!a.correct) return;
      good++; if (guessProb(it.exercise) <= 0.05) open[a.skillId] = 1;   // отворен отговор – не се познава
    });
    return { good: good, few: n < SURE_TEST.min, clean: n > 0 && good / n >= SURE_TEST.ok, strong: n >= SURE_TEST.min && good / n >= SURE_TEST.ok, open: open };
  }
  function provenBy(s, guess, cs, id) {
    return guess <= MIX_MAX_GUESS && (!cs || cs.few || cs.strong || !!cs.open[id]) || otherDayEvidence(s);
  }

  // Приключва сесията: прилага правилата за нивата. Идемпотентна.
  function finishSession(session) {
    if (!session) return null;
    if (session.finished && session.result) return session.result;
    if (activeId && session.id === activeId) forgetSession();
    var kind = session.kind;
    if (kind === "exam") return finishExam(session);
    if (kind === "checkup") return finishCheckup(session);
    var mixed = !!MIXED_KINDS[kind], placement = kind === "placement";
    var per = {}, order = [], need = {}, gch = {}, rep = {};
    (session.items || []).forEach(function (it) {
      need[it.skillId] = (need[it.skillId] || 0) + 1;
      gch[it.skillId] = (gch[it.skillId] == null ? 1 : gch[it.skillId]) * guessProb(it.exercise);   // шанс всичко да е налучкано
      if (it.repeat) rep[it.skillId] = 1;
    });
    session.answers.forEach(function (a) {
      if (!per[a.skillId]) { per[a.skillId] = { total: 0, good: 0, correct: 0, sure: 0, unsure: 0, seen: 0 }; order.push(a.skillId); }
      if (a.seen && a.correct) per[a.skillId].seen++;          // запомнен отговор (вж. долу)
      per[a.skillId].total++;
      if (a.confidence === 3) per[a.skillId].sure++;
      if (a.confidence === 1) per[a.skillId].unsure++;
      if (a.correct) per[a.skillId].correct++;
      if (a.correct && !a.usedHint) per[a.skillId].good++;   // с подсказка = грешно за нивото
    });
    // Г-03: тест на раздел или предизвикателство с под 40 % верни – колкото при налучкване.
    var goodAll = session.answers.filter(function (a) { return a.correct && !a.usedHint; }).length;
    var lowScore = (kind === "quiz" || kind === "challenge") && (session.items || []).length > 0 && goodAll / session.items.length < LOW_SCORE;
    // Г-23: същият праг и в теста за ниво. Който честно е натискал „Не знам“, а отговорените са му верни, не е под прага.
    var cs = testStats(session);
    if (placement) lowScore = goodAll / Math.max(1, session.items.length) < LOW_SCORE && !cs.clean;
    var remembered = null;                                    // Г-20: всичко е вярно, но с вече видени отговори
    var held = 0;                                             // верни умения, чието ниво не се вдигна (още не е доказано)
    var oldLevels = {};                                       // за result.unlocked
    var changes = [], attempted = [], sessionPoints = 0;
    var plc = { tested: [], raised: [], inferred: [], failed: [], unproven: [] }, rt = { passed: [], failed: [] };
    function award(id, s, old, lv, inferred) {
      var attemptedOnly = old === 0 && lv === 1;            // 0 → „Опитано“ не е награда
      var delta = 0;
      if (lv > old && !attemptedOnly && !inferred && !session.noPoints) { delta = POINTS_LEVELUP; s.points += delta; st().points += delta; }
      sessionPoints += delta;
      if (attemptedOnly) attempted.push(id);
      else if (lv !== old) {
        var c = { skillId: id, oldLevel: old, newLevel: lv, pointsDelta: delta };
        if (inferred) c.inferred = true;
        changes.push(c);
      }
    }
    order.forEach(function (id) {
      var p = per[id], s = skillState(id, true), old = s.level === 1 && session.tried && session.tried[id] ? 0 : s.level, lv = old;
      if (!(id in oldLevels)) oldLevels[id] = old;
      var wasDue = retestDue(s);
      var allGood = p.good === p.total;
      if (!session.noPoints && !(session.provenAtStart && session.provenAtStart[id])) sessionPoints += p.correct * POINTS_CORRECT;
      if (placement) {
        // Тест за ниво: всички задачи на умението верни без подсказка → поне „Владее“. Грешка не сваля.
        plc.tested.push(id);
        if (p.good === (need[id] || p.total) && p.good > 0) {
          // Р1-В1: налучкването не доказва лесно. Доказва се („Владее“), само ако общият шанс за налучкване е малък
          // (напр. две задачи с 4 избора или задача с число), или при „Сигурен съм“ на всички задачи – до sureMaxGuess.
          // Задача, видяна в тест до 24 ч., и „Не съм сигурен“ не доказват. Иначе: „Запознат“.
          // Г-23: иска се и отворен отговор за умението, или чист тест като цяло (testStats),
          // а в съвсем кратък тест – верен отговор и в друг ден. При под 40 % верни само отворените отговори вдигат ниво.
          var gp = gch[id] == null ? 1 : gch[id], allSure = p.sure === p.total;
          var solid = !!cs.open[id] || cs.strong || cs.few && otherDayEvidence(s);
          var why = rep[id] ? "repeat" : p.unsure ? "unsure" : lowScore && !cs.open[id] ? "low" : solid && gp <= PLACEMENT.maxGuess + 1e-9 || (solid && allSure && gp <= PLACEMENT.sureMaxGuess + 1e-9) ? "" : "guess";
          if (!why) {
            lv = Math.max(old, 3);
            if (lv > old) plc.raised.push({ skillId: id, oldLevel: old, newLevel: lv });
          } else {
            lv = Math.max(old, why === "low" ? 1 : 2);
            if (old < 3) plc.unproven.push({ skillId: id, oldLevel: old, newLevel: lv, why: why });
            if (lv > old && lv >= 2) scheduleSuccess(s);
          }
        } else {
          lv = Math.max(old, 1);
          plc.failed.push(id);
        }
      } else if (!mixed) {
        // Упражнение: само покачване („поне“).
        var ratio = p.good / p.total;
        var target = ratio >= 1 ? 3 : ratio >= 0.7 ? 2 : 1;
        // Доклад 15, т. 3: повторени същите задачи или вярно на задача, чийто отговор е бил показан
        // (в последните 7 дни) – най-много „Запознат“. „Владее“ иска нови задачи.
        if (target > 2 && (session.noPoints || p.seen)) {
          target = 2;
          // Г-20: казваме защо и докога. Видян отговор важи 7 дни (вж. submitAnswer), т.е. на осмия ден вече не пречи.
          if (old < 3) {
            var dn = Math.floor(now() / DAY), last = (Array.isArray(s.seenAns) ? s.seenAns : []).reduce(function (m, x) { return Math.max(m, +String(x).split(":")[1] || 0); }, 0);
            remembered = { skillId: id, seen: p.seen, days: last && p.seen ? Math.max(1, last + 8 - dn) : 0 };
          }
        }
        lv = Math.max(old, target);
        if (lv > old && lv >= 2) scheduleSuccess(s);    // „Опитано“ не е успех; за ниво ≥ 3 срокът е на препитването (по-долу)
        else if (ratio >= 0.7 && old === 2 && lv === 2 && s.nextReview != null && s.nextReview <= now()) scheduleSuccess(s);
      } else if (allGood) {
        // Смесен преглед, всичко вярно: Владее → Усвоено; по-ниските се качват с едно (мин. Запознат).
        lv = old >= 3 ? 4 : old === 2 ? 3 : 2;
        // Г-03: една позната задача с избор не доказва умението, а тест с под 40 % верни не вдига нива.
        if (lowScore) lv = old;
        else if (lv > old && lv >= 3 && !provenBy(s, gch[id] == null ? 1 : gch[id], cs, id)) { lv = old; held++; }
        if (lv === old && old < 1) lv = 1;
        if (lv >= 2) scheduleSuccess(s);
      } else {
        // Смесен преглед, има грешка: сваля с едно ниво, не под „Опитано“.
        lv = Math.max(1, old - 1);
      }
      s.level = lv;
      s.inferred = false;                                  // вече има пряко доказателство
      if (mixed && !allGood) scheduleFailure(s);
      // Препитване на доказаните умения
      if (lv >= 3) {
        if (old < 3 || s.nextRetest == null) setRetest(s, 0);                       // ново доказано
        else if ((mixed || placement) && allGood && wasDue) setRetest(s, s.retestStep + 1);
        else if (mixed && !allGood) setRetest(s, 0);                                // Усвоено → Владее: отначало
        s.nextReview = s.nextRetest;
      } else if (old >= 3) {
        clearRetest(s);                                                             // паднало под „Владее“
        if (lv === 2) { s.streak = 0; s.nextReview = dayStart(now() + INTERVALS[0] * DAY); }
      }
      if (kind === "retest" || kind === "review") {
        if (allGood) rt.passed.push(id);
        else if (lv < old) rt.failed.push({ skillId: id, oldLevel: old, newLevel: lv });
      }
      if (lv < old) logDrop(id, old, lv, kind);
      else logUp(id, old, lv, kind);
      award(id, s, old, lv, false);
    });

    // Тест за ниво: предпоставките в същия предмет (по цялата верига) под „Запознат“ → „Запознат“ (inferred).
    if (placement) {
      var unp = {}; plc.unproven.forEach(function (c) { unp[c.skillId] = 1; });
      var passed = plc.tested.filter(function (id) { return plc.failed.indexOf(id) < 0 && !unp[id]; });
      var seen = {};
      var queue = [];
      passed.forEach(function (id) { seen[id] = 1; queue.push(id); });
      while (queue.length) {
        var cur = queue.shift(), subj = (getSkill(cur) || {}).subject;
        prereqsOf(cur).forEach(function (pid) {
          var ps = getSkill(pid);
          if (seen[pid] || !ps || ps.subject !== subj) return;
          seen[pid] = 1; queue.push(pid);
          if (!isPracticable(pid) || per[pid]) return;    // planned или тествано пряко в тази сесия
          var k = skillState(pid, true);
          if (k.level >= 2) return;
          if (!(pid in oldLevels)) oldLevels[pid] = k.level;
          var o2 = k.level;
          k.level = 2; k.inferred = true;
          logUp(pid, o2, 2, "inferred");
          plc.inferred.push({ skillId: pid, oldLevel: o2, newLevel: 2 });
          award(pid, k, o2, 2, true);
        });
      }
    }

    // Отключени умения: заключени преди сесията, отключени сега, още неусвоени (ниво < 2).
    var unlocked = [], cand = {};
    Object.keys(oldLevels).forEach(function (id) {
      if (levelOf(id) !== oldLevels[id]) dependentsOf(id).forEach(function (d) { cand[d] = 1; });
    });
    Object.keys(cand).forEach(function (d) {
      if (!isPracticable(d) || levelOf(d) >= 2 || !isUnlocked(d)) return;
      var before = prereqsOf(d).every(function (q) { return (q in oldLevels ? oldLevels[q] : levelOf(q)) >= 2 || !isPracticable(q); });
      if (!before) unlocked.push(d);
    });
    unlocked.sort(skillCmp);

    // Време: ако UI не е подал timeMs, броим реалното време на сесията (до 30 мин.).
    var reported = session.answers.reduce(function (a, x) { return a + (x.timeMs || 0); }, 0);
    if (!reported && session.answers.length) addActivity(0, 0, now() - session.startedAt);

    var correct = session.answers.filter(function (a) { return a.correct; }).length;
    var total = session.items.length;
    session.finished = true;
    session.result = {
      score: total ? Math.round(100 * correct / total) : 0,
      correct: correct, total: total, answered: session.answers.length,
      points: sessionPoints, changes: changes, attempted: attempted, kind: kind,
      unlocked: unlocked
    };
    if (session.noPoints) { session.result.noPoints = true; session.result.repeatNote = REPEAT_NOTE; }
    else if (session.provenAtStart && order.length && order.every(function (id) { return session.provenAtStart[id]; })) {
      session.result.noPoints = true;
      session.result.repeatNote = "Тези умения вече са доказани. Повторният тест ги проверява, но не носи ✦.";
    }
    if (placement) {
      session.result.placement = plc;
      if (plc.unproven.length && !lowScore) session.result.placementNote = "Някои умения са верни, но още не са доказани: задачите им лесно се налучкват или вече си ги виждал. " +
        "Те са „" + LEVELS[2].name + "“. Докажи ги с упражнение. А в теста, ако не знаеш, натисни „Не знам“, вместо да налучкваш – така верните ти отговори доказват повече.";
      session.result.inferred = plc.inferred.map(function (c) { return c.skillId; });
    }
    if (kind === "retest" || kind === "review") session.result.retest = rt;
    if (lowScore && correct) session.result.lowScore = true;
    if (held) session.result.held = held;
    if (remembered) session.result.remembered = remembered;
    save();
    changes.forEach(function (c) { if (c.newLevel > c.oldLevel && !c.inferred) emit("levelup", c); });
    emit("progress", { session: session.id, finished: true });
    return session.result;
  }

  /* ------------------------------------------------------------------ */
  /* Препоръки и статистики                                              */
  /* ------------------------------------------------------------------ */

  // nextUp(subjectId?, limit=5) → [{skillId, reason, kind, pathId?, chapter?}]
  // 1) дошло препитване/преговор (kind "retest"/"review"); ако има избран път — едно място е запазено за него;
  // 2) следващото по активния път (kind "path"): първото недоказано умение по реда на пътя; ако е заключено —
  //    първата липсваща предпоставка („Нужно за …“);
  // 3) отключени нови умения с най-нисък клас (kind "new"); 4) продължение на започнатото (kind "continue").
  function nextUp(subjectId, limit) {
    limit = limit == null ? 5 : limit;
    var inSubj = function (id) { var s = getSkill(id); return s && (!subjectId || s.subject === subjectId); };
    var out = [], used = {};
    function add(id, reason, kind, extra) {
      if (used[id] || out.length >= limit) return;
      used[id] = 1;
      var o = { skillId: id, reason: reason, kind: kind };
      Object.keys(extra || {}).forEach(function (k) { o[k] = extra[k]; });
      out.push(o);
    }

    var pathItems = [];
    explicitPaths(subjectId).forEach(function (p) { pathItems = pathItems.concat(pathCandidates(p, limit)); });

    var due = dueForReview().filter(inSubj);
    var reservePath = pathItems.length && limit >= 2 ? 1 : 0;
    due.slice(0, Math.max(0, limit - reservePath)).forEach(function (id) {
      var lv = levelOf(id);
      if (lv >= 3) add(id, "Време е за препитване", "retest");
      else add(id, "Време е за преговор", "review");
    });
    pathItems.forEach(function (c) { add(c.skillId, c.reason, "path", { pathId: c.pathId, chapter: c.chapter }); });

    var all = getSkills(subjectId ? { subject: subjectId } : {}).map(function (s) { return s.id; }).filter(isPracticable);
    var fresh = all.filter(function (id) { return levelOf(id) === 0 && isUnlocked(id); })
      .sort(function (a, b) { return (getSkill(a).grade || 0) - (getSkill(b).grade || 0) || skillCmp(a, b); });
    var started = all.filter(function (id) { var l = levelOf(id); return l >= 1 && l <= 3 && !used[id]; })
      .sort(function (a, b) { return (skillState(b).lastPracticed || 0) - (skillState(a).lastPracticed || 0); });

    var reserve = started.length && limit >= 2 ? 1 : 0;
    var room = limit - out.length - reserve;
    fresh.slice(0, Math.max(0, room)).forEach(function (id) { add(id, "Ново умение — вече е отключено", "new"); });
    started.forEach(function (id) {
      var l = levelOf(id);
      if (l === 3) add(id, "Владееш го — докажи го в тест на раздела", "continue");
      else add(id, contLabel(id), begun(id) ? "continue" : "new");
    });
    fresh.forEach(function (id) { add(id, "Ново умение — вече е отключено", "new"); });
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* Пътища: Учебна програма на МОН, учебници, „Мой учебник“             */
  /* ------------------------------------------------------------------ */

  function pathsState() {
    var P = st().paths = st().paths || {};
    P.custom = P.custom || {}; P.active = P.active || {}; P.grade = P.grade || {};
    return P;
  }
  // Път „Учебна програма на МОН“: уменията на класа по order; глави = разделите (по първото им умение).
  function monPath(subjectId, grade) {
    grade = +grade;
    var chapters = [], byUnit = {};
    getSkills({ subject: subjectId, grade: grade }).forEach(function (s) {
      var ch = byUnit[s.unitId];
      if (!ch) {
        var u = getUnit(s.unitId);
        ch = byUnit[s.unitId] = { title: u ? u.title : s.unitId, unitId: s.unitId, skills: [] };
        chapters.push(ch);
      }
      ch.skills.push(s.id);
    });
    return { id: "mon:" + subjectId + ":" + grade, kind: "mon", title: "Учебна програма на МОН", subject: subjectId, grade: grade, chapters: chapters };
  }
  function textbookPath(tb) {
    var I = ix();
    return {
      id: tb.id, kind: "textbook", title: tb.title, subject: tb.subject, grade: tb.grade,
      publisher: tb.publisher || "", year: tb.year || null, note: tb.note || "",
      chapters: (tb.chapters || []).map(function (c) {
        return { title: c.title, skills: (c.skills || []).filter(function (id) { return !!I.skills[id]; }) };
      })
    };
  }
  function textbooks() { return (content().textbooks || []).filter(function (t) { return isObj(t) && typeof t.id === "string"; }); }

  // paths(subjectId, grade) → [МОН, учебници…, мои…]
  function paths(subjectId, grade) {
    grade = +grade;
    var out = [monPath(subjectId, grade)];
    textbooks().forEach(function (tb) { if (tb.subject === subjectId && +tb.grade === grade) out.push(textbookPath(tb)); });
    var C = pathsState().custom;
    Object.keys(C).sort(function (a, b) { return (C[a].updated || 0) - (C[b].updated || 0); }).forEach(function (id) {
      if (C[id].subject === subjectId && C[id].grade === grade) out.push(clone(C[id]));
    });
    return out;
  }
  function getPath(id) {
    if (typeof id !== "string") return null;
    var m = /^mon:([a-z][a-z0-9-]*):(\d{1,2})$/.exec(id);
    if (m) return getSubject(m[1]) ? monPath(m[1], +m[2]) : null;
    var C = pathsState().custom;
    if (Object.prototype.hasOwnProperty.call(C, id)) return clone(C[id]);
    var tb = textbooks().filter(function (t) { return t.id === id; })[0];
    return tb ? textbookPath(tb) : null;
  }
  // activePath(subjectId, grade?) → път (по подразбиране МОН); explicit: true, ако ученикът го е избрал.
  function activePath(subjectId, grade) {
    var P = pathsState();
    var g = grade != null && grade !== "" ? +grade : (P.grade[subjectId] || grades(subjectId)[0]);
    if (!g) return null;
    var id = P.active[subjectId + "|" + g];
    var p = id ? getPath(id) : null;
    var out = p || monPath(subjectId, g);
    out.explicit = !!p;
    return out;
  }
  function setActivePath(subjectId, grade, pathId) {
    grade = +grade;
    if (!getSubject(subjectId) || !(grade >= 1 && grade <= 12) || !getPath(pathId)) return false;
    var P = pathsState();
    P.active[subjectId + "|" + grade] = pathId;
    P.grade[subjectId] = grade;
    save();
    emit("progress", { path: pathId });
    return true;
  }
  // Пътищата, които ученикът изрично е избрал (за nextUp): за предмета — последно избрания клас.
  function explicitPaths(subjectId) {
    var P = pathsState(), out = [];
    var subs = subjectId ? [subjectId] : Object.keys(P.grade);
    subs.forEach(function (sid) {
      var g = P.grade[sid];
      if (!g || !P.active[sid + "|" + g]) return;
      var p = activePath(sid, g);
      if (p && p.explicit) out.push(p);
    });
    return out;
  }
  // Кандидати по пътя: първите недоказани умения (ниво < 3) по реда; заключено → липсващата предпоставка.
  function pathCandidates(p, limit) {
    var out = [], seen = {};
    function firstMissing(id, depth) {
      if (depth > 30) return null;
      var miss = prereqsOf(id).filter(function (q) { return isPracticable(q) && levelOf(q) < 2; }).sort(skillCmp);
      for (var i = 0; i < miss.length; i++) {
        if (isUnlocked(miss[i])) return miss[i];
        var deeper = firstMissing(miss[i], depth + 1);
        if (deeper) return deeper;
      }
      return null;
    }
    for (var c = 0; c < p.chapters.length && out.length < limit; c++) {
      var ch = p.chapters[c];
      for (var i = 0; i < ch.skills.length && out.length < limit; i++) {
        var id = ch.skills[i];
        if (seen[id] || !isPracticable(id) || levelOf(id) >= 3) continue;
        seen[id] = 1;
        var lv = levelOf(id), title = (getSkill(id) || {}).title || id;
        if (lv > 0) out.push({ skillId: id, reason: "Продължи по пътя: " + ch.title, pathId: p.id, chapter: ch.title });
        else if (isUnlocked(id)) out.push({ skillId: id, reason: "Следва по пътя: " + ch.title, pathId: p.id, chapter: ch.title });
        else {
          var m = firstMissing(id, 0);
          if (m && !seen[m]) { seen[m] = 1; out.push({ skillId: m, reason: "Нужно за „" + title + "“", pathId: p.id, chapter: ch.title }); }
        }
      }
    }
    return out;
  }
  // saveCustomPath({id?, subject, grade, title, note?, chapters:[{title, skills:[id]}]})
  //   → {ok:true, path, dropped:[непознати id]} | {ok:false, errors:[…]}
  var CUSTOM_MAX = 50;
  function saveCustomPath(p) {
    var errors = [];
    if (typeof p === "string") { try { p = JSON.parse(p); } catch (e) { return { ok: false, errors: ["Файлът не е валиден JSON."] }; } }
    if (!isObj(p)) return { ok: false, errors: ["Пътят трябва да е обект."] };
    var P = pathsState();
    var id = p.id;
    if (id != null && !(typeof id === "string" && /^custom:[a-z0-9-]{1,60}$/.test(id))) errors.push("id трябва да започва с „custom:“ (латиница, цифри, тирета).");
    if (!getSubject(p.subject)) errors.push("Непознат предмет „" + p.subject + "“.");
    var g = +p.grade;
    if (!(g >= 1 && g <= 12 && g % 1 === 0)) errors.push("Класът трябва да е от 1 до 12.");
    if (!Array.isArray(p.chapters)) errors.push("Липсват глави (chapters).");
    if (id == null && Object.keys(P.custom).length >= CUSTOM_MAX) errors.push("Най-много " + CUSTOM_MAX + " мои учебника.");
    if (errors.length) return { ok: false, errors: errors };
    if (id == null || !P.custom[id] && Object.keys(P.custom).length >= CUSTOM_MAX) {
      if (id != null) return { ok: false, errors: ["Най-много " + CUSTOM_MAX + " мои учебника."] };
      seedCounter++;
      id = "custom:" + now().toString(36) + "-" + seedCounter.toString(36);
    }
    var dropped = [], I = ix();
    var raw = { id: id, subject: p.subject, grade: g, title: p.title, note: p.note, updated: now(), chapters: p.chapters.map(function (c) {
      if (!isObj(c)) return null;
      return { title: c.title, skills: (Array.isArray(c.skills) ? c.skills : []).filter(function (x) {
        if (typeof x === "string" && Object.prototype.hasOwnProperty.call(I.skills, x)) return true; // T02-6: и „__proto__“ е непознато
        dropped.push(String(x)); return false;
      }) };
    }) };
    var clean = cleanPath(raw);
    if (!clean) return { ok: false, errors: ["Пътят не може да се запише."] };
    P.custom[id] = clean;
    save();
    emit("progress", { path: id, saved: true });
    return { ok: true, path: clone(clean), dropped: dropped };
  }
  function deleteCustomPath(id) {
    var P = pathsState();
    if (typeof id !== "string" || !Object.prototype.hasOwnProperty.call(P.custom, id)) return false;
    delete P.custom[id];
    Object.keys(P.active).forEach(function (k) { if (P.active[k] === id) delete P.active[k]; });
    save();
    emit("progress", { path: id, deleted: true });
    return true;
  }
  // pathMastery(pathId | path) → masteryOf + chapters:[{title, percent, skills, planned}]
  function pathMastery(p) {
    if (typeof p === "string") p = getPath(p);
    if (!p) return null;
    var I = ix(), all = [], seen = {};
    var chapters = (p.chapters || []).map(function (c) {
      var list = (c.skills || []).map(function (id) { return I.skills[id]; }).filter(Boolean);
      list.forEach(function (s) { if (!seen[s.id]) { seen[s.id] = 1; all.push(s); } });
      var cm = masteryOf(list);
      return { title: c.title, percent: cm.percent, skills: cm.skills, planned: cm.planned };
    });
    var m = masteryOf(all);
    m.pathId = p.id; m.chapters = chapters;
    return m;
  }

  // Ниво на курса/раздела като в Кан Академия: точки по нивата 0/0/50/80/100.
  // Броят се само уменията, които могат да се упражняват; planned („скоро“) се броят отделно.
  function masteryOf(skills) {
    var counts = [0, 0, 0, 0, 0], points = 0, n = 0, planned = 0;
    skills.forEach(function (s) {
      if (!isPracticable(s.id)) { if (s.planned === true) planned++; return; }
      var l = levelOf(s.id); counts[l]++; points += LEVELS[l].points; n++;
    });
    var maxPoints = n * LEVELS[LEVELS.length - 1].points;
    return {
      percent: maxPoints ? Math.round(100 * points / maxPoints) : 0, counts: counts, points: points, maxPoints: maxPoints,
      skills: n, planned: planned, total: skills.length,
      proven: counts[3] + counts[4]
    };
  }
  function practicableOnly(arr) { return arr.filter(function (s) { return isPracticable(s.id); }); }
  function subjectMastery(subjectId) { return masteryOf(getSkills({ subject: subjectId })); }
  // Групира уменията на предмета по раздел и клас с един проход (бързо и при ~1000 умения).
  function groupSkills(subjectId) {
    var I = ix(), byUnit = {}, byGrade = {}, all = [];
    Object.keys(I.skills).forEach(function (id) {
      var s = I.skills[id];
      if (subjectId && s.subject !== subjectId) return;
      all.push(s);
      (byUnit[s.unitId] = byUnit[s.unitId] || []).push(s);
      (byGrade[s.grade] = byGrade[s.grade] || []).push(s);
    });
    return { all: all, byUnit: byUnit, byGrade: byGrade };
  }
  // courseMastery(subjectId) → {percent, points, maxPoints, counts, skills, planned, total, proven,
  //   units:[{unitId, title, grade, percent, skills, planned}], grades:[{grade, percent, skills, planned}]}
  // skills = брой умения с упражнения; planned = предстоящи (без урок); total = всички.
  function courseMastery(subjectId) {
    var G = groupSkills(subjectId);
    var m = masteryOf(G.all);
    m.subjectId = subjectId;
    m.units = getUnits(subjectId).map(function (u) {
      var um = masteryOf(G.byUnit[u.id] || []);
      return { unitId: u.id, title: u.title, grade: u.grade, percent: um.percent, skills: um.skills, planned: um.planned };
    });
    m.grades = Object.keys(G.byGrade).map(Number).sort(function (a, b) { return a - b; }).map(function (g) {
      var gm = masteryOf(G.byGrade[g]);
      return { grade: g, percent: gm.percent, skills: gm.skills, planned: gm.planned };
    });
    return m;
  }
  // gradeMastery(subjectId, grade) → като courseMastery, но само за класа (units — разделите на класа).
  function gradeMastery(subjectId, grade) {
    grade = +grade;
    var G = groupSkills(subjectId);
    var list = G.byGrade[grade] || [];
    var m = masteryOf(list);
    m.subjectId = subjectId; m.grade = grade;
    var unitsSeen = {};
    list.forEach(function (s) { unitsSeen[s.unitId] = 1; });
    m.units = getUnits(subjectId).filter(function (u) { return unitsSeen[u.id]; }).map(function (u) {
      var um = masteryOf((G.byUnit[u.id] || []).filter(function (s) { return s.grade === grade; }));
      return { unitId: u.id, title: u.title, grade: u.grade, percent: um.percent, skills: um.skills, planned: um.planned };
    });
    return m;
  }
  // unitMastery(unitId) → {percent, points, maxPoints, counts, skills, planned, total, proven, unitId}
  function unitMastery(unitId) {
    var skills = unitId ? getSkills({ unitId: unitId }) : [];
    var m = masteryOf(skills);
    m.unitId = unitId;
    return m;
  }

  function totals() {
    var act = st().activity, keys = Object.keys(act);
    var attempts = 0, correct = 0, ms = 0, active = 0;
    keys.forEach(function (k) { var a = act[k]; attempts += a.attempts; correct += a.correct; ms += a.ms; if (a.attempts > 0) active++; });
    // Поредица дни: последователни дни с активност, завършващи днес (или вчера).
    var streak = 0, t = now();
    if (!(act[dateKey(t)] && act[dateKey(t)].attempts)) t -= DAY;
    while (act[dateKey(t)] && act[dateKey(t)].attempts) { streak++; t -= DAY; }
    // М-08: едно число навсякъде – поредицата от играта (с до 2 почивни дни в седмицата), както в Албума.
    if (K.game && typeof K.game.streakDays === "function") { try { streak = Math.max(0, K.game.streakDays() | 0); } catch (e) { /* без игра – простото броене */ } }
    return { points: st().points, streakDays: streak, activeDays: active, attempts: attempts, correct: correct, minutes: Math.round(ms / 60000) };
  }

  function activity(days) {
    days = days == null ? 56 : days;
    var out = [], t = now();
    for (var i = days - 1; i >= 0; i--) {
      var k = dateKey(t - i * DAY), a = st().activity[k];
      var ms = a ? a.ms : 0;
      out.push({ date: k, attempts: a ? a.attempts : 0, correct: a ? a.correct : 0, ms: ms, minutes: Math.round(ms / 60000) });
    }
    return out;
  }

  /* v0.6.13: седмично резюме за родителя. Само числа за самото дете – без сравнение с други.
     weekSummary() → { from, to, days[7], activeDays, attempts, correct, minutes, skills, prev{…}, subjects[],
                       ups[], drops[], struggle[], retestsSoon } */
  function weekSummary(ref) {
    var I = ix(), end = dayStart(ref == null ? now() : ref) + DAY, from = end - 7 * DAY, pfrom = from - 7 * DAY;
    function sumDays(a, b) {
      var o = { activeDays: 0, attempts: 0, correct: 0, minutes: 0 }, ms = 0;
      for (var t = a; t < b; t += DAY) {
        var x = st().activity[dateKey(t + DAY / 2)];
        if (!x) continue;
        if (x.attempts > 0) o.activeDays++;
        o.attempts += x.attempts; o.correct += x.correct; ms += x.ms;
      }
      o.minutes = Math.round(ms / 60000);
      return o;
    }
    var cur = sumDays(from, end), prev = sumDays(pfrom, from), days = [];
    for (var t = from; t < end; t += DAY) {
      var k = dateKey(t + DAY / 2), x = st().activity[k];
      days.push({ date: k, attempts: x ? x.attempts : 0, correct: x ? x.correct : 0, minutes: x ? Math.round(x.ms / 60000) : 0 });
    }
    var bySubj = {}, struggle = [], skills = 0;
    Object.keys(st().skills).forEach(function (id) {
      var sk = I.skills[id], h = st().skills[id].history || [];
      var w = h.filter(function (e) { return isObj(e) && e.t >= from && e.t < end && typeof e.correct === "boolean"; });
      if (!w.length || !sk) return;
      skills++;
      var c = w.filter(function (e) { return e.correct; }).length;
      var S = bySubj[sk.subject] = bySubj[sk.subject] || { subject: sk.subject, attempts: 0, correct: 0, skills: 0 };
      S.attempts += w.length; S.correct += c; S.skills++;
      if (w.length >= 3 && c / w.length < 0.6) struggle.push({ skillId: id, attempts: w.length, correct: c, level: st().skills[id].level | 0 });
    });
    var best = {};
    (st().ups || []).forEach(function (d) {
      if (d.t < from || d.t >= end || !I.skills[d.skillId]) return;
      var b = best[d.skillId];
      if (!b) best[d.skillId] = { skillId: d.skillId, from: d.from, to: d.to, t: d.t, inferred: d.kind === "inferred" };
      else { b.to = Math.max(b.to, d.to); b.from = Math.min(b.from, d.from); b.t = Math.max(b.t, d.t); b.inferred = b.inferred && d.kind === "inferred"; }
    });
    var lost = {};
    (st().drops || []).forEach(function (d) {
      if (d.t < from || d.t >= end || !I.skills[d.skillId]) return;
      var b = lost[d.skillId];
      if (!b) lost[d.skillId] = { skillId: d.skillId, from: d.from, to: d.to, t: d.t };
      else { b.from = Math.max(b.from, d.from); b.to = Math.min(b.to, d.to); }
    });
    // Нивото, което е и днес: ако умението е паднало след качването, показваме сегашното.
    var ups = Object.keys(best).map(function (id) { var b = best[id]; b.to = Math.min(b.to, Math.max(st().skills[id] ? st().skills[id].level | 0 : 0, b.from)); return b; })
      .filter(function (b) { return b.to > b.from && b.to >= 2; })
      .sort(function (a, b) { return b.to - a.to || b.t - a.t; });
    var soon = 0, lim = end + 7 * DAY;
    Object.keys(st().skills).forEach(function (id) {
      var s = st().skills[id];
      if (I.skills[id] && s.level >= 3 && s.nextRetest != null && s.nextRetest < lim) soon++;
    });
    return {
      from: dateKey(from + DAY / 2), to: dateKey(end - DAY / 2), days: days,
      activeDays: cur.activeDays, attempts: cur.attempts, correct: cur.correct, minutes: cur.minutes, skills: skills,
      prev: prev,
      subjects: Object.keys(bySubj).map(function (k) { return bySubj[k]; }).sort(function (a, b) { return b.attempts - a.attempts; }),
      ups: ups, drops: Object.keys(lost).map(function (k) { return lost[k]; }),
      struggle: struggle.sort(function (a, b) { return a.correct / a.attempts - b.correct / b.attempts; }).slice(0, 5),
      retestsSoon: soon
    };
  }

  /* ------------------------------------------------------------------ */
  /* Експорт / импорт / нулиране, хранилище за други модули              */
  /* ------------------------------------------------------------------ */

  // Износ: целият напредък + играта (дял game, ако js/game.js е зареден).
  function exportProgress() {
    var o = st();
    if (K.game && typeof K.game.exportState === "function") {
      try { o = clone(o); o.game = K.game.exportState(); } catch (e) { o = st(); }
    }
    return JSON.stringify(o);
  }
  // Ниво без доказателство (вероятно писано на ръка): „Запознат“ и нагоре, не е изведено от теста за ниво и
  // няма опити, или няма нито един верен отговор, или верните са повече от опитите, или (T05-3) има опити, но
  // историята на отговорите е празна – ядрото записва всеки опит в историята.
  function isUnbacked(s) {
    if (!isObj(s) || !(+s.level >= 2) || s.inferred === true) return false;
    var att = +s.attempts || 0, cor = +s.correct || 0;
    if (!(att > 0) || !(cor > 0) || cor > att) return true;
    return !Array.isArray(s.history) || !s.history.some(function (h) { return isObj(h) && typeof h.correct === "boolean"; });
  }
  // Доклад 8, т. 2: строга проверка на файла с напредък. Друг JSON („Мой учебник“, произволен обект) → ok: false.
  // checkProgressFile(json|obj) → {ok, reason?, skills, points, attempts, empty}
  function checkProgressFile(json) {
    var obj = json;
    if (typeof json === "string") { try { obj = JSON.parse(json); } catch (e) { return { ok: false, reason: "Файлът не е валиден JSON." }; } }
    var bad = { ok: false, reason: "Това не е файл с напредък от „Корен“." };
    if (!isObj(obj) || obj.version !== 1 || typeof obj.format === "string" || "chapters" in obj) return bad;
    // skills е задължително; activity и points — по избор (записи от v0.2 ги нямат), но с верен тип.
    if (!isObj(obj.skills)) return bad;
    if (obj.activity != null && !isObj(obj.activity)) return bad;
    if (obj.points != null && !(typeof obj.points === "number" && isFinite(obj.points))) return bad;
    obj = { skills: obj.skills, activity: obj.activity || {}, points: obj.points || 0 };
    var ids = Object.keys(obj.skills), attempts = 0, unbacked = 0;
    for (var i = 0; i < ids.length; i++) {
      var s = obj.skills[ids[i]];
      if (!/^[a-z][a-z0-9-]*\.[a-z0-9.-]+$/.test(ids[i]) || !isObj(s) || typeof s.level !== "number") return bad;
      attempts += +s.attempts || 0;
      // Тестер 07, т. 1: ниво без нито един опит и без „Тествай ме“ – вероятно е писано на ръка.
      if (isUnbacked(s)) unbacked++;
    }
    var days = Object.keys(obj.activity);
    for (var j = 0; j < days.length; j++) if (!/^\d{4}-\d{2}-\d{2}$/.test(days[j]) || !isObj(obj.activity[days[j]])) return bad;
    return { ok: true, skills: ids.length, points: Math.max(0, Math.round(obj.points)), attempts: attempts, unbacked: unbacked,
      empty: !ids.length && !days.length && !(obj.points > 0) };
  }
  // Има ли сегашният напредък нещо за губене?
  function hasProgress() {
    var S = st();
    return Object.keys(S.skills).length > 0 || Object.keys(S.activity).length > 0 || S.points > 0;
  }
  function importProgress(json) {
    var obj = json;
    if (typeof json === "string") { try { obj = JSON.parse(json); } catch (e) { return false; } }
    if (!checkProgressFile(obj).ok) return false;
    var clean = sanitizeState(obj);
    if (!clean) return false;
    state = clean; save();
    // Дял game: внася се в играта. Ако го няма — играта остава, само се синхронизира с нивата (game.js слуша „imported“).
    if (isObj(obj.game) && K.game && typeof K.game.importState === "function") {
      try { K.game.importState(obj.game); } catch (e) { warn("Играта не се внесе: " + e.message); }
    }
    emit("progress", { imported: true });
    return true;
  }
  // Трие всички ключове koren.* в localStorage (вкл. koren.v1.backup).
  // Ключовете се събират първо и после се трият, за да не се разместват индексите.
  // Остава само чакащото искане за изтриване от „Клас онлайн“ (А-23, js/classroom.js) – без него данните на сървъра не се трият.
  // Също и копията от класове, от които ученикът е излязъл (А-31).
  var KEEP_KEYS = { "koren.class.pending-delete": 1, "koren.class.left": 1 };
  function clearOwnKeys() {
    if (!ls) return;
    var keys = [storageKey() + ".backup"];
    try {
      if (typeof ls.length === "number" && typeof ls.key === "function") {
        for (var i = 0; i < ls.length; i++) {
          var k = ls.key(i);
          if (k && k.indexOf("koren.") === 0 && !KEEP_KEYS[k] && keys.indexOf(k) < 0) keys.push(k);
        }
      }
    } catch (e) { /* няма списък с ключове — трием поне резервното копие */ }
    keys.forEach(function (k) { try { ls.removeItem(k); } catch (e) { /* пропускаме */ } });
  }
  function resetProgress() {
    // При няколко профила се трият само данните на текущия; при един – всички ключове koren.* (както досега).
    if (profs().list.length > 1) { if (ls) profileDataKeys(currentProfile()).forEach(function (k) { try { ls.removeItem(k); } catch (e) { /* пропускаме */ } }); }
    else { clearOwnKeys(); profilesMem = null; }
    forgetSession();
    state = emptyState(); save();
    emit("progress", { reset: true });
  }

  var storage = {
    get: function (key) { var v = st().ext[key]; return v === undefined ? null : clone(v); },
    set: function (key, value) { st().ext[key] = clone(value); save(); },
    isPersistent: function () { return !memoryOnly; }
  };

  /* ------------------------------------------------------------------ */
  /* Клончета (v0.5): именувани части от дървото                        */
  /* ------------------------------------------------------------------ */
  // Видове по реда в интерфейса. auto — правят се сами (ядрото); останалите идват от data/branches.js.
  var BRANCH_KINDS = [
    { id: "all", title: "Цялото дърво", auto: true },
    { id: "subject", title: "Предмети", auto: true },
    { id: "grade", title: "Класове", auto: true },
    { id: "exam", title: "Подготовка за изпити", prefix: "exam." },
    { id: "theme", title: "Междупредметни теми", prefix: "theme." },
    { id: "experience", title: "Преживявания", prefix: "exp" },          // v0.6 (раздел 15.3): exp и exp.<курс>
    { id: "textbook", title: "Учебници", auto: true },
    { id: "standard", title: "Стандарти на МОН", prefix: "std." },
    { id: "package", title: "Пакети знание", prefix: "pkg." }            // най-отдолу: те са много (80)
  ];
  var BRANCH_KIND = {};
  BRANCH_KINDS.forEach(function (k, i) { k.rank = i; BRANCH_KIND[k.id] = k; });
  var BRANCH_FIELDS = { id: 1, kind: 1, title: 1, summary: 1, icon: 1, parent: 1, skills: 1, select: 1, link: 1, note: 1, missing: 1, order: 1 };
  var SELECT_FIELDS = { subjects: 1, grades: 1, units: 1, idPrefix: 1 };
  var BRANCH_ID_RE = /^(pkg|exam|theme|std)(\.[a-z0-9][a-z0-9-]*)+$|^exp(\.[a-z0-9][a-z0-9-]*)*$/;

  var bix = null;   // { sig, list:[...], byId:{}, ids:{ id → [skillId] } }
  function branchSig() {
    var c = content();
    return signature() + "/" + (c.branches || []).length + "/" + (c.textbooks || []).length + "/" + (c.examPapers || []).length;
  }
  function rawBranches() { return (content().branches || []); }

  // Ред в клончето: клас → предмет → ред в програмата (за клончета с няколко предмета).
  function branchCmp(a, b) {
    var I = ix(), sa = I.skills[a], sb = I.skills[b];
    if (!sa || !sb) return 0;
    return (sa.grade || 0) - (sb.grade || 0) || skillCmp(a, b);
  }
  function gradeSet(g) {
    // [от, до] → обхват; число или [n] → един клас; повече от 2 числа → списък.
    if (typeof g === "number") return function (x) { return x === g; };
    if (!Array.isArray(g) || !g.length) return null;
    if (g.length === 2) { var lo = Math.min(g[0], g[1]), hi = Math.max(g[0], g[1]); return function (x) { return x >= lo && x <= hi; }; }
    return function (x) { return g.indexOf(x) >= 0; };
  }
  function arr(x) { return Array.isArray(x) ? x : (typeof x === "string" ? [x] : []); }
  // Правило без нито едно условие не хваща нищо (иначе би хванало цялото дърво по грешка).
  function selectFn(sel) {
    if (!isObj(sel)) return null;
    var subs = arr(sel.subjects), units = arr(sel.units), pre = arr(sel.idPrefix), gs = gradeSet(sel.grades);
    if (!subs.length && !units.length && !pre.length && !gs) return null;
    return function (s) {
      if (subs.length && subs.indexOf(s.subject) < 0) return false;
      if (gs && !gs(s.grade)) return false;
      if (units.length || pre.length) {
        if (units.indexOf(s.unitId) >= 0) return true;
        return pre.some(function (p) { return typeof p === "string" && p && s.id.indexOf(p) === 0; });
      }
      return true;
    };
  }
  function selectsOf(b) { return (Array.isArray(b.select) ? b.select : b.select ? [b.select] : []).map(selectFn).filter(Boolean); }

  function buildBranches() {
    var I = ix(), list = [], byId = {}, ids = {};
    function add(b, skillIds) {
      if (byId[b.id]) return false;
      byId[b.id] = b; list.push(b);
      if (skillIds) ids[b.id] = skillIds;
      return true;
    }
    var allIds = Object.keys(I.skills).sort(branchCmp);
    add({ id: "all", kind: "all", auto: true, title: "Цялото дърво на знанието", icon: "🌳", order: 0,
      summary: "Всички умения от всички предмети и класове." }, allIds);
    var bySubj = {}, byGrade = {};
    allIds.forEach(function (id) {
      var s = I.skills[id];
      (bySubj[s.subject] = bySubj[s.subject] || []).push(id);
      if (s.grade >= 1 && s.grade <= 12) (byGrade[s.grade] = byGrade[s.grade] || []).push(id);
    });
    getSubjects().forEach(function (s) {
      add({ id: "subj." + s.id, kind: "subject", auto: true, subject: s.id, title: s.name || s.id, icon: s.icon || "",
        summary: "Всички умения по „" + (s.name || s.id) + "“.", order: subjRank(s.id) }, bySubj[s.id] || []);
    });
    Object.keys(byGrade).map(Number).sort(function (a, b) { return a - b; }).forEach(function (g) {
      add({ id: "grade." + g, kind: "grade", auto: true, grade: g, title: g + ". клас", icon: "",
        summary: "Всички предмети за " + g + ". клас.", order: g }, byGrade[g]);
    });
    textbooks().forEach(function (tb, i) {
      var p = textbookPath(tb), seen = {}, list2 = [];
      p.chapters.forEach(function (c) { c.skills.forEach(function (id) { if (!seen[id]) { seen[id] = 1; list2.push(id); } }); });
      var id = tb.id.indexOf("tb.") === 0 ? tb.id : "tb." + tb.id;
      add({ id: id, kind: "textbook", auto: true, textbook: tb.id, subject: tb.subject, grade: +tb.grade, title: tb.title || tb.id, icon: "📕",
        summary: [tb.publisher, tb.year].filter(Boolean).join(", "), note: tb.note || "", order: 100 + i }, list2);
    });
    // Записаните клончета (data/branches.js). Повтарящо се id, непознат вид или вид „auto“ се пропуска.
    var reg = [];
    rawBranches().forEach(function (raw, i) {
      if (!isObj(raw) || typeof raw.id !== "string" || !BRANCH_ID_RE.test(raw.id)) return;
      var k = BRANCH_KIND[raw.kind];
      if (!k || k.auto || raw.id.indexOf(k.prefix) !== 0) return;
      var b = {
        id: raw.id, kind: raw.kind, auto: false,
        title: typeof raw.title === "string" && raw.title.trim() ? raw.title.trim() : raw.id,
        summary: typeof raw.summary === "string" ? raw.summary : "",
        icon: typeof raw.icon === "string" ? raw.icon.slice(0, 8) : "",
        parent: typeof raw.parent === "string" ? raw.parent : null,
        note: typeof raw.note === "string" ? raw.note : "",
        missing: typeof raw.missing === "string" ? raw.missing : "",   // какво още няма тук (А-07)
        order: typeof raw.order === "number" && isFinite(raw.order) ? raw.order : 1000 + i
      };
      if (isObj(raw.link) && typeof raw.link.url === "string" && /^https:\/\/[^\s"'<>]+$/.test(raw.link.url)) {
        b.link = { url: raw.link.url, label: typeof raw.link.label === "string" && raw.link.label.trim() ? raw.link.label.trim() : "Документът" };
      }
      // Клонче на истински изпит: за ученика — официалният източник, не бележките за сверка (16.1).
      var pid = b.kind === "exam" ? paperOfBranch(b.id) : null;
      if (pid) {
        var pp = xx().paperById[pid], ps = isObj(pp.source) ? pp.source : {};
        b.paperId = pid;
        b.note = "Източник: " + (plainText(ps.publisher, 200) || "МОН") + (plainText(ps.title, 400) ? ", „" + plainText(ps.title, 400) + "“." : ".") +
          (pp.verified === true ? "" : " " + paperNotice(pp));
      }
      if (!add(b, null)) return;
      var set = {};
      arr(raw.skills).forEach(function (id) { if (typeof id === "string" && I.skills[id]) set[id] = 1; });
      var fns = selectsOf(raw);
      if (fns.length) allIds.forEach(function (id) { var s = I.skills[id]; if (fns.some(function (f) { return f(s); })) set[id] = 1; });
      ids[b.id] = Object.keys(set).sort(branchCmp);
      reg.push(b);
    });
    // Родител: само съществуващо записано клонче, без цикли. Празен родител = обединение на децата.
    reg.forEach(function (b) {
      if (!b.parent) return;
      var p = byId[b.parent];
      if (!p || p.auto || b.parent === b.id) { b.parent = null; return; }
      var seen = {}, cur = b.parent;
      while (cur && !seen[cur]) {
        if (cur === b.id) { b.parent = null; return; }
        seen[cur] = 1;
        cur = byId[cur] && !byId[cur].auto ? byId[cur].parent : null;
      }
    });
    reg.forEach(function (b) { b.children = reg.filter(function (c) { return c.parent === b.id; }).map(function (c) { return c.id; }); });
    function deep(id, guard) {
      if (guard[id]) return [];
      guard[id] = 1;
      var own = ids[id] || [];
      if (own.length) return own;
      var set = {};
      (byId[id].children || []).forEach(function (c) { deep(c, guard).forEach(function (x) { set[x] = 1; }); });
      return Object.keys(set).sort(branchCmp);
    }
    reg.forEach(function (b) { if (!(ids[b.id] || []).length && b.children.length) ids[b.id] = deep(b.id, {}); });
    list.forEach(function (b) { if (!b.children) b.children = []; });
    bix = { sig: branchSig(), list: list, byId: byId, ids: ids };
    return bix;
  }
  function bx() { if (!bix || bix.sig !== branchSig()) buildBranches(); return bix; }

  // „Мой учебник“: всеки свой път е клонче tb.my.<…> (пази се в напредъка, затова не се кешира).
  function customBranches() {
    var C = pathsState().custom, out = [];
    Object.keys(C).sort(function (a, b) { return (C[a].updated || 0) - (C[b].updated || 0); }).forEach(function (cid, i) {
      var p = C[cid], subj = getSubject(p.subject), seen = {}, list = [];
      (p.chapters || []).forEach(function (c) { (c.skills || []).forEach(function (id) { if (!seen[id] && getSkill(id)) { seen[id] = 1; list.push(id); } }); });
      out.push({ b: { id: "tb.my." + cid.replace(/^custom:/, ""), kind: "textbook", auto: true, mine: true, custom: cid, subject: p.subject, grade: p.grade,
        title: p.title || "Мой учебник", icon: "📒", summary: "Мой учебник" + (subj ? " · " + subj.name + ", " + p.grade + ". клас" : ""),
        note: p.note || "", order: 500 + i, children: [] }, ids: list });
    });
    return out;
  }
  function findBranch(id) {
    if (typeof id !== "string") return null;
    var B = bx();
    if (B.byId[id]) return { b: B.byId[id], ids: B.ids[id] || [] };
    if (id.indexOf("tb.my.") === 0) return customBranches().filter(function (x) { return x.b.id === id; })[0] || null;
    return null;
  }
  function pubBranch(b) {
    var o = clone(b);
    o.kindTitle = (BRANCH_KIND[b.kind] || {}).title || b.kind;
    return o;
  }

  // branches({kind?, parent?, subject?}) → [{id, kind, kindTitle, title, summary, icon, parent, children, link, note, order, auto, …}]
  // subject: само клончетата, в които има умения от предмета (без „Цялото дърво“ и класовете).
  function branches(f) {
    f = f || {};
    var all = bx().list.map(function (b) { return { b: b, ids: bx().ids[b.id] || [] }; }).concat(customBranches());
    return all.filter(function (x) {
      if (f.kind && x.b.kind !== f.kind) return false;
      if (f.parent !== undefined && (x.b.parent || null) !== (f.parent || null)) return false;
      if (f.subject) {
        if (x.b.kind === "all" || x.b.kind === "grade") return false;
        var I = ix();
        if (!x.ids.some(function (id) { return I.skills[id] && I.skills[id].subject === f.subject; })) return false;
      }
      if (f.skillId && x.ids.indexOf(f.skillId) < 0) return false;
      return true;
    }).sort(function (a, b) {
      return BRANCH_KIND[a.b.kind].rank - BRANCH_KIND[b.b.kind].rank || a.b.order - b.b.order || (a.b.id < b.b.id ? -1 : 1);
    }).map(function (x) { return pubBranch(x.b); });
  }
  function branch(id) { var x = findBranch(id); return x ? pubBranch(x.b) : null; }
  // branchSkills(id) → [skillId] по реда: клас → предмет → програма (учебник: по главите). Непознато id → [].
  function branchSkills(id) { var x = findBranch(id); return x ? x.ids.slice() : []; }
  // branchMastery(id) → masteryOf (процент като при предмет) + branchId, subjects:[…], grades:[…]
  function branchMastery(id) {
    var x = findBranch(id);
    if (!x) return null;
    var I = ix(), list = x.ids.map(function (k) { return I.skills[k]; }).filter(Boolean);
    var m = masteryOf(list), bs = {}, bg = {};
    list.forEach(function (s) { (bs[s.subject] = bs[s.subject] || []).push(s); (bg[s.grade] = bg[s.grade] || []).push(s); });
    m.branchId = x.b.id;
    m.subjects = Object.keys(bs).sort(function (a, b) { return subjRank(a) - subjRank(b) || (a < b ? -1 : 1); }).map(function (k) {
      var sm = masteryOf(bs[k]);
      return { subject: k, percent: sm.percent, skills: sm.skills, planned: sm.planned, total: sm.total };
    });
    m.grades = Object.keys(bg).map(Number).sort(function (a, b) { return a - b; }).map(function (g) {
      var gm = masteryOf(bg[g]);
      return { grade: g, percent: gm.percent, skills: gm.skills, planned: gm.planned, total: gm.total };
    });
    return m;
  }
  // branchNext(id, limit=3, opts) → [{skillId, reason, kind, branchId}] — учене по клонче:
  // първо започнатото (ниво 1–2), после първото недоказано отключено умение – най-близо до класа
  // (класът на клончето или opts.grade – „Твоят клас“); заключено → първата липсваща предпоставка.
  // Ако пътят води далеч под класа (повече от 1 клас), първо се предлага „Тествай ме“ (kind "placement",
  // skillId null), за да не пращаме ученик от 11. клас към „Числата до 20“.
  function branchNext(id, limit, opts) {
    limit = limit == null ? 3 : limit;
    opts = opts || {};
    var x = findBranch(id);
    if (!x) return [];
    var G = Number(x.b.grade) || Number(opts.grade) || 0;
    var out = [], seen = {}, wantTest = false;
    function gOf(sid) { return Number((getSkill(sid) || {}).grade) || 0; }
    function tooLow(sid, ref) { var g = gOf(sid); return ref > 0 && g > 0 && g < ref - 1; }
    function push(sid, reason, kind) { if (seen[sid] || out.length >= limit) return; seen[sid] = 1; out.push({ skillId: sid, reason: reason, kind: kind, branchId: x.b.id }); }
    function pushTest() {
      if (seen.__test || out.length >= limit) return;
      seen.__test = 1;
      out.push({ skillId: null, reason: "Първо се тествай: „Тествай ме“ ще отключи това, което вече знаеш.", kind: "placement", branchId: x.b.id });
    }
    var prac = x.ids.filter(isPracticable);
    var pos = {};
    prac.forEach(function (sid, i) { pos[sid] = i; });
    if (G) {
      // Най-близо до класа: първо същият клас, после по-долните (най-близкият първо), после по-горните.
      prac = prac.slice().sort(function (a, b) {
        var ga = gOf(a), gb = gOf(b);
        var ka = ga === G ? 0 : ga < G ? 1 + (G - ga) : 100 + (ga - G);
        var kb = gb === G ? 0 : gb < G ? 1 + (G - gb) : 100 + (gb - G);
        return ka - kb || pos[a] - pos[b];
      });
    } else {
      // Без клас: от по-ниския клас към по-високия (иначе тема като „Земята и Космосът“ почва от 8. клас).
      // T04-6: при равен клас първо уменията, на които стъпват повече умения от клончето (основните),
      // а не страничните без предпоставки (напр. „„И“, „или“, „не““ в „НВО 7. клас“).
      var deps = {};
      prac.forEach(function (sid) { prereqsOf(sid).forEach(function (q) { if (q in pos) deps[q] = (deps[q] || 0) + 1; }); });
      prac = prac.slice().sort(function (a, b) { return (gOf(a) || 99) - (gOf(b) || 99) || (deps[b] || 0) - (deps[a] || 0) || pos[a] - pos[b]; });
    }
    prac.filter(function (sid) { var l = levelOf(sid); return l >= 1 && l <= 2 && isUnlocked(sid); })
      .sort(function (a, b) { return (skillState(b).lastPracticed || 0) - (skillState(a).lastPracticed || 0); })
      .slice(0, Math.max(1, Math.floor(limit / 2)))
      .forEach(function (sid) { push(sid, contLabel(sid), begun(sid) ? "continue" : "new"); });
    function firstMissing(sid, depth, guard) {
      if (depth > 30 || guard[sid]) return null;
      guard[sid] = 1;
      var miss = prereqsOf(sid).filter(function (q) { return isPracticable(q) && levelOf(q) < 2; }).sort(branchCmp);
      for (var i = 0; i < miss.length; i++) {
        if (isUnlocked(miss[i])) return miss[i];
        var d = firstMissing(miss[i], depth + 1, guard);
        if (d) return d;
      }
      return null;
    }
    // Първо отключените умения в самото клонче (без такива далеч под класа); после липсващите предпоставки.
    // Умения над класа (opts.grade/класа на клончето) идват последни: първо заключените от класа.
    var locked = [], low = [], high = [], lockedHigh = [];
    for (var i = 0; i < prac.length && out.length < limit; i++) {
      var sid = prac[i];
      if (seen[sid] || levelOf(sid) >= 3) continue;
      if (!isUnlocked(sid)) {
        if (G && gOf(sid) > G) { if (lockedHigh.length < limit) lockedHigh.push(sid); }
        else if (locked.length < limit) locked.push(sid);
        continue;
      }
      if (levelOf(sid) === 0 && tooLow(sid, G)) { low.push(sid); wantTest = true; continue; }
      if (levelOf(sid) === 0 && G && gOf(sid) > G) { high.push(sid); continue; }
      push(sid, levelOf(sid) > 0 ? contLabel(sid) : "Следва в клончето", levelOf(sid) > 0 && begun(sid) ? "continue" : "new");
    }
    locked.forEach(function (sid) {
      if (out.length >= limit) return;
      var m = firstMissing(sid, 0, {});
      if (!m) return;
      if (tooLow(m, G || gOf(sid))) { wantTest = true; low.push(m); return; }
      push(m, "Нужно за „" + ((getSkill(sid) || {}).title || sid) + "“", "prereq");
    });
    if (wantTest) pushTest();
    high.forEach(function (sid) { push(sid, "Напред: от " + gOf(sid) + ". клас", "ahead"); });
    // Клонче изцяло над класа: първо липсващото за заключените умения (иначе ученикът няма откъде да почне).
    if (!out.length) lockedHigh.forEach(function (sid) {
      if (out.length >= limit) return;
      var m = firstMissing(sid, 0, {});
      if (!m) return;
      if (tooLow(m, G)) { pushTest(); return; }
      push(m, "Нужно за „" + ((getSkill(sid) || {}).title || sid) + "“ (" + gOf(sid) + ". клас)", "ahead");
    });
    // Има недоказани умения, но нищо не е предложено: поне тест.
    if (!out.length && prac.some(function (sid) { return levelOf(sid) < 3; })) pushTest();
    // Умения далеч под класа се предлагат само ако няма тест (напр. клонче без клас и без „Твоят клас“).
    if (!wantTest) low.forEach(function (sid) { push(sid, "Преговор от " + gOf(sid) + ". клас", "review"); });
    return out;
  }

  // Проверка на записаните клончета (ползва се от init и от валидатора).
  // → {errors:[{id, msg}], warnings:[{id, msg}]}
  function validateBranches() {
    var errors = [], warnings = [], I = ix(), seen = {}, auto = {};
    function E(id, m) { errors.push({ id: id, msg: m }); }
    function W(id, m) { warnings.push({ id: id, msg: m }); }
    bx().list.forEach(function (b) { if (b.auto) auto[b.id] = 1; });
    var raws = rawBranches();
    raws.forEach(function (b, i) {
      var id = isObj(b) && typeof b.id === "string" ? b.id : "клонче " + (i + 1);
      if (!isObj(b)) return E(id, "клончето трябва да е обект");
      if (typeof b.id !== "string" || !b.id) return E(id, "липсва id");
      if (auto[b.id] || /^(all$|subj\.|grade\.|tb\.)/.test(b.id)) return E(id, "id „" + b.id + "“ е запазено — ядрото прави само клончетата all, subj.*, grade.* и tb.*");
      if (!BRANCH_ID_RE.test(b.id)) E(id, "id трябва да е pkg.<…>, exam.<…>, theme.<…>, std.<…> или exp[.<…>] (латиница, малки букви, цифри, тирета, точки)");
      if (seen[b.id]) E(id, "повтарящо се id");
      seen[b.id] = 1;
      var k = BRANCH_KIND[b.kind];
      if (!k) E(id, "непознат kind „" + b.kind + "“ (позволени: package, exam, theme, standard, experience)");
      else if (k.auto) E(id, "kind „" + b.kind + "“ се прави само от ядрото" + (b.kind === "textbook" ? " (учебник — с KOREN.registerTextbook)" : ""));
      else if (typeof b.id === "string" && b.id.indexOf(k.prefix) !== 0) E(id, "kind „" + b.kind + "“ иска id, което започва с „" + k.prefix + "“");
      Object.keys(b).forEach(function (f) { if (!BRANCH_FIELDS[f]) W(id, "непознато поле „" + f + "“"); });
      if (typeof b.title !== "string" || !b.title.trim()) E(id, "липсва title");
      if (b.summary == null || b.summary === "") W(id, "липсва summary (едно изречение)");
      else if (typeof b.summary !== "string") E(id, "summary трябва да е текст");
      ["title", "summary", "note", "missing"].forEach(function (f) {
        if (typeof b[f] !== "string") return;
        if (/[<>]/.test(b[f])) E(id, f + ": без HTML (обикновен текст)");
        if (/прогноз/i.test(b[f])) E(id, f + ": без „прогноза“ за оценка (раздел 14.2)");
      });
      if (b.icon != null && (typeof b.icon !== "string" || b.icon.length > 8)) W(id, "icon трябва да е един емоджи");
      if (b.order != null && !(typeof b.order === "number" && isFinite(b.order))) E(id, "order трябва да е число");
      if (b.note != null && typeof b.note !== "string") E(id, "note трябва да е текст");
      if (b.skills != null) {
        if (!Array.isArray(b.skills)) E(id, "skills трябва да е масив от id");
        else {
          var dup = {};
          b.skills.forEach(function (sid) {
            if (typeof sid !== "string" || !I.skills[sid]) return E(id, "несъществуващо умение „" + sid + "“");
            if (dup[sid]) W(id, "умението " + sid + " е изброено два пъти");
            dup[sid] = 1;
          });
        }
      }
      if (b.select != null) {
        var sels = Array.isArray(b.select) ? b.select : [b.select];
        if (!sels.length) E(id, "select е празен");
        sels.forEach(function (s, j) {
          var w = sels.length > 1 ? "select[" + j + "]" : "select";
          if (!isObj(s)) return E(id, w + " трябва да е обект");
          Object.keys(s).forEach(function (f) { if (!SELECT_FIELDS[f]) W(id, w + ": непознато поле „" + f + "“ (позволени: subjects, grades, units, idPrefix)"); });
          if (!selectFn(s)) return E(id, w + " е празен — нужно е поне едно от subjects, grades, units, idPrefix");
          arr(s.subjects).forEach(function (x) { if (!I.subjects[x]) E(id, w + ": непознат предмет „" + x + "“"); });
          arr(s.units).forEach(function (x) { if (!I.units[x]) E(id, w + ": непознат раздел „" + x + "“"); });
          if (s.grades != null) {
            var gs = typeof s.grades === "number" ? [s.grades] : s.grades;
            if (!Array.isArray(gs) || !gs.length || gs.some(function (g) { return !(g >= 1 && g <= 12 && g % 1 === 0); })) E(id, w + ": grades трябва да е [от, до] или списък от класове 1–12");
          }
          arr(s.idPrefix).forEach(function (p) {
            if (typeof p !== "string" || !p) return E(id, w + ": празен idPrefix");
            if (!Object.keys(I.skills).some(function (x) { return x.indexOf(p) === 0; })) E(id, w + ": idPrefix „" + p + "“ не хваща нито едно умение");
          });
          var f = selectFn(s), n = 0;
          if (f) Object.keys(I.skills).forEach(function (x) { if (f(I.skills[x])) n++; });
          if (f && !n) E(id, w + " не хваща нито едно умение");
        });
      }
      if (b.link != null) {
        if (!isObj(b.link) || typeof b.link.url !== "string") E(id, "link трябва да е { url, label }");
        else {
          if (!/^https:\/\/[^\s"'<>]+$/.test(b.link.url)) E(id, "link.url трябва да е https:// адрес");
          if (typeof b.link.label !== "string" || !b.link.label.trim()) W(id, "липсва link.label");
        }
      }
      if (b.kind === "standard" && !b.link) W(id, "стандартът няма link към документа");
      if (b.parent != null && typeof b.parent !== "string") E(id, "parent трябва да е id на клонче");
    });
    // Родители, цикли и празни клончета — по вече построения индекс.
    var B = bx();
    raws.forEach(function (b) {
      if (!isObj(b) || typeof b.id !== "string" || !B.byId[b.id] || B.byId[b.id].auto) return;
      if (typeof b.parent === "string") {
        var p = B.byId[b.parent];
        if (!p) E(b.id, "непознат parent „" + b.parent + "“");
        else if (p.auto) E(b.id, "parent трябва да е клонче от data/branches.js");
        else if (B.byId[b.id].parent === null) E(b.id, "цикъл в parent");
      }
      if (b.skills == null && b.select == null && !B.byId[b.id].children.length) E(b.id, "клончето няма skills, select или под-клончета");
      else if (!(B.ids[b.id] || []).length) E(b.id, "клончето е празно — няма нито едно умение");
    });
    return { errors: errors, warnings: warnings };
  }

  /* ------------------------------------------------------------------ */
  /* v0.6: истински изпити, видеа и статии, 3D преживявания, тест за    */
  /* напредъка (спецификация, раздели 15 и 16)                          */
  /* ------------------------------------------------------------------ */

  var EXAM_TITLES = { nvo4: "НВО 4. клас", nvo7: "НВО 7. клас", nvo10: "НВО 10. клас", dzi: "ДЗИ (матура)", olymp: "Олимпиада" };
  var EXAM_ORDER = ["nvo4", "nvo7", "nvo10", "dzi", "olymp"];
  var RES_SRC_RANK = { "khan-bg": 0, "khan-en": 1, "wikipedia-bg": 2, "wikipedia-en": 3, "other": 4 };
  var RES_SRC_TITLE = { "khan-bg": "Кан Академия", "khan-en": "Khan Academy (на английски)", "wikipedia-bg": "Уикипедия",
    "wikipedia-en": "Wikipedia (на английски)", "other": "Друг източник" };
  var RES_TYPES = { video: "Видео", article: "Статия", exercise: "Упражнение" };
  var XP_APPS = { chp: "Човекът и природата в 3D", history: "История в 3D" };
  // Нито един изпит не е сверен с файла на сайта на МОН (mon.bg не се отваря от средата на строителите).
  // verified=true значи: сверен с две независими копия (рояк тестери, доклад 09, т. 1).
  var UNVERIFIED_NOTE = "Текстът е от едно копие на изпита. Не е сверен с второ копие и с файла на МОН.";
  var VERIFIED_NOTE = "Текстът е сверен с две различни копия на изпита, но още не и с файла на сайта на МОН.";
  // А-27: два сайта с един и същ файл не са две независими копия.
  var SAME_COPY_NOTE = "Два сайта публикуват един и същ файл на изпита. Текстът тук е по него. Още не е сверен с файла на сайта на МОН.";
  function paperNotice(p) { return p.verified === true ? VERIFIED_NOTE : p.sameCopy === true ? SAME_COPY_NOTE : UNVERIFIED_NOTE; }
  // Номерата на липсващите задачи (между 1 и последната тук). Изпитът може да има и задачи след нея.
  // Липсващи задачи: номера (5, 6) и подточки с буква (T01-3: има 25А и 25В → липсва „25Б“).
  var SUB_LETTERS = { cyr: "АБВГДЕЖЗИ", lat: "ABCDEFGHI" };
  function taskGaps(tasks) {
    var have = {}, max = 0, subs = {};
    tasks.forEach(function (t) {
      var m = /^(\d+)\s*([А-ИA-I])?\)?$/i.exec(String(t.n).trim());
      if (!m) { var m0 = /^(\d+)/.exec(String(t.n)); if (m0) { have[+m0[1]] = 1; max = Math.max(max, +m0[1]); } return; }
      var k = +m[1]; have[k] = 1; if (k > max) max = k;
      if (m[2]) (subs[k] = subs[k] || []).push(m[2].toUpperCase());
    });
    var gaps = [];
    for (var i = 1; i <= max; i++) {
      if (!have[i]) { gaps.push(i); continue; }
      var L = subs[i];
      if (!L) continue;
      var abc = SUB_LETTERS.cyr.indexOf(L[0]) >= 0 ? SUB_LETTERS.cyr : SUB_LETTERS.lat;
      var top = Math.max.apply(null, L.map(function (x) { return abc.indexOf(x); }));
      for (var j = 0; j < top; j++) if (L.indexOf(abc.charAt(j)) < 0) gaps.push(i + abc.charAt(j));
    }
    return { gaps: gaps, last: max };
  }
  var HTTPS_RE = /^https:\/\/[^\s"'<>]+$/;
  var REL_APP_RE = /^\.\.\/(chp|history)\/[^\s"'<>]*$/;
  // Адрес за връзка: https или относителен към ../chp/ и ../history/ (15.5). Друго → "".
  function okUrl(u, allowRel) {
    if (typeof u !== "string") return "";
    if (HTTPS_RE.test(u)) return u;
    if (allowRel !== false && REL_APP_RE.test(u)) return u;
    return "";
  }
  function plainText(s, max) { return typeof s === "string" ? s.replace(/[\u0000-\u001f]/g, " ").replace(/<[^>]*>/g, "").trim().slice(0, max || 300) : ""; }

  var xix = null;   // { sig, papers:[...], paperById:{}, res:{skillId → [...]}, xps:[...], xpById:{}, xpBySkill:{} }
  function extraSig() {
    var c = content();
    return signature() + "|" + (c.examPapers || []).length + "|" + (c.resources || []).length + "|" + (c.experiences || []).length;
  }
  function buildExtras() {
    var c = content(), I = ix();
    var papers = [], paperById = {};
    (c.examPapers || []).forEach(function (p) {
      if (!isObj(p) || typeof p.id !== "string" || paperById[p.id] || !Array.isArray(p.tasks)) return;
      paperById[p.id] = p; papers.push(p);
    });
    papers.sort(function (a, b) {
      var ea = EXAM_ORDER.indexOf(a.exam), eb = EXAM_ORDER.indexOf(b.exam);
      return (ea < 0 ? 99 : ea) - (eb < 0 ? 99 : eb) || subjRank(a.subject) - subjRank(b.subject) || (+b.year || 0) - (+a.year || 0) || (a.id < b.id ? -1 : 1);
    });
    var res = {};
    (c.resources || []).forEach(function (map) {
      if (!isObj(map)) return;
      Object.keys(map).forEach(function (sid) {
        if (!Array.isArray(map[sid])) return;
        var list = res[sid] = res[sid] || [];
        map[sid].forEach(function (r, i) {
          if (!isObj(r)) return;
          var url = okUrl(r.url), title = plainText(r.title, 160);
          if (!url || !title || list.some(function (x) { return x.url === url; })) return;
          var src = RES_SRC_RANK.hasOwnProperty(r.src) ? r.src : "other";
          list.push({ type: RES_TYPES[r.type] ? r.type : "article", src: src, lang: r.lang === "en" ? "en" : "bg", title: title, url: url,
            typeTitle: RES_TYPES[r.type] || "Статия", srcTitle: RES_SRC_TITLE[src], _i: list.length + i / 1000 });
        });
      });
    });
    Object.keys(res).forEach(function (sid) {
      res[sid].sort(function (a, b) { return RES_SRC_RANK[a.src] - RES_SRC_RANK[b.src] || a._i - b._i; });
      res[sid].forEach(function (x) { delete x._i; });
    });
    var xps = [], xpById = {}, xpBySkill = {};
    (c.experiences || []).forEach(function (x) {
      if (!isObj(x) || typeof x.id !== "string" || xpById[x.id]) return;
      var url = okUrl(x.url);
      if (!url) return;
      var o = { id: x.id, title: plainText(x.title, 160) || x.id, summary: plainText(x.summary, 400), app: XP_APPS[x.app] ? x.app : "other",
        appTitle: XP_APPS[x.app] || "3D преживяване", grade: +x.grade || null, url: url, vrUrl: okUrl(x.vrUrl) || null,
        note: plainText(x.note, 300), skills: (Array.isArray(x.skills) ? x.skills : []).filter(function (s) { return typeof s === "string" && I.skills[s]; }) };
      xpById[o.id] = o; xps.push(o);
      o.skills.forEach(function (s) { (xpBySkill[s] = xpBySkill[s] || []).push(o); });
    });
    xix = { sig: extraSig(), papers: papers, paperById: paperById, res: res, xps: xps, xpById: xpById, xpBySkill: xpBySkill };
    return xix;
  }
  function xx() { if (!xix || xix.sig !== extraSig()) buildExtras(); return xix; }

  /* ---------- Истински изпити (16.1) ---------- */
  // Документът за ученика: официалният адрес, после страницата на МОН, после копието (огледалото).
  function paperDoc(p) {
    var s = isObj(p.source) ? p.source : {};
    var MON = /^https:\/\/(www\.)?mon\.bg\//;
    if (okUrl(s.url, false) && MON.test(s.url)) return { url: s.url, label: "Изпитът (PDF)", official: true };
    if (okUrl(s.page, false) && MON.test(s.page)) return { url: s.page, label: "Изпитите на сайта на МОН", official: true };
    // Към ученика водим само към сайта на МОН. Копията (огледалата) са само за сверка от учители.
    var u = okUrl(p.url, false);
    if (!u || !MON.test(u)) return null;
    return { url: u, label: "Изпитът (PDF)", official: true };
  }
  function paperBranchId(p) { return "exam.real." + p.exam + "." + p.subject + "." + p.year; }
  function taskPoints(t) { var v = +t.points; return isFinite(v) && v > 0 ? v : 1; }
  function usableTask(t) { return isObj(t) && isObj(t.exercise) && !validateExercise(t.exercise).length; }
  // Публичен вид: без огледалата (mirrors) и без бележките за сверка (note) — те са за учители и строители.
  function pubPaper(p, withTasks) {
    var s = isObj(p.source) ? p.source : {}, subj = getSubject(p.subject);
    var tasks = p.tasks.filter(usableTask);
    var o = {
      id: p.id, exam: p.exam, examTitle: EXAM_TITLES[p.exam] || String(p.exam || ""), subject: p.subject, subjectName: subj ? subj.name : p.subject,
      grade: +p.grade || null, year: +p.year || null, session: plainText(p.session, 200), title: plainText(p.title, 300) || p.id,
      source: { publisher: plainText(s.publisher, 200), title: plainText(s.title, 400) },
      doc: paperDoc(p), verified: p.verified === true, notice: paperNotice(p),
      missing: taskGaps(tasks).gaps, lastTask: taskGaps(tasks).last,
      // T04-5: задачите по номер („17А“ и „17Б“ са една задача 17) – за текста „Тук са N задачи“.
      numberCount: Object.keys(tasks.reduce(function (o, t) { var m = /^(\d+)/.exec(String(t.n).trim()); o[m ? m[1] : String(t.n)] = 1; return o; }, {})).length,
      noLesson: tasks.filter(function (t) { return !t.skill || !getSkill(t.skill); }).map(function (t) { return String(t.n); }),   // Г-13
      taskCount: tasks.length, maxPoints: tasks.reduce(function (a, t) { return a + taskPoints(t); }, 0),
      branchId: paperBranchId(p), result: st().exams[p.id] ? clone(st().exams[p.id]) : null,
      officialMaxPoints: +p.officialMaxPoints > 0 ? +p.officialMaxPoints : null,
      // А-10: всички пропуснати задачи с причината и точките (от data/exams.js).
      omitted: (Array.isArray(p.omitted) ? p.omitted : []).map(function (x) { return { n: String(x[0]), why: String(x[1]), points: +x[2] || 0 }; }),
      partMinutes: Array.isArray(p.partMinutes) ? p.partMinutes.slice() : null, open: examOpen(p.id)
    };
    if (withTasks) o.tasks = tasks.map(function (t) {
      return { n: String(t.n), skillId: typeof t.skill === "string" && getSkill(t.skill) ? t.skill : null, points: taskPoints(t), exercise: clone(t.exercise) };
    });
    return o;
  }
  // examPapers({exam?, subject?, grade?}) → [публичен изпит] по реда: изпит → предмет → най-новата година първа.
  function examPapers(f) {
    f = f || {};
    return xx().papers.filter(function (p) {
      return (!f.exam || p.exam === f.exam) && (!f.subject || p.subject === f.subject) && (!f.grade || +p.grade === +f.grade);
    }).map(function (p) { return pubPaper(p, false); });
  }
  function examPaper(id) { var p = xx().paperById[id]; return p ? pubPaper(p, true) : null; }
  function paperOfBranch(branchId) {
    var m = /^exam\.real\.([a-z0-9]+)\.([a-z0-9-]+)\.(\d{4})$/.exec(String(branchId || ""));
    if (!m) return null;
    var p = xx().paperById["paper." + m[1] + "." + m[2] + "." + m[3]];
    return p ? p.id : null;
  }
  function examsOpen() { var S = st(); if (!isObj(S.examsOpen)) S.examsOpen = {}; return S.examsOpen; }
  function examAnswers(session) {
    return session.answers.map(function (a) {
      var o = { u: cleanAnswer(a.userAnswer) };
      if (a.usedHint) o.h = 1;
      if (a.timeMs > 0) o.t = Math.round(a.timeMs);
      return o;
    });
  }
  // examOpen(paperId?) → {paperId, done, total, at, mode} за започнат и недовършен изпит, иначе null.
  // Без paperId → списък на всички, най-новият първи.
  function examOpen(paperId) {
    if (paperId == null) return Object.keys(examsOpen()).map(examOpen).filter(Boolean).sort(function (a, b) { return b.at - a.at; });
    var x = examsOpen()[paperId], p = xx().paperById[paperId];
    if (!x || !p || now() - x.at > EXAM_KEEP_DAYS * DAY || x.at > now() + DAY) return null;
    var total = p.tasks.filter(usableTask).length;
    var done = x.draft ? Object.keys(x.draft).filter(function (k) { return +k < total && !isEmptyAnswer(x.draft[k]); }).length : x.a.length;
    if (!done || x.a.length > total) return null;
    return { paperId: paperId, done: done, total: total, at: x.at, mode: x.mode };
  }
  // resumeExam(paperId) → сесията, продължена от записаните отговори (проверени наново по ключа), или null.
  function resumeExam(paperId) {
    var o = examOpen(paperId), x = examsOpen()[paperId];
    if (!o) return null;
    var ses = startExam(paperId, { mode: x.mode });
    if (!ses) return null;
    ses.repeat = x.repeat === true;
    ses.startedAt = ses.savedAt = x.at;
    fillExam(ses, x.a);
    if (x.draft) { ses.draft = clone(x.draft); ses.draftCur = Math.min(x.cur || 0, ses.items.length - 1); ses.draftMs = x.ms || 0; }
    return ses;
  }
  function fillExam(ses, a) {
    a.slice(0, ses.items.length).forEach(function (r, i) {
      var it = ses.items[i];
      ses.answers.push({ skillId: it.skillId, n: it.n, correct: checkAnswer(it.exercise, r.u).correct, usedHint: !!r.h, timeMs: r.t || 0, userAnswer: r.u, empty: isEmptyAnswer(r.u) });
    });
    ses.index = ses.answers.length;
  }
  // Режим „като на изпита“: чернова на отговорите до предаването. {номер на задача от 0: отговор}, cur – къде е, ms – изминало време.
  function saveExamDraft(session, draft, cur, ms) {
    if (!session || session.kind !== "exam" || session.finished) return false;
    session.savedAt = now();
    examsOpen()[session.paperId] = { at: session.savedAt, mode: "real", ms: Math.max(0, Math.round(+ms || 0)), repeat: !!session.repeat, a: [],
      cur: Math.max(0, Math.floor(+cur || 0)), draft: clone(draft || {}) };
    save();
    return true;
  }
  // Г-18: същият изпит в друг раздел. examSync(session) → null, ако никой друг не го е пипал, иначе:
  //   {type:"newer", draft, ms, done}  – другият раздел има по-нови отговори (session.savedAt вече сочи техния запис);
  //   {type:"mode"}                    – там изпитът е започнат наново в другия режим;
  //   {type:"closed", submitted}       – там е предаден (submitted) или отговорите са изтрити.
  function examSync(session) {
    if (!session || session.kind !== "exam" || session.finished) return null;
    pull();
    var x = examsOpen()[session.paperId], rec = st().exams[session.paperId];
    if (!x) {
      var submitted = !!rec && rec.at >= (session.savedAt || session.startedAt);
      return session.savedAt || submitted ? { type: "closed", submitted: submitted } : null;
    }
    if (x.at === session.savedAt) return null;
    if (session.mode === "real" && x.mode === "real" && !x.draft && x.a.length) return null; // предава се в момента
    session.savedAt = x.at;
    if (x.mode !== session.mode) return { type: "mode" };
    return { type: "newer", draft: clone(x.draft || {}), ms: x.ms || 0, done: x.draft ? Object.keys(x.draft).length : x.a.length };
  }
  function dropExam(paperId) { if (examsOpen()[paperId]) { delete examsOpen()[paperId]; save(); return true; } return false; }
  // examLast(paperId) → последният завършен опит {at, mode, ms, correct, total, points, maxPoints, tasks:[… + given, exercise]} или null.
  function examLast(paperId) {
    var rec = st().exams[paperId], x = rec && rec.lastTry;
    if (!x) return null;
    var ses = startExam(paperId);
    if (!ses || x.a.length > ses.items.length) return null;
    fillExam(ses, x.a);
    var tasks = examTasks(ses);
    return { paperId: paperId, at: x.at, mode: x.mode, ms: x.ms, correct: tasks.filter(function (t) { return t.correct; }).length, total: tasks.length,
      answered: ses.answers.length, examPoints: sumPts(tasks, true), maxPoints: sumPts(tasks, false), tasks: tasks, session: ses };
  }
  function sumPts(tasks, onlyOk) { return Math.round(100 * tasks.reduce(function (a, t) { return a + (!onlyOk || t.correct ? t.points : 0); }, 0)) / 100; }
  function examTasks(session) {
    return session.items.map(function (it, i) {
      var a = session.answers[i];
      return { n: it.n, skillId: it.skillId, points: it.points, answered: !!a, correct: !!(a && a.correct), empty: a ? !!a.empty : true,
        usedHint: !!(a && a.usedHint), expected: checkAnswer(it.exercise, null).expected };
    });
  }
  // Сесия „изпит“: задачите дословно и по реда в изпита, с официалния отговор. Нивата не се пипат.
  function startExam(paperId, opts) {
    var p = xx().paperById[paperId];
    if (!p) { warn("startExam: непознат изпит " + paperId); return null; }
    var seed = (opts && opts.seed) || freshSeed();
    var items = p.tasks.filter(usableTask).map(function (t) {
      var ex = clone(t.exercise);
      ex._source = "exam";
      return { skillId: typeof t.skill === "string" && getSkill(t.skill) ? t.skill : null, exercise: ex, n: String(t.n), points: taskPoints(t) };
    });
    // T05-1: изпит, чийто ключ вече е бил показан (решаван или започнат преди), не дава ✦ и не брои задачи за наградата.
    var seenX = !!st().exams[p.id] || (st().examsSeen || []).indexOf(p.id) >= 0;
    var ses = newSession("exam", { paperId: p.id, exam: p.exam, title: plainText(p.title, 300), repeat: seenX, mode: opts && opts.mode === "real" ? "real" : "learn" }, items, seed);
    if (ses && examsOpen()[p.id]) ses.savedAt = examsOpen()[p.id].at;
    return ses;
  }
  function finishExam(session) {
    var tasks = examTasks(session);
    var correct = tasks.filter(function (t) { return t.correct; }).length, total = session.items.length;
    var pts = tasks.reduce(function (a, t) { return a + (t.correct ? t.points : 0); }, 0);
    var maxPts = tasks.reduce(function (a, t) { return a + t.points; }, 0);
    var reported = session.answers.reduce(function (a, x) { return a + (x.timeMs || 0); }, 0);
    if (!reported && session.answers.length) addActivity(0, 0, now() - session.startedAt);
    var E0 = st().exams[session.paperId], first = !E0;
    var rec = E0 || { best: 0, bestPoints: 0, total: total, maxPoints: maxPts, last: 0, lastPoints: 0, at: 0, times: 0 };
    rec.best = Math.max(rec.best, correct); rec.bestPoints = Math.max(rec.bestPoints, pts);
    rec.total = total; rec.maxPoints = maxPts; rec.last = correct; rec.lastPoints = pts; rec.at = now(); rec.times = (rec.times || 0) + 1;
    var spent = +session.spentMs > 0 ? +session.spentMs : reported;
    rec.lastTry = { at: now(), mode: session.mode === "real" ? "real" : "learn", ms: Math.round(spent), a: examAnswers(session) };
    delete examsOpen()[session.paperId];
    st().exams[session.paperId] = rec;
    session.finished = true;
    session.result = {
      kind: "exam", paperId: session.paperId, score: total ? Math.round(100 * correct / total) : 0,
      correct: correct, total: total, answered: session.answers.length,
      examPoints: Math.round(pts * 100) / 100, maxPoints: Math.round(maxPts * 100) / 100, first: first, best: rec.best, repeat: !!session.repeat, mode: rec.lastTry.mode, ms: rec.lastTry.ms,
      tasks: tasks, points: 0, changes: [], attempted: [], unlocked: []
    };
    save();
    emit("progress", { session: session.id, finished: true, exam: session.paperId });
    if (session.answers.length) {
      var nonEmpty = session.answers.filter(function (a) { return !a.empty; }).length;
      session.result.game = gameEvent("exam-paper-done", { paperId: session.paperId, correct: correct, total: total, exam: session.exam, answered: nonEmpty, repeat: !!session.repeat });
    }
    return session.result;
  }

  /* ---------- Видеа и статии (15.2) ---------- */
  // resourcesFor(skillId, limit?) → [{type, typeTitle, src, srcTitle, lang, title, url}] по реда на предпочитане:
  // Кан Академия (бг) → Кан Академия (en) → Уикипедия (бг) → Уикипедия (en) → друг източник.
  function resourcesFor(skillId, limit) {
    var list = xx().res[skillId] || [];
    // T07-2, T07-12: за 1.–4. клас без Уикипедия – статиите там са писани за възрастни.
    var sk = getSkill(skillId);
    if (sk && +sk.grade > 0 && +sk.grade <= 4) list = list.filter(function (r) { return !/^wikipedia/.test(r.src); });
    return clone(limit > 0 ? list.slice(0, limit) : list);
  }

  /* ---------- 3D преживявания (15.3) ---------- */
  function experiences(f) {
    f = f || {};
    return clone(xx().xps.filter(function (x) { return !f.app || x.app === f.app; }));
  }
  function experience(id) { var x = xx().xpById[id]; return x ? clone(x) : null; }
  // experiencesFor(skillId) → преживяванията на умението; първо тези от същия клас.
  function experiencesFor(skillId) {
    var sk = getSkill(skillId), g = sk ? +sk.grade || 0 : 0;
    var list = (xx().xpBySkill[skillId] || []).slice();
    list.sort(function (a, b) { return Math.abs((a.grade || g) - g) - Math.abs((b.grade || g) - g); });
    return clone(list);
  }
  // openExperience(id) → {url, vrUrl, game} — UI го вика при отваряне; играта получава „experience-opened“.
  function openExperience(id, opts) {
    var x = xx().xpById[id];
    if (!x) return null;
    var g = gameEvent("experience-opened", { id: x.id, app: x.app });
    return { id: x.id, url: opts && opts.vr && x.vrUrl ? x.vrUrl : x.url, vrUrl: x.vrUrl, game: g };
  }

  /* ---------- Тест за напредъка (15.4) ---------- */
  var CHECKUP = { sizes: [10, 20, 30, 50], max: 100, min: 1 };
  function levelsSnapshot() {
    var out = {}, S = st().skills;
    Object.keys(S).forEach(function (id) { if (S[id] && S[id].level > 0) out[id] = S[id].level; });
    return out;
  }
  // checkupScope(branchIds) → [skillId] — уменията с упражнения от всички избрани клончета (обединение).
  function checkupScope(brs) {
    var seen = {}, out = [];
    arr(brs).forEach(function (b) {
      branchSkills(b).forEach(function (id) { if (!seen[id] && isPracticable(id)) { seen[id] = 1; out.push(id); } });
    });
    return out;
  }
  // startCheckup({n, branches:[id…]}) → сесия {kind:"checkup"}: случайни умения от клончетата, по една задача на умение,
  // докато станат n. Пази снимка на нивата преди теста (session.snapshot).
  function startCheckup(o, opts) {
    o = o || {};
    var seed = (opts && opts.seed) || freshSeed(), rng = makeRng(seed);
    var n = Math.floor(+o.n);
    if (!(n >= CHECKUP.min)) n = 20;
    n = Math.min(n, CHECKUP.max);
    var brs = arr(o.branches).filter(function (b) { return typeof b === "string" && findBranch(b); });
    var ids = shuffle(checkupScope(brs), rng), used = {}, items = [];
    for (var i = 0; i < ids.length && items.length < n; i++) items = items.concat(pickExercises(ids[i], 1, rng, used));
    return newSession("checkup", { branches: brs, requested: n, snapshot: levelsSnapshot(), points: 0 }, items, seed);
  }
  // Верен отговор (без подсказка): +1 ниво („Не е започнато“ и „Опитано“ → „Запознат“). Грешен: −1 ниво (не под „Опитано“).
  // Верен с подсказка: без промяна. Енергийни точки — само за задачи, нерешавани в предишен тест; без точки за ново ниво.
  // Г-03: „Владее“ и „Усвоено“ – само с отворен отговор или с верен отговор и в друг ден (provenBy);
  // при под 40 % верни нищо не се вдига и няма ✦ (last.low). held – верни умения, чието ниво остана същото.
  function finishCheckup(session) {
    var changes = [], attempted = [], up = 0, down = 0, held = 0, seen = {};
    var good = session.answers.filter(function (a) { return a.correct && !a.usedHint; }).length;
    var low = session.items.length > 0 && good / session.items.length < LOW_SCORE;
    var guessOf = {};
    session.items.forEach(function (it) { guessOf[it.skillId] = guessProb(it.exercise); });
    session.answers.forEach(function (a) {
      var id = a.skillId;
      if (seen[id]) return;
      seen[id] = 1;
      var s = skillState(id, true), old = s.level, lv;
      if (a.correct && !a.usedHint) {
        lv = old <= 1 ? 2 : Math.min(4, old + 1);
        if (low) lv = Math.max(old, 1);
        else if (lv > old && lv >= 3 && !provenBy(s, guessOf[id])) { lv = old; held++; }
      }
      else if (!a.correct) lv = old <= 1 ? 1 : old - 1;
      else lv = Math.max(old, 1);
      s.level = lv; s.inferred = false;
      if (lv > old && lv >= 2) {
        if (lv >= 3) { setRetest(s, old >= 3 ? (s.retestStep || 0) + 1 : 0); s.streak = (s.streak || 0) + 1; }
        else scheduleSuccess(s);
      } else if (lv < old) {
        if (lv >= 3) setRetest(s, 0);
        else {
          if (old >= 3) clearRetest(s);
          s.streak = 0;
          s.nextReview = lv >= 2 ? dayStart(now() + INTERVALS[0] * DAY) : null;
        }
        logDrop(id, old, lv, "checkup");
      }
      if (lv > old) logUp(id, old, lv, "checkup");
      if (lv === old) return;
      if (old === 0 && lv === 1) { attempted.push(id); return; }
      changes.push({ skillId: id, oldLevel: old, newLevel: lv, pointsDelta: 0 });
      if (lv > old) up++; else down++;
    });
    var correct = session.answers.filter(function (a) { return a.correct; }).length;
    var reported = session.answers.reduce(function (a, x) { return a + (x.timeMs || 0); }, 0);
    if (!reported && session.answers.length) addActivity(0, 0, now() - session.startedAt);
    var last = {
      at: now(), branches: (session.branches || []).slice(0, 60), requested: session.requested || session.items.length,
      total: session.items.length, answered: session.answers.length, correct: correct, up: up, down: down, low: low, held: held,
      before: session.snapshot || {},
      changes: changes.map(function (c) { return { skillId: c.skillId, from: c.oldLevel, to: c.newLevel }; })
        .concat(attempted.map(function (id) { return { skillId: id, from: 0, to: 1 }; }))
    };
    if (session.answers.length) checkupState().last = last;
    session.finished = true;
    session.result = {
      kind: "checkup", score: session.items.length ? Math.round(100 * correct / session.items.length) : 0,
      correct: correct, total: session.items.length, answered: session.answers.length,
      points: session.points || 0, changes: changes, attempted: attempted, unlocked: [], up: up, down: down, low: low, held: held
    };
    save();
    changes.forEach(function (c) { if (c.newLevel > c.oldLevel) emit("levelup", c); });
    emit("progress", { session: session.id, finished: true, checkup: true });
    if (session.answers.length) {
      session.result.game = gameEvent("checkup-done", { total: session.answers.length, correct: correct, up: up, down: down, low: low,
        earned: low ? 0 : Math.min(session.earned || 0, correct),
        answered: session.answers.filter(function (a) { return !a.empty; }).length });
    }
    return session.result;
  }
  // checkupLast() → последният тест: {at, branches, requested, total, answered, correct, up, down, changes:[{skillId, from, to}]}
  function checkupLast() {
    var L = checkupState().last;
    if (!L) return null;
    var o = clone(L); delete o.before;
    return o;
  }
  function pctOf(pts, n) { return n ? 100 * pts / (n * LEVELS[LEVELS.length - 1].points) : 0; }
  function round1(x) { return Math.round(x * 10) / 10; }
  // checkupChange() → промяната от последния тест спрямо снимката преди него (за „Моят напредък“ в режим „промяна“):
  // {at, …checkupLast, subjects:[{subject, before, after, delta, dir}], cells:[{subject, grade, skills, before, after, delta, dir}]}
  // before/after — процент (като при предмета: точки по нивата), delta — разлика с един знак след запетаята, dir — 1, −1 или 0.
  function checkupChange() {
    var L = checkupState().last;
    if (!L) return null;
    var before = L.before || {}, after = {};
    Object.keys(before).forEach(function (id) { after[id] = before[id]; });
    L.changes.forEach(function (c) { after[c.skillId] = c.to; });
    var I = ix(), cells = {}, subs = {};
    Object.keys(I.skills).forEach(function (id) {
      if (!isPracticable(id)) return;
      var s = I.skills[id], key = s.subject + "|" + s.grade;
      var b = LEVELS[before[id] || 0].points, a = LEVELS[after[id] || 0].points;
      var c = cells[key] || (cells[key] = { subject: s.subject, grade: s.grade, skills: 0, b: 0, a: 0, up: 0, down: 0 });
      var t = subs[s.subject] || (subs[s.subject] = { subject: s.subject, skills: 0, b: 0, a: 0, up: 0, down: 0 });
      c.skills++; c.b += b; c.a += a; t.skills++; t.b += b; t.a += a;
      if (a !== b) { var u = a > b ? "up" : "down"; c[u]++; t[u]++; }
    });
    function fin(x) {
      var b = pctOf(x.b, x.skills), a = pctOf(x.a, x.skills), d = round1(a - b);
      var o = { subject: x.subject, skills: x.skills, before: Math.round(b), after: Math.round(a), delta: d, dir: d > 0 ? 1 : d < 0 ? -1 : 0, up: x.up, down: x.down };
      if (x.grade != null) o.grade = x.grade;
      return o;
    }
    var out = checkupLast();
    out.subjects = Object.keys(subs).sort(function (a, b) { return subjRank(a) - subjRank(b) || (a < b ? -1 : 1); }).map(function (k) { return fin(subs[k]); });
    out.cells = Object.keys(cells).map(function (k) { return fin(cells[k]); })
      .sort(function (a, b) { return subjRank(a.subject) - subjRank(b.subject) || (a.subject < b.subject ? -1 : 1) || (a.grade || 0) - (b.grade || 0); });
    return out;
  }

  /* ---------- Проверка на данните от v0.6 (за init и валидатора) ---------- */
  // validateExtras() → {errors:[{where, id, msg}], warnings:[…]}; where: "exams" | "resources" | "experiences"
  function validateExtras() {
    var errors = [], warnings = [], I = ix(), c = content();
    function E(w, id, m) { errors.push({ where: w, id: id, msg: m }); }
    function W(w, id, m) { warnings.push({ where: w, id: id, msg: m }); }
    // Изпити
    var seenP = {};
    (c.examPapers || []).forEach(function (p, i) {
      var id = isObj(p) && typeof p.id === "string" ? p.id : "изпит " + (i + 1);
      if (!isObj(p)) return E("exams", id, "изпитът трябва да е обект");
      if (!/^paper\.[a-z0-9]+\.[a-z0-9-]+\.\d{4}$/.test(p.id || "")) E("exams", id, "id трябва да е paper.<изпит>.<предмет>.<година>");
      if (seenP[p.id]) E("exams", id, "повтарящо се id");
      seenP[p.id] = 1;
      if (!EXAM_TITLES[p.exam]) E("exams", id, "непознат exam „" + p.exam + "“ (позволени: " + EXAM_ORDER.join(", ") + ")");
      if (!I.subjects[p.subject]) E("exams", id, "непознат предмет „" + p.subject + "“");
      if (!(+p.year >= 2000 && +p.year <= 2100)) E("exams", id, "липсва година");
      if (!plainText(p.title)) E("exams", id, "липсва title");
      var s = p.source;
      if (!isObj(s) || !plainText(s.publisher) || !plainText(s.title)) E("exams", id, "липсва източник: source {publisher, title}");
      // Връзка се показва само към mon.bg (paperDoc); копие на друг сайт е позволено като източник, но без връзка.
      if (!paperDoc(p) && !(isObj(s) && (okUrl(s.url, false) || okUrl(s.page, false))) && !okUrl(p.url, false)) E("exams", id, "липсва https адрес на документа (source.url, source.page или url)");
      ["url", "mirrorUrl", "keyUrl", "mirror"].forEach(function (f) { if (p[f] != null && p[f] !== "" && !okUrl(p[f], false)) E("exams", id, f + " трябва да е https:// адрес"); });
      if (isObj(s)) ["url", "page"].forEach(function (f) { if (s[f] != null && !okUrl(s[f], false)) E("exams", id, "source." + f + " трябва да е https:// адрес или null"); });
      if (typeof p.verified !== "boolean") W("exams", id, "липсва verified (true/false)");
      if (!Array.isArray(p.tasks) || !p.tasks.length) return E("exams", id, "няма задачи");
      var ns = {};
      p.tasks.forEach(function (t, j) {
        var tw = "зад. " + (isObj(t) && t.n != null ? t.n : j + 1);
        if (!isObj(t)) return E("exams", id, tw + ": задачата трябва да е обект");
        if (t.n == null || String(t.n) === "") E("exams", id, tw + ": липсва номер n");
        else if (ns[String(t.n)]) E("exams", id, tw + ": повтарящ се номер");
        ns[String(t.n)] = 1;
        if (t.skill != null && (typeof t.skill !== "string" || !I.skills[t.skill])) E("exams", id, tw + ": несъществуващо умение „" + t.skill + "“");
        if (t.points != null && !(+t.points > 0)) E("exams", id, tw + ": points трябва да е положително число");
        var ve = validateExercise(t.exercise);
        if (ve.length) return E("exams", id, tw + ": " + ve.join("; "));
        var ex = t.exercise, ua = ex.type === "text" ? [].concat(ex.answer)[0] : ex.type === "number" ? String([].concat(ex.answer)[0]).replace(".", ",") : ex.answer;
        if (!checkAnswer(ex, ua).correct) E("exams", id, tw + ": официалният отговор не минава проверката");
      });
      if (!findBranch(paperBranchId(p))) W("exams", id, "няма клонче " + paperBranchId(p));
    });
    // Видеа и статии
    (c.resources || []).forEach(function (map) {
      if (!isObj(map)) return E("resources", "", "registerResources иска обект {skillId: [връзки]}");
      Object.keys(map).forEach(function (sid) {
        if (!I.skills[sid]) E("resources", sid, "несъществуващо умение");
        if (!Array.isArray(map[sid])) return E("resources", sid, "връзките трябва да са масив");
        map[sid].forEach(function (r, j) {
          var w = "връзка " + (j + 1);
          if (!isObj(r)) return E("resources", sid, w + ": трябва да е обект");
          if (!okUrl(r.url)) E("resources", sid, w + ": адресът трябва да е https или относителен към ../chp/ или ../history/");
          if (!plainText(r.title)) E("resources", sid, w + ": липсва title");
          if (!RES_TYPES[r.type]) E("resources", sid, w + ": type трябва да е video, article или exercise");
          if (!RES_SRC_RANK.hasOwnProperty(r.src)) E("resources", sid, w + ": src трябва да е khan-bg, khan-en, wikipedia-bg, wikipedia-en или other");
          if (r.lang !== "bg" && r.lang !== "en") W("resources", sid, w + ": lang трябва да е bg или en");
        });
      });
    });
    // 3D преживявания
    var seenX = {};
    (c.experiences || []).forEach(function (x, i) {
      var id = isObj(x) && typeof x.id === "string" ? x.id : "преживяване " + (i + 1);
      if (!isObj(x)) return E("experiences", id, "трябва да е обект");
      if (seenX[x.id]) E("experiences", id, "повтарящо се id");
      seenX[x.id] = 1;
      if (!plainText(x.title)) E("experiences", id, "липсва title");
      if (!XP_APPS[x.app]) E("experiences", id, "app трябва да е chp или history");
      if (!okUrl(x.url)) E("experiences", id, "url трябва да е https или относителен към ../chp/ или ../history/");
      if (x.vrUrl != null && !okUrl(x.vrUrl)) E("experiences", id, "vrUrl трябва да е https или относителен към ../chp/ или ../history/");
      if (!Array.isArray(x.skills) || !x.skills.length) E("experiences", id, "няма skills");
      else x.skills.forEach(function (s) { if (!I.skills[s]) E("experiences", id, "несъществуващо умение „" + s + "“"); });
    });
    return { errors: errors, warnings: warnings };
  }

  /* ------------------------------------------------------------------ */
  /* init                                                                */
  /* ------------------------------------------------------------------ */

  function init() {
    load();
    buildIndex();
    var v = validateGraph();
    v.errors.forEach(function (e) { warn(e); });
    v.warnings.forEach(function (e) { warn(e); });
    var vb = validateBranches();
    vb.errors.forEach(function (e) { warn("Клонче " + e.id + ": " + e.msg); });
    var vx = validateExtras();
    vx.errors.forEach(function (e) { warn(e.where + " " + e.id + ": " + e.msg); });
    applyDecay();
    moveOldExam();
    K.engine._initialized = true;
    return { errors: v.errors, warnings: v.warnings, persistent: !memoryOnly };
  }

  K.engine = {
    version: "0.6",
    LEVELS: LEVELS,
    INTERVALS: INTERVALS,
    RETEST_INTERVALS: RETEST_INTERVALS,
    PLACEMENT: PLACEMENT,
    GUESS: GUESS,
    BKT: BKT,
    LAYOUT: LAYOUT,
    init: init,
    getSubjects: getSubjects, getSubject: getSubject, getUnits: getUnits, getUnit: getUnit,
    getSkill: getSkill, getSkills: getSkills,
    prereqsOf: prereqsOf, dependentsOf: dependentsOf, isUnlocked: isUnlocked, gapFor: gapFor,
    isPracticable: isPracticable, isPlanned: isPlanned, grades: grades,
    layout: layout,
    getSkillState: getSkillState,
    levelName: function (l) { return (LEVELS[l] || LEVELS[0]).name; },
    startPractice: startPractice, startQuiz: startQuiz, startCourseChallenge: startCourseChallenge, startReview: startReview,
    startPlacement: startPlacement, startRetest: startRetest,
    dueForRetest: dueForRetest, upcomingRetests: upcomingRetests, levelDrops: levelDrops,
    checkAnswer: checkAnswer, submitAnswer: submitAnswer, _prep: prep, _runGenerator: runGenerator, finishSession: finishSession,
    nextUp: nextUp, dueForReview: dueForReview,
    paths: paths, getPath: getPath, activePath: activePath, setActivePath: setActivePath,
    saveCustomPath: saveCustomPath, deleteCustomPath: deleteCustomPath, pathMastery: pathMastery,
    subjectMastery: subjectMastery, courseMastery: courseMastery, unitMastery: unitMastery, gradeMastery: gradeMastery,
    BRANCH_KINDS: BRANCH_KINDS.map(function (k) { return { id: k.id, title: k.title, auto: !!k.auto }; }),
    branches: branches, branch: branch, branchSkills: branchSkills, branchMastery: branchMastery, branchNext: branchNext,
    validateBranches: validateBranches,
    // v0.6: изпити (16.1), видеа и статии (15.2), 3D преживявания (15.3), тест за напредъка (15.4)
    EXAM_TITLES: clone(EXAM_TITLES), CHECKUP: clone(CHECKUP),
    examPapers: examPapers, examPaper: examPaper, startExam: startExam, examOpen: examOpen, examSync: examSync, resumeExam: resumeExam, saveExamDraft: saveExamDraft,
    dropExam: dropExam, nextAfter: nextAfter, examLast: examLast, paperOfBranch: paperOfBranch,
    resourcesFor: resourcesFor,
    experiences: experiences, experience: experience, experiencesFor: experiencesFor, openExperience: openExperience,
    keepSession: keepSession, resumeSession: resumeSession, forgetSession: forgetSession,
    profiles: profiles, currentProfile: currentProfile, addProfile: addProfile, renameProfile: renameProfile,
    switchProfile: switchProfile, deleteProfile: deleteProfile, exportProfile: exportProfile, profileKey: function (base) { return profileKey(String(base)); },
    startCheckup: startCheckup, checkupScope: checkupScope, checkupLast: checkupLast, checkupChange: checkupChange,
    validateExtras: validateExtras,
    totals: totals, activity: activity, weekSummary: weekSummary,
    guessingSignal: guessingSignal, calibration: calibration,
    storage: storage,
    on: on,
    exportProgress: exportProgress, importProgress: importProgress, resetProgress: resetProgress,
    checkProgressFile: checkProgressFile, hasProgress: hasProgress, isUnbacked: isUnbacked,
    // Помощни (ползват се от валидатора и тестовете)
    validateExercise: validateExercise, validateGraph: validateGraph, checkHtml: checkHtml,
    normalizeText: normalizeText, parseNumber: parseNumber, splitUnit: splitUnit, unitMatches: unitMatches, makeRng: makeRng,
    isPersistent: function () { return !memoryOnly; },
    // Само за тестове: подмяна на часовника (fn → ms) и пренареждане на хранилището.
    _setNow: function (fn) { nowFn = typeof fn === "function" ? fn : function () { return Date.now(); }; },
    _reload: function () { state = null; idx = null; bix = null; xix = null; load(); },
    _game: function (on) { gameOn = on !== false; }
  };
})(window.KOREN);
