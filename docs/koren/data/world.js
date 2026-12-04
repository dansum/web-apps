/* Корен — Околен свят (1.–2. клас) и Родинознание (1. клас).
   Собственик: агент „Околен свят и Родинознание“.
   Източници:
   - Родинознание: Наредба № 5, прил. 13 (ДОС за начален етап), стр. 91–92
     (koren/sources/mon/naredba5-rodinoznanie.md). Всяко очаквано знание е умение.
   - Околен свят: няма файл на стандарта в koren/sources. Каталогът е по програмите на МОН,
     както ги знаем, и е за проверка от учител (source.page: null).
   Ученици на 7–8 години: кратки изречения, прости думи, задачи предимно с избор.
   Генераторите получават rng() → [0,1) и връщат нова задача. Имената започват с „world“ или „homeland“.
   Файлът се сглобява от koren/tmp/world/p*.js (build.sh). */
(function (K) {
  "use strict";

  /* ---------- помощни функции за статичните задачи ---------- */
  function N(prompt, answer, hints, explanation, unit) {
    var e = { type: "number", prompt: prompt, answer: answer, hints: hints, explanation: explanation };
    if (unit) e.unit = unit;
    return e;
  }
  function C(prompt, choices, answer, hints, explanation) {
    return { type: "choice", prompt: prompt, choices: choices, answer: answer, hints: hints, explanation: explanation };
  }
  function M(prompt, choices, answer, hints, explanation) {
    return { type: "multi", prompt: prompt, choices: choices, answer: answer, hints: hints, explanation: explanation };
  }
  function T(prompt, answer, hints, explanation) {
    return { type: "text", prompt: prompt, answer: Array.isArray(answer) ? answer : [answer], hints: hints, explanation: explanation };
  }

  /* ---------- помощни функции за генераторите ---------- */
  function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
  function shuffle(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  /* задача с избор: верният отговор + различни грешни, разбъркани */
  function choiceEx(rng, prompt, correct, wrong, hints, explanation) {
    var opts = [String(correct)];
    for (var i = 0; i < wrong.length && opts.length < 4; i++) {
      var w = String(wrong[i]);
      if (opts.indexOf(w) < 0) opts.push(w);
    }
    var sh = shuffle(rng, opts);
    return { type: "choice", prompt: prompt, choices: sh, answer: sh.indexOf(String(correct)), hints: hints, explanation: explanation };
  }

  K.registerSubject({ id: "world", name: "Околен свят", color: "#0B7A60", icon: "🌻" });
  K.registerSubject({ id: "homeland", name: "Родинознание", color: "#C76A00", icon: "🏡" });

  /* ---------- раздели ---------- */
  var UNITS = [
    ["homeland.g1.native", "homeland", 1, "Роден край"],
    ["homeland.g1.environment", "homeland", 1, "Човекът и неговата среда"],
    ["homeland.g1.heritage", "homeland", 1, "Национално и културно наследство"],
    ["homeland.g1.nature", "homeland", 1, "Природното разнообразие"],
    ["homeland.g1.health", "homeland", 1, "Човекът и здравето"],
    ["homeland.g1.explore", "homeland", 1, "Откриване на света"],
    ["world.g1.me", "world", 1, "Аз и другите"],
    ["world.g1.time", "world", 1, "Денят и седмицата"],
    ["world.g1.nature", "world", 1, "Природата около нас"],
    ["world.g1.safety", "world", 1, "Здраве и безопасност"],
    ["world.g2.people", "world", 2, "Хората около нас"],
    ["world.g2.time", "world", 2, "Календар и време"],
    ["world.g2.nature", "world", 2, "Жива и нежива природа"],
    ["world.g2.safety", "world", 2, "Здраве и безопасност"],
    ["world.g2.homeland", "world", 2, "Моята родина"]
  ];
  K.registerUnits(UNITS.map(function (u, i) {
    return { id: u[0], subject: u[1], title: u[3], grade: u[2], order: i + 1 };
  }));

  /* ---------- каталог ----------
     [id, раздел, заглавие, summary, страница, област/тема, предпоставки]
     Редът в масива е редът в годината (order) за предмета и класа. */
  var HOMELAND_NOTE = "ДОС е за начален етап; клас по памет — за проверка";
  var WORLD_NOTE = "няма файл на стандарта в koren/sources — за проверка";
  var CAT = [
    /* ===== Родинознание, 1. клас (Наредба 5, прил. 13) ===== */
    ["homeland.g1.school", "homeland.g1.native", "Моето училище", "Научаваш какво е училището и кои хора работят в него.", 91, "Роден край", ["world.g1.friends"]],
    ["homeland.g1.rights-duties", "homeland.g1.native", "Права и задължения", "Научаваш какви права и задължения имаш вкъщи и в училище.", 91, "Роден край", ["homeland.g1.school", "world.g1.family"]],
    ["homeland.g1.native-place", "homeland.g1.native", "Моето селище", "Различаваш село, град и столица и описваш мястото, където живееш.", 91, "Роден край", ["world.g1.home"]],
    ["homeland.g1.family-homeland", "homeland.g1.native", "Род и Родина", "Научаваш какво са родът и Родината и защо са важни за човека.", 91, "Роден край", ["world.g1.family", "homeland.g1.native-place"]],
    ["homeland.g1.seasons", "homeland.g1.environment", "Сезоните в България", "Разпознаваш четирите сезона по промените в природата и по труда на хората.", 92, "Човекът и неговата среда", ["world.g1.weather-clothes"]],
    ["homeland.g1.places", "homeland.g1.environment", "Важни места в селището", "Посочваш важни сгради и природни места в селището и за какво служат.", 92, "Човекът и неговата среда", ["homeland.g1.native-place"]],
    ["homeland.g1.road-safety", "homeland.g1.environment", "Безопасно на пътя", "Научаваш къде и как се пресича безопасно и как се пази пешеходецът.", 92, "Човекът и неговата среда", ["homeland.g1.places"]],
    ["homeland.g1.danger", "homeland.g1.environment", "Опасни ситуации", "Разпознаваш опасни ситуации и знаеш кога и как да звъннеш на 112.", 92, "Човекът и неговата среда", ["world.g1.home-safety"]],
    ["homeland.g1.rules", "homeland.g1.environment", "Правила за всички", "Обясняваш защо спазваме правила у дома, в училище, на улицата и на публични места.", 92, "Човекът и неговата среда", ["homeland.g1.rights-duties"]],
    ["homeland.g1.symbols", "homeland.g1.heritage", "Знаме, химн и герб", "Разпознаваш националните символи на България: знамето, химна и герба.", 92, "Национално и културно наследство", ["homeland.g1.family-homeland"]],
    ["homeland.g1.holidays", "homeland.g1.heritage", "Официални и битови празници", "Различаваш официалните празници на България от празниците у дома.", 92, "Национално и културно наследство", ["homeland.g1.symbols", "world.g1.family-holidays"]],
    ["homeland.g1.famous", "homeland.g1.heritage", "Известни българи и събития", "Даваш примери за известни българи и важни събития от миналото.", 92, "Национално и културно наследство", ["homeland.g1.holidays"]],
    ["homeland.g1.living-nonliving", "homeland.g1.nature", "Жива и нежива природа", "Различаваш живата от неживата природа.", 92, "Природното разнообразие", ["world.g1.animals-around"]],
    ["homeland.g1.plants", "homeland.g1.nature", "Дървета, храсти и треви", "Групираш растенията по стъблото им и по вида на листата.", 92, "Природното разнообразие", ["world.g1.plants-around", "homeland.g1.living-nonliving"]],
    ["homeland.g1.animals", "homeland.g1.nature", "Домашни и диви животни", "Групираш животните на домашни и диви.", 92, "Природното разнообразие", ["world.g1.animals-around", "homeland.g1.living-nonliving"]],
    ["homeland.g1.diversity", "homeland.g1.nature", "Природата ни дава", "Обясняваш с примери защо растенията и животните са важни за хората.", 92, "Природното разнообразие", ["homeland.g1.plants", "homeland.g1.animals"]],
    ["homeland.g1.body", "homeland.g1.health", "Тялото и сетивата", "Назоваваш основните части на тялото и петте сетива.", 92, "Човекът и здравословният начин на живот", []],
    ["homeland.g1.healthy", "homeland.g1.health", "Здравословно хранене", "Изброяваш правила за здравословно хранене и начин на живот.", 92, "Човекът и здравословният начин на живот", ["homeland.g1.body", "world.g1.hygiene"]],
    ["homeland.g1.protect", "homeland.g1.health", "Да пазим природата", "Изброяваш какво можеш да направиш, за да пазиш природата чиста.", 92, "Човекът и здравословният начин на живот", ["homeland.g1.diversity"]],
    ["homeland.g1.plant-experiment", "homeland.g1.explore", "Опит с растение", "Проучваш с опит от какво има нужда растението, за да расте.", 92, "Откриване на света", ["homeland.g1.plants"]],
    ["homeland.g1.observe", "homeland.g1.explore", "Наблюдавам времето", "Наблюдаваш времето по план и записваш резултатите в календар.", 92, "Откриване на света", ["homeland.g1.seasons", "math.g1.numbers-to-10"]],
    ["homeland.g1.map", "homeland.g1.explore", "Карта-схема", "Намираш къде е обект в селището по карта-схема и ориентири.", 92, "Откриване на света", ["homeland.g1.places"]],

    /* ===== Околен свят, 1. клас ===== */
    ["world.g1.friends", "world.g1.me", "Аз и моите приятели", "Научаваш как да се държиш добре с приятелите и съучениците си.", null, "Аз и другите", ["bulgarian.g1.politeness"]],
    ["world.g1.family", "world.g1.me", "Моето семейство", "Назоваваш членовете на семейството и кой на кого какъв е.", null, "Семейство", []],
    ["world.g1.home", "world.g1.me", "Моят дом", "Описваш стаите в дома и защо трябва да знаеш адреса си.", null, "Семейство", ["world.g1.family"]],
    ["world.g1.day-parts", "world.g1.time", "Части на деня", "Подреждаш частите на деня: сутрин, обед, следобед, вечер и нощ.", null, "Сезони и време", []],
    ["world.g1.week", "world.g1.time", "Дните на седмицата", "Назоваваш и подреждаш седемте дни на седмицата.", null, "Сезони и време", ["world.g1.day-parts", "math.g1.numbers-to-10"]],
    ["world.g1.weather-clothes", "world.g1.time", "Времето и облеклото", "Избираш подходящи дрехи според времето навън.", null, "Сезони и време", ["world.g1.day-parts"]],
    ["world.g1.plants-around", "world.g1.nature", "Растенията около нас", "Назоваваш частите на растението: корен, стъбло, лист, цвят и плод.", null, "Растения и животни около нас", []],
    ["world.g1.animals-around", "world.g1.nature", "Животните около нас", "Разпознаваш познати животни и техните малки.", null, "Растения и животни около нас", []],
    ["world.g1.hygiene", "world.g1.safety", "Чистота и здраве", "Научаваш как личната хигиена пази здравето ти.", null, "Здраве и безопасност", []],
    ["world.g1.home-safety", "world.g1.safety", "Безопасност вкъщи", "Разпознаваш опасни неща у дома и знаеш как да се пазиш.", null, "Здраве и безопасност", ["world.g1.home"]],
    ["world.g1.family-holidays", "world.g1.me", "Празници в семейството", "Научаваш за рождения ден, имения ден и други семейни празници.", null, "Празници", ["world.g1.family", "world.g1.week"]],

    /* ===== Околен свят, 2. клас ===== */
    ["world.g2.school-community", "world.g2.people", "Класът и училището", "Научаваш правилата в класа и кой какво работи в училището.", null, "Аз и другите", ["homeland.g1.school", "homeland.g1.rules"]],
    ["world.g2.professions", "world.g2.people", "Професии", "Свързваш професиите с това, което правят хората.", null, "Аз и другите", ["world.g2.school-community"]],
    ["world.g2.calendar", "world.g2.time", "Месеци и сезони", "Подреждаш дванадесетте месеца и ги свързваш със сезоните.", null, "Сезони и време", ["world.g1.week", "homeland.g1.seasons", "math.g2.time-units"]],
    ["world.g2.weather", "world.g2.time", "Времето и термометърът", "Описваш времето и отчиташ температурата с термометър.", null, "Сезони и време", ["homeland.g1.observe", "math.numbers.compare"]],
    ["world.g2.living-nonliving", "world.g2.nature", "Признаци на живото", "Посочваш признаците на живите организми: хранят се, дишат, растат и се размножават.", null, "Растения и животни около нас", ["homeland.g1.living-nonliving"]],
    ["world.g2.water", "world.g2.nature", "Вода, лед и пара", "Научаваш, че водата може да е течност, лед или пара, и защо е важна.", null, "Растения и животни около нас", ["world.g2.living-nonliving"]],
    ["world.g2.plants-types", "world.g2.nature", "Културни и диви растения", "Различаваш културни от диви растения, плодове от зеленчуци.", null, "Растения и животни около нас", ["homeland.g1.plants"]],
    ["world.g2.animal-groups", "world.g2.nature", "Птици, риби, насекоми и зверове", "Групираш животните по тялото им и по това как се движат.", null, "Растения и животни около нас", ["homeland.g1.animals", "math.arith.add-sub-20"]],
    ["world.g2.animals-seasons", "world.g2.nature", "Животните през годината", "Научаваш как животните се подготвят за зимата: отлитат, спят или остават.", null, "Растения и животни около нас", ["world.g2.animal-groups", "world.g2.calendar"]],
    ["world.g2.waste", "world.g2.safety", "Отпадъците и разделното събиране", "Научаваш в кой контейнер се хвърлят хартия, пластмаса и стъкло.", null, "Здраве и безопасност", ["homeland.g1.protect"]],
    ["world.g2.street", "world.g2.safety", "Пътят до училище", "Прилагаш правилата за пешеходци и пътници в колата и автобуса.", null, "Здраве и безопасност", ["homeland.g1.road-safety"]],
    ["world.g2.fire-safety", "world.g2.safety", "Огънят е опасен", "Научаваш защо не се играе с огън и какво правиш при пожар.", null, "Здраве и безопасност", ["homeland.g1.danger"]],
    ["world.g2.healthy-day", "world.g2.safety", "Режим на деня", "Подреждаш деня си така, че да има сън, движение, учене и игра.", null, "Здраве и безопасност", ["homeland.g1.healthy", "world.g1.day-parts"]],
    ["world.g2.illness", "world.g2.safety", "Когато съм болен", "Научаваш какво правиш, когато си болен, и как се пазиш от зарази.", null, "Здраве и безопасност", ["world.g2.healthy-day"]],
    ["world.g2.bulgaria", "world.g2.homeland", "Моята родина България", "Научаваш столицата, морето, голямата река и високите планини на България.", null, "Родното място", ["homeland.g1.native-place", "bulgarian.g2.proper-nouns"]],
    ["world.g2.traditions", "world.g2.homeland", "Обичаи и празници", "Свързваш българските обичаи с празниците: мартеница, сурвачка, великденски яйца.", null, "Празници", ["homeland.g1.holidays", "bulgarian.g2.greeting-card"]]
  ];

  var CONTENT = {};
  function L(id, c) { CONTENT[id] = c; }

  /* ---------- разбъркване на изборите в статичните задачи ----------
     Ядрото не разбърква изборите, затова тук ги подреждаме по постоянен (детерминиран)
     начин според текста на задачата. Числови избори и поредици остават по ред. */
  function seedOf(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function lcg(seed) { var x = seed || 1; return function () { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; }; }
  function mixChoices(ex) {
    if (!ex || (ex.type !== "choice" && ex.type !== "multi") || !Array.isArray(ex.choices) || ex.keep) return ex;
    if (ex.choices.every(function (c) { return /^[−\-]?\d+([,.]\d+)?( ?[^\s]*)?$/.test(String(c)); })) return ex;
    var idx = shuffle(lcg(seedOf(ex.prompt)), ex.choices.map(function (c, i) { return i; }));
    var out = {}; for (var k in ex) out[k] = ex[k];
    out.choices = idx.map(function (i) { return ex.choices[i]; });
    out.answer = ex.type === "choice" ? idx.indexOf(ex.answer) : ex.answer.map(function (a) { return idx.indexOf(a); }).sort(function (a, b) { return a - b; });
    return out;
  }
  Object.keys(CONTENT).forEach(function (id) { CONTENT[id].exercises = CONTENT[id].exercises.map(mixChoices); });

  /* ---------- сглобяване: каталог + съдържание ---------- */
  var skills = [], orderIn = {};
  CAT.forEach(function (r) {
    var subj = r[0].split(".")[0];
    var grade = Number(r[0].split(".")[1].slice(1));
    var key = subj + grade;
    orderIn[key] = (orderIn[key] || 0) + 1;
    var s = {
      id: r[0], subject: subj, unitId: r[1], grade: grade, title: r[2], summary: r[3],
      prereqs: r[6] || [], order: orderIn[key],
      source: subj === "homeland"
        ? { doc: "Наредба 5, прил. 13", page: r[4], topic: r[5], note: HOMELAND_NOTE }
        : { doc: "Наредба 5 – Околен свят", page: null, topic: r[5], note: WORLD_NOTE }
    };
    var c = CONTENT[r[0]];
    if (c) {
      s.lesson = c.lesson;
      s.exercises = c.exercises;
      if (c.generator) s.generator = c.generator;
    } else {
      s.planned = true;
    }
    skills.push(s);
  });
  K.registerSkills(skills);
})(window.KOREN);
