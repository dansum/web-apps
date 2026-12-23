/* Корен — Биология и здравно образование, 7.–10. клас (7. клас започва с преговор от „Човекът и природата“). Собственик: агент Биология.
   v0.3: каталог на всички умения по класове (CAT) по Наредба 5, прил. 15; умения без урок са planned.
   v0.4: и последните 9 planned умения са с урок и задачи (вж. „v0.4: последните 9 умения“ в края).
   Генераторите получават rng() → [0,1) от ядрото (seeded) и връщат нова задача.
   Имената на генераторите започват с „bio“. */
(function (K) {
  "use strict";
  var S = "biology";

  /* ---------- помощни функции за статичните задачи ---------- */
  function N(prompt, answer, hints, explanation, unit, tolerance) {
    var e = { type: "number", prompt: prompt, answer: answer, hints: hints, explanation: explanation };
    if (unit) e.unit = unit;
    if (tolerance != null) e.tolerance = tolerance;
    else if (answer % 1 !== 0) e.tolerance = 0.001;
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
  function ri(rng, a, b) { return a + Math.floor(rng() * (b - a + 1)); }
  function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
  function shuffle(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function round(x, d) { var p = Math.pow(10, d == null ? 4 : d); return Math.round(x * p) / p; }
  /* число за показване: десетична запетая */
  function fmt(x) { return String(round(x, 6)).replace(".", ","); }
  /* число + съществително в правилно число: pl(1, "стъпка", "стъпки") → „1 стъпка“ */
  function pl(n, one, many) { return n + " " + (n === 1 ? one : many); }
  /* голямо число с интервал за хилядите: 95040 → „95 040“ (от 10 000 нагоре) */
  function th(n) { return n >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") : String(n); }
  function num(prompt, answer, hints, explanation, unit, tol) {
    var e = { type: "number", prompt: prompt, answer: answer, hints: hints, explanation: explanation };
    if (unit) e.unit = unit;
    if (tol != null) e.tolerance = tol;
    return e;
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

  K.registerSubject({ id: "biology", name: "Биология и здравно образование", color: "#00897B", icon: "🧬" });


  /* =================== КАТАЛОГ (v0.3) ===================
     Всички умения по класове. Тук са редът, класът, разделът, предпоставките и източникът.
     Умение с урок и задачи се пише по-долу с add({...}); без такова — то е planned („скоро“).
     Източник: Наредба 5, прил. 15 (ДОС по биология и здравно образование), стр. 100–104.
     Разпределението по класове е по памет — за проверка. */

  var D15 = "Наредба 5, прил. 15", NOTE = "клас по памет — за проверка";
  var UP5 = "УП Човекът и природата, 5 кл.";
  var T7A = "Структура, жизнени процеси и класификация на организмите";
  var T7B = "Организъм – среда";
  var T7C = "Наблюдения, експерименти, изследване";
  var T8 = "Човешкият организъм – структура, жизнени процеси, превенция на здравето";
  var T9 = "Клетка", T10A = "Многоклетъчен организъм", T10B = "Биосфера", T10C = "Биологична еволюция";

  K.registerUnits([
    { id: "biology.cells", subject: S, title: "Преговор: клетката", grade: 7, order: 1 },
    { id: "biology.ecology", subject: S, title: "Преговор: хранене и хранителни вериги", grade: 7, order: 2 },
    { id: "biology.g7.organisms", subject: S, title: "Организмите: устройство и класификация", grade: 7, order: 3 },
    { id: "biology.g7.microbes", subject: S, title: "Бактерии, протисти и гъби", grade: 7, order: 4 },
    { id: "biology.g7.plants", subject: S, title: "Царство Растения", grade: 7, order: 5 },
    { id: "biology.g7.invertebrates", subject: S, title: "Безгръбначни животни", grade: 7, order: 6 },
    { id: "biology.g7.chordates", subject: S, title: "Хордови животни", grade: 7, order: 7 },
    { id: "biology.g7.environment", subject: S, title: "Организъм и среда", grade: 7, order: 8 },
    { id: "biology.g8.organism", subject: S, title: "Организмът на човека", grade: 8, order: 1 },
    { id: "biology.g8.movement", subject: S, title: "Опора и движение", grade: 8, order: 2 },
    { id: "biology.g8.internal", subject: S, title: "Кръв, дишане, хранене и отделяне", grade: 8, order: 3 },
    { id: "biology.g8.regulation", subject: S, title: "Регулация и сетива", grade: 8, order: 4 },
    { id: "biology.g8.health", subject: S, title: "Размножаване и здраве", grade: 8, order: 5 },
    { id: "biology.g9.chemistry", subject: S, title: "Химичен състав на клетката", grade: 9, order: 1 },
    { id: "biology.g9.structure", subject: S, title: "Строеж на клетката", grade: 9, order: 2 },
    { id: "biology.g9.metabolism", subject: S, title: "Обмяна на веществата в клетката", grade: 9, order: 3 },
    { id: "biology.g9.division", subject: S, title: "Делене на клетката", grade: 9, order: 4 },
    { id: "biology.g10.multicellular", subject: S, title: "Многоклетъчният организъм", grade: 10, order: 1 },
    { id: "biology.g10.heredity", subject: S, title: "Наследственост и изменчивост", grade: 10, order: 2 },
    { id: "biology.g10.biosphere", subject: S, title: "Биосфера", grade: 10, order: 3 },
    { id: "biology.g10.evolution", subject: S, title: "Биологична еволюция", grade: 10, order: 4 }
  ]);

  /* R(id, раздел, клас, ред, заглавие, summary, prereqs, страница, тема[, документ, бележка]) */
  var CAT = [];
  function R(id, unitId, grade, order, title, summary, prereqs, page, topic, doc, note) {
    CAT.push({ id: id, unitId: unitId, grade: grade, order: order, title: title, summary: summary, prereqs: prereqs,
      source: { doc: doc || D15, page: page, topic: topic, note: note != null ? note : NOTE } });
  }

  /* ---- 7. клас, начало: преговор от „Човекът и природата“, 5. клас ----
     До v0.3 тези 6 умения бяха в 5. клас и повтаряха „Човекът и природата“. id-тата са същите (напредъкът се пази).
     Сега са първите умения в 7. клас и всяко има за предпоставка съответното умение от nature.js. */
  R("biology.cells.cell", "biology.cells", 7, 1, "Клетката — основа на живота",
    "Преговаряш от „Човекът и природата“: живите организми са изградени от клетки с три основни части.",
    ["nature.g5.cell"], 8, "7. Клетъчен строеж на организмите", UP5, "");
  R("biology.cells.microscope", "biology.cells", 7, 2, "Микроскоп и увеличение",
    "Преговаряш частите на микроскопа и как се смята общото увеличение.",
    ["biology.cells.cell", "nature.g5.microscope", "math.arith.multiplication-table"], 11, "21. Работа с лупа и микроскоп", UP5, "");
  R("biology.cells.unicellular", "biology.cells", 7, 3, "Едноклетъчни и многоклетъчни",
    "Преговаряш едноклетъчни и многоклетъчни организми и нивата клетка, тъкан, орган, система.",
    ["biology.cells.cell", "nature.g5.unicellular"], 8, "7. Клетъчен строеж на организмите", UP5, "");
  R("biology.cells.plant-animal", "biology.cells", 7, 4, "Растителна и животинска клетка",
    "Преговаряш какво е общо и какво е различно между растителната и животинската клетка.",
    ["biology.cells.cell"], 8, "7. Клетъчен строеж на организмите", UP5, "");
  R("biology.ecology.photosynthesis", "biology.ecology", 7, 5, "Фотосинтеза",
    "Преговаряш как зелените растения правят храна от вода и въглероден диоксид със светлина.",
    ["biology.cells.plant-animal", "nature.g5.nutrition"], 8, "8. Жизнени процеси: хранене", UP5, "");
  R("biology.ecology.food-chains", "biology.ecology", 7, 6, "Хранителни вериги",
    "Преговаряш хранителните вериги: производители, консуматори и разградители.",
    ["biology.ecology.photosynthesis", "nature.g3.food-chains"], 10, "10. Единство на неживата и живата природа", UP5, "тема по памет — за проверка");

  /* ---- 7. клас ---- */
  R("biology.cells.organelles", "biology.g7.organisms", 7, 7, "Органели на клетката",
    "Научаваш кои са малките части в цитоплазмата и каква работа върши всяка.",
    ["biology.cells.plant-animal"], 101, T7A);
  R("biology.g7.tissues", "biology.g7.organisms", 7, 8, "Тъкани, органи и системи",
    "Различаваш основните тъкани при растенията и животните и как от тях се изграждат органи.",
    ["biology.cells.unicellular", "biology.cells.organelles"], 101, T7A);
  R("biology.g7.taxa", "biology.g7.organisms", 7, 9, "Класификация: вид и таксони",
    "Научаваш какво е вид, кои са таксоните от вида до царството и как се пише научното име.",
    ["biology.cells.unicellular"], 101, T7A);
  R("biology.g7.kingdoms", "biology.g7.organisms", 7, 10, "Петте царства",
    "Разпознаваш петте царства на организмите по устройството на клетките и начина на хранене.",
    ["biology.g7.taxa", "biology.cells.plant-animal"], 101, T7A);
  R("biology.g7.viruses", "biology.g7.organisms", 7, 11, "Вируси",
    "Научаваш защо вирусите не са клетки, как се размножават и как се пазим от тях.",
    ["biology.g7.kingdoms"], 101, T7A);
  R("biology.g7.bacteria", "biology.g7.microbes", 7, 12, "Царство Бактерии",
    "Описваш устройството на бактериите, как се хранят и размножават и каква е ролята им.",
    ["biology.g7.kingdoms"], 101, T7A);
  R("biology.g7.protists", "biology.g7.microbes", 7, 13, "Царство Протисти",
    "Разпознаваш амебата, еуглената, чехълчето и водораслите и как се движат и хранят.",
    ["biology.g7.kingdoms"], 101, T7A);
  R("biology.g7.fungi", "biology.g7.microbes", 7, 14, "Царство Гъби",
    "Описваш шапковите гъби, плесените и дрождите и различаваш ядливи от отровни гъби.",
    ["biology.g7.kingdoms"], 101, T7A);
  R("biology.g7.lichens", "biology.g7.microbes", 7, 15, "Лишеи",
    "Научаваш, че лишеят е съжителство на гъба и водорасло, и защо е показател за чист въздух.",
    ["biology.g7.fungi", "biology.g7.protists"], 101, T7A);
  R("biology.g7.mosses", "biology.g7.plants", 7, 16, "Мъхове",
    "Описваш устройството на мъховете и как се размножават със спори.",
    ["biology.g7.kingdoms", "biology.g7.tissues"], 101, T7A);
  R("biology.g7.ferns", "biology.g7.plants", 7, 17, "Папратовидни",
    "Сравняваш папратите с мъховете и научаваш кои са първите растения с корен и проводяща тъкан.",
    ["biology.g7.mosses"], 101, T7A);
  R("biology.g7.gymnosperms", "biology.g7.plants", 7, 18, "Голосеменни",
    "Научаваш как се размножават иглолистните дървета със семена в шишарки.",
    ["biology.g7.ferns"], 101, T7A);
  R("biology.g7.angiosperms", "biology.g7.plants", 7, 19, "Покритосеменни: цвят, плод и семе",
    "Описваш цвета, опрашването и оплождането и как от цвета се образуват плод и семе.",
    ["biology.g7.gymnosperms", "nature.g6.reproduction"], 101, T7A);
  R("biology.g7.monocots-dicots", "biology.g7.plants", 7, 20, "Едносемеделни и двусемеделни",
    "Различаваш двата класа покритосеменни по семето, листата, корена и цвета.",
    ["biology.g7.angiosperms"], 101, T7A);
  R("biology.g7.sponges-cnidarians", "biology.g7.invertebrates", 7, 21, "Гъби (спонгии) и мешести",
    "Описваш най-простите многоклетъчни животни — спонгиите, хидрата и медузите.",
    ["biology.g7.kingdoms", "biology.g7.tissues"], 101, T7A);
  R("biology.g7.worms", "biology.g7.invertebrates", 7, 22, "Червеи: плоски, обли, пръстеновидни",
    "Сравняваш трите типа червеи и научаваш как да се пазим от червеите паразити.",
    ["biology.g7.sponges-cnidarians"], 101, T7A);
  R("biology.g7.molluscs", "biology.g7.invertebrates", 7, 23, "Мекотели",
    "Разпознаваш охлювите, миди и главоноги и описваш общите им белези.",
    ["biology.g7.worms"], 101, T7A);
  R("biology.g7.arthropods", "biology.g7.invertebrates", 7, 24, "Членестоноги",
    "Различаваш ракообразни, паякообразни и насекоми по броя на краката и частите на тялото.",
    ["biology.g7.worms"], 101, T7A);
  R("biology.g7.insects", "biology.g7.invertebrates", 7, 25, "Развитие на насекомите",
    "Сравняваш развитие с пълно и с непълно превръщане и научаваш ролята на насекомите.",
    ["biology.g7.arthropods"], 101, T7A);
  R("biology.g7.chordate-traits", "biology.g7.chordates", 7, 26, "Белези на хордовите",
    "Научаваш общите белези на хордовите и защо гръбначните са най-голямата им група.",
    ["biology.g7.arthropods"], 101, T7A);
  R("biology.g7.fish", "biology.g7.chordates", 7, 27, "Риби",
    "Описваш как рибите са пригодени за живот във водата: хриле, перки, плавателен мехур.",
    ["biology.g7.chordate-traits"], 101, T7A);
  R("biology.g7.amphibians", "biology.g7.chordates", 7, 28, "Земноводни",
    "Научаваш как земноводните живеят и във водата, и на сушата и как се развива жабата.",
    ["biology.g7.fish"], 101, T7A);
  R("biology.g7.reptiles", "biology.g7.chordates", 7, 29, "Влечуги",
    "Описваш белезите на влечугите, които им позволяват да живеят изцяло на сушата.",
    ["biology.g7.amphibians"], 101, T7A);
  R("biology.g7.birds", "biology.g7.chordates", 7, 30, "Птици",
    "Описваш как птиците са пригодени за летене и как се грижат за потомството.",
    ["biology.g7.reptiles"], 101, T7A);
  R("biology.g7.mammals", "biology.g7.chordates", 7, 31, "Бозайници",
    "Научаваш белезите на бозайниците и основните им разреди.",
    ["biology.g7.reptiles"], 101, T7A);
  R("biology.g7.vertebrates", "biology.g7.chordates", 7, 32, "Сравнение на гръбначните",
    "Определяш към кой клас гръбначни е животното по белезите му.",
    ["biology.g7.fish", "biology.g7.amphibians", "biology.g7.reptiles", "biology.g7.birds", "biology.g7.mammals"], 101, T7A);
  R("biology.ecology.ecosystem", "biology.g7.environment", 7, 33, "Екосистема и връзки в нея",
    "Научаваш какво е екосистема, кои са живите и неживите фактори и как организмите са свързани.",
    ["biology.ecology.food-chains"], 101, T7B);
  R("biology.g7.organisms-and-people", "biology.g7.environment", 7, 34, "Организмите и човекът",
    "Свързваш бактерии, гъби, растения и животни с дейности на човека: храна, лекарства, земеделие.",
    ["biology.g7.bacteria", "biology.g7.fungi"], 101, T7B);
  R("biology.g7.biodiversity", "biology.g7.environment", 7, 35, "Биоразнообразие и защитени територии",
    "Описваш биоразнообразието на България, националните паркове и защитените видове.",
    ["biology.ecology.ecosystem"], 102, T7B);
  R("biology.g7.human-impact", "biology.g7.environment", 7, 36, "Човекът и природата: последици и устойчиво развитие",
    "Прогнозираш последиците от действията на човека върху природата и какво е устойчиво развитие.",
    ["biology.g7.biodiversity"], 101, T7B);
  R("biology.g7.environment-health", "biology.g7.environment", 7, 37, "Околната среда и здравето",
    "Научаваш как замърсеният въздух, вода и храна влияят на здравето и как да се пазим.",
    ["biology.g7.human-impact"], 101, T7B);
  R("biology.g7.lab-skills", "biology.g7.environment", 7, 38, "Наблюдения и опити по биология",
    "Планираш наблюдение, водиш записки и разчиташ таблица и графика с резултати.",
    ["biology.cells.microscope"], 102, T7C);
  R("biology.g7.first-aid", "biology.g7.environment", 7, 39, "Здравословен живот и долекарска помощ",
    "Научаваш правилния ред на действия при рана, кръвотечение, изгаряне и ухапване и правила за здраве.",
    ["biology.g7.environment-health"], 102, T7C);

  /* ---- 8. клас ---- */
  R("biology.g8.human-mammal", "biology.g8.organism", 8, 1, "Човекът — бозайник",
    "Доказваш, че човекът е бозайник, и научаваш кои белези го отличават от другите бозайници.",
    ["biology.g7.mammals"], 103, T8);
  R("biology.g8.tissues", "biology.g8.organism", 8, 2, "Тъкани и системи в тялото",
    "Различаваш четирите вида тъкани при човека и системите от органи.",
    ["biology.g7.tissues"], 103, T8);
  R("biology.g8.skeleton", "biology.g8.movement", 8, 3, "Скелет и кости",
    "Описваш частите на скелета, строежа на костта и видовете връзки между костите.",
    ["biology.g8.tissues", "nature.g6.musculoskeletal"], 103, T8);
  R("biology.g8.muscles", "biology.g8.movement", 8, 4, "Мускули и движение",
    "Научаваш как работят мускулите по двойки и как да пазиш опорно-двигателната система.",
    ["biology.g8.skeleton"], 103, T8);
  R("biology.g8.blood", "biology.g8.internal", 8, 5, "Кръв и имунитет",
    "Описваш състава на кръвта, кръвните групи и как имунитетът и ваксините ни пазят.",
    ["biology.g8.tissues"], 103, T8);
  R("biology.body.circulation", "biology.g8.internal", 8, 6, "Кръв и кръвообращение",
    "Научаваш строежа на сърцето, видовете съдове и кръвни клетки и смяташ пулс.",
    ["biology.body.respiration", "math.arith.multiplication-table"], 103, T8);
  R("biology.body.respiration", "biology.g8.internal", 8, 7, "Дишане",
    "Научаваш пътя на въздуха, газообмена в белия дроб и как става вдишването.",
    ["biology.cells.organelles"], 103, T8);
  R("biology.body.digestion", "biology.g8.internal", 8, 8, "Храносмилане",
    "Проследяваш пътя на храната и научаваш къде и как се разгражда и всмуква.",
    ["biology.cells.unicellular"], 103, T8);
  R("biology.body.nutrition", "biology.g8.internal", 8, 9, "Здравословно хранене",
    "Научаваш кои са хранителните вещества, колко енергия дават и как да се храниш здравословно.",
    ["biology.body.digestion", "math.decimals.intro"], 103, T8);
  R("biology.g8.metabolism", "biology.g8.internal", 8, 10, "Обмяна на веществата и енергията",
    "Научаваш как тялото използва храната за градеж и енергия и защо са нужни витамините.",
    ["biology.body.nutrition", "biology.body.respiration"], 103, T8);
  R("biology.g8.excretion", "biology.g8.internal", 8, 11, "Отделителна система",
    "Описваш как бъбреците пречистват кръвта и образуват урина.",
    ["biology.body.circulation", "nature.g5.human-excretion"], 103, T8);
  R("biology.g8.skin", "biology.g8.internal", 8, 12, "Кожа",
    "Научаваш строежа и задачите на кожата и как да я пазиш от слънце и рани.",
    ["biology.g8.tissues"], 103, T8);
  R("biology.g8.nervous", "biology.g8.regulation", 8, 13, "Нервна система и рефлекси",
    "Описваш частите на нервната система, неврона и рефлексната дъга.",
    ["biology.g8.tissues", "nature.g6.nervous-system"], 103, T8);
  R("biology.g8.brain", "biology.g8.regulation", 8, 14, "Главен мозък, сън и памет",
    "Научаваш задачите на дяловете на главния мозък и защо сънят е важен.",
    ["biology.g8.nervous"], 103, T8);
  R("biology.g8.eye", "biology.g8.regulation", 8, 15, "Зрение",
    "Описваш строежа на окото, как се получава образът и как да пазиш зрението си.",
    ["biology.g8.nervous"], 103, T8);
  R("biology.g8.ear", "biology.g8.regulation", 8, 16, "Слух и равновесие",
    "Описваш частите на ухото и как шумът уврежда слуха.",
    ["biology.g8.nervous"], 103, T8);
  R("biology.g8.endocrine", "biology.g8.regulation", 8, 17, "Жлези с вътрешна секреция",
    "Научаваш кои са жлезите с вътрешна секреция, какви хормони отделят и какво регулират.",
    ["biology.g8.nervous"], 103, T8);
  R("biology.g8.reproduction", "biology.g8.health", 8, 18, "Размножаване и развитие на човека",
    "Описваш половата система, оплождането, развитието на зародиша и промените в пубертета.",
    ["biology.g8.endocrine", "nature.g6.human-development"], 103, T8);
  R("biology.g8.infections", "biology.g8.health", 8, 19, "Заразни болести и превенция",
    "Научаваш как се предават заразните болести и как да се пазим от тях.",
    ["biology.g8.blood", "biology.g7.viruses"], 103, T8);
  R("biology.g8.risk", "biology.g8.health", 8, 20, "Вредни навици и рисково поведение",
    "Научаваш как тютюнът, алкохолът и наркотиците увреждат тялото и как да кажеш „не“.",
    ["biology.body.respiration", "biology.g8.nervous"], 103, T8);

  /* ---- 9. клас ---- */
  R("biology.g9.elements", "biology.g9.chemistry", 9, 1, "Химични елементи и вода в клетката",
    "Научаваш кои елементи изграждат живите организми и защо водата е важна за клетката.",
    ["biology.cells.organelles", "chemistry.atoms.elements"], 103, T9);
  R("biology.g9.carbohydrates-lipids", "biology.g9.chemistry", 9, 2, "Въглехидрати и липиди",
    "Различаваш видовете въглехидрати и липиди и тяхната роля в клетката.",
    ["biology.g9.elements"], 103, T9);
  R("biology.g9.proteins", "biology.g9.chemistry", 9, 3, "Белтъци и ензими",
    "Научаваш как са изградени белтъците от аминокиселини и как ензимите ускоряват реакциите.",
    ["biology.g9.elements"], 103, T9);
  R("biology.genetics.dna", "biology.g9.chemistry", 9, 4, "ДНК, гени и хромозоми",
    "Научаваш как е устроена ДНК, правилото за комплементарност и какво са ген и хромозома.",
    ["biology.cells.organelles", "math.percent.intro"], 103, T9);
  R("biology.g9.rna-atp", "biology.g9.chemistry", 9, 5, "РНК и АТФ",
    "Сравняваш РНК с ДНК и научаваш защо АТФ е „енергийната валута“ на клетката.",
    ["biology.genetics.dna"], 103, T9);
  R("biology.g9.prokaryotes-eukaryotes", "biology.g9.structure", 9, 6, "Прокариотна и еукариотна клетка",
    "Сравняваш клетките без ядро и с ядро и даваш примери за организми с всяка от тях.",
    ["biology.cells.organelles", "biology.g7.bacteria"], 104, T9);
  R("biology.g9.membrane", "biology.g9.structure", 9, 7, "Клетъчна мембрана и транспорт",
    "Описваш строежа на мембраната и как веществата влизат и излизат: дифузия, осмоза, активен транспорт.",
    ["biology.g9.carbohydrates-lipids", "biology.g9.proteins", "nature.g5.diffusion"], 104, T9);
  R("biology.g9.organelles", "biology.g9.structure", 9, 8, "Органели на еукариотната клетка",
    "Свързваш всеки органел със задачата му: ядро, митохондрии, пластиди, рибозоми, ЕПМ, апарат на Голджи.",
    ["biology.g9.prokaryotes-eukaryotes"], 104, T9);
  R("biology.g9.viruses", "biology.g9.structure", 9, 9, "Вирусите — неклетъчна форма на живот",
    "Описваш строежа и размножаването на вирусите и как действат ваксините.",
    ["biology.g7.viruses", "biology.genetics.dna"], 103, T9);
  R("biology.g9.photosynthesis", "biology.g9.metabolism", 9, 10, "Фотосинтеза: двете фази",
    "Описваш светлинната и тъмнинната фаза на фотосинтезата и какво се получава във всяка.",
    ["biology.ecology.photosynthesis", "biology.g9.rna-atp"], 104, T9);
  R("biology.g9.respiration", "biology.g9.metabolism", 9, 11, "Клетъчно дишане",
    "Сравняваш кислородното и безкислородното разграждане на глюкозата и колко АТФ дават.",
    ["biology.g9.rna-atp", "biology.g9.carbohydrates-lipids"], 104, T9);
  R("biology.g9.protein-synthesis", "biology.g9.metabolism", 9, 12, "Биосинтеза на белтък",
    "Проследяваш пътя от ген до белтък: транскрипция, транслация и генетичен код.",
    ["biology.g9.rna-atp", "biology.g9.proteins"], 104, T9);
  R("biology.g9.cell-cycle", "biology.g9.division", 9, 13, "Клетъчен цикъл",
    "Научаваш етапите на клетъчния цикъл и защо ДНК се удвоява преди деленето.",
    ["biology.genetics.dna"], 104, T9);
  R("biology.genetics.cell-division", "biology.g9.division", 9, 14, "Делене на клетката: митоза и мейоза",
    "Сравняваш митоза и мейоза и смяташ броя хромозоми в телесни клетки и гамети.",
    ["biology.genetics.dna", "biology.cells.unicellular"], 104, T9);
  R("biology.g9.biotech", "biology.g9.division", 9, 15, "Съвременни постижения на биологията",
    "Обсъждаш генното инженерство, клонирането и стволовите клетки — ползи и рискове.",
    ["biology.g9.protein-synthesis", "biology.genetics.cell-division"], 104, T9);

  /* ---- 10. клас ---- */
  R("biology.g10.levels", "biology.g10.multicellular", 10, 1, "Равнища на организация",
    "Подреждаш равнищата от молекула до биосфера и даваш пример за всяко.",
    ["biology.g8.tissues"], 104, T10A);
  R("biology.g10.plant-processes", "biology.g10.multicellular", 10, 2, "Жизнени процеси при растенията",
    "Описваш как растенията се хранят, дишат, пренасят вещества и реагират на средата.",
    ["biology.g10.levels", "biology.g9.photosynthesis"], 104, T10A);
  R("biology.g10.animal-processes", "biology.g10.multicellular", 10, 3, "Жизнени процеси при животните",
    "Проследяваш как храносмилането, дишането и кръвообращението се усложняват от безгръбначните до бозайниците.",
    ["biology.g10.levels", "biology.g7.vertebrates"], 104, T10A);
  R("biology.g10.reproduction", "biology.g10.multicellular", 10, 4, "Безполово и полово размножаване",
    "Сравняваш безполовото и половото размножаване и даваш примери.",
    ["biology.genetics.cell-division"], 104, T10A);
  R("biology.genetics.mendel", "biology.g10.heredity", 10, 5, "Опитите на Мендел",
    "Решаваш задачи за едно кръстосване с решетка на Пънет и смяташ вероятности.",
    ["biology.genetics.cell-division", "math.stats.probability"], 104, T10A);
  R("biology.g10.dihybrid", "biology.g10.heredity", 10, 6, "Дихибридно кръстосване",
    "Решаваш задачи с два белега и откриваш съотношението 9 : 3 : 3 : 1.",
    ["biology.genetics.mendel"], 104, T10A);
  R("biology.g10.sex-linked", "biology.g10.heredity", 10, 7, "Определяне на пола и свързано с пола унаследяване",
    "Обясняваш ролята на X и Y хромозомите и решаваш задачи за далтонизъм и хемофилия.",
    ["biology.genetics.mendel"], 104, T10A);
  R("biology.g10.variation", "biology.g10.heredity", 10, 8, "Изменчивост: модификации и мутации",
    "Различаваш изменчивостта, която не се унаследява, от мутациите и знаеш какво ги предизвиква.",
    ["biology.genetics.mendel"], 104, T10A);
  R("biology.g10.human-genetics", "biology.g10.heredity", 10, 9, "Генетика на човека",
    "Научаваш методите за изучаване на наследствеността при човека и примери за наследствени болести.",
    ["biology.g10.variation", "biology.g10.sex-linked"], 104, T10A);
  R("biology.g10.population", "biology.g10.biosphere", 10, 10, "Популация",
    "Описваш популацията по численост, плътност и възрастов състав и смяташ плътност.",
    ["biology.ecology.ecosystem", "geography.population.density"], 104, T10B);
  R("biology.g10.biocenosis", "biology.g10.biosphere", 10, 11, "Биоценоза и екосистема",
    "Описваш връзките в биоценозата и как екосистемата се променя с времето.",
    ["biology.g10.population"], 104, T10B);
  R("biology.ecology.energy-pyramid", "biology.g10.biosphere", 10, 12, "Енергията във веригата: правило за 10%",
    "Смяташ колко енергия минава от звено на звено в хранителната верига.",
    ["biology.ecology.food-chains", "math.percent.intro"], 104, T10B);
  R("biology.g10.cycles", "biology.g10.biosphere", 10, 13, "Кръговрат на веществата",
    "Проследяваш кръговрата на въглерода, азота и водата в биосферата.",
    ["biology.g10.biocenosis", "biology.g9.photosynthesis"], 104, T10B);
  R("biology.g10.pollution", "biology.g10.biosphere", 10, 14, "Замърсяване на водата, въздуха и почвата",
    "Описваш източниците и последиците от замърсяването и как може да се намали.",
    ["biology.g10.cycles"], 104, T10B);
  R("biology.g10.sustainability", "biology.g10.biosphere", 10, 15, "Опазване на биоразнообразието",
    "Обясняваш защо изчезват видове и как ги пазят защитените територии и Червената книга.",
    ["biology.g10.pollution", "biology.g7.biodiversity"], 104, T10B);
  R("biology.g10.origin-life", "biology.g10.evolution", 10, 16, "Произход на живота",
    "Описваш основните хипотези за произхода на живота на Земята.",
    ["biology.g9.prokaryotes-eukaryotes"], 104, T10C);
  R("biology.g10.darwin", "biology.g10.evolution", 10, 17, "Дарвин и естественият отбор",
    "Обясняваш борбата за съществуване, естествения отбор и приспособяването.",
    ["biology.g10.variation"], 104, T10C);
  R("biology.g10.speciation", "biology.g10.evolution", 10, 18, "Вид и видообразуване",
    "Описваш критериите за вид и как от един вид се образуват нови.",
    ["biology.g10.darwin"], 104, T10C);
  R("biology.g10.evidence", "biology.g10.evolution", 10, 19, "Доказателства за еволюцията",
    "Разпознаваш вкаменелости, хомоложни органи и рудименти като доказателства за еволюцията.",
    ["biology.g10.darwin"], 104, T10C);
  R("biology.g10.human-origin", "biology.g10.evolution", 10, 20, "Произход на човека",
    "Проследяваш основните етапи в еволюцията на човека.",
    ["biology.g10.evidence", "biology.g8.human-mammal"], 104, T10C);

  var G = K.registerGenerator;
  /* Съдържание: урок, задачи, генератор. Мета-данните (клас, раздел, ред, prereqs, източник) са в CAT. */
  var CONTENT = {};
  function add(s) { CONTENT[s.id] = s; }

  /* =================== КЛЕТКАТА =================== */

  add({
    id: "biology.cells.cell", unitId: "biology.cells", grade: 5, title: "Клетката — основа на живота",
    summary: "Научаваш, че живите организми са изградени от клетки, и кои са трите основни части на клетката.",
    prereqs: [],
    lesson: [
      { type: "text", html: "<p>Всички живи организми са изградени от <b>клетки</b>. Клетката е най-малката жива част: тя се храни, диша, расте и се размножава. Нови клетки се получават, когато се делят други клетки.</p>" },
      { type: "text", html: "<p>Почти всяка клетка има три основни части:</p><ul><li><b>клетъчна мембрана</b> — тънка обвивка; пропуска едни вещества и спира други;</li><li><b>цитоплазма</b> — гъста течност, в която стават процесите;</li><li><b>ядро</b> — пази наследствената информация и управлява клетката.</li></ul>" },
      { type: "example", html: "<p>Повечето клетки са много малки — от 0,01 до 0,1 mm. Затова ги разглеждаме с микроскоп. Клетките е видял за пръв път Робърт Хук през 1665 г. в тънък срез от корк.</p>" },
      { type: "tip", html: "<p>Запомни: <b>мембраната</b> е граница, <b>цитоплазмата</b> е вътрешна среда, <b>ядрото</b> е „център за управление“.</p>" }
    ],
    exercises: [
      C("Коя е най-малката жива част на организма?", ["атомът", "клетката", "органът", "тъканта"], 1,
        ["Атомите сами по себе си не са живи.", "Органите и тъканите са изградени от по-малки живи части. Как се наричат те?"],
        "Клетката е най-малката жива част. Тя се храни, диша, расте и се размножава."),
      C("Коя част на клетката пази наследствената информация?", ["цитоплазмата", "мембраната", "ядрото", "вакуолата"], 2,
        ["Тази част управлява работата на клетката.", "Под микроскоп тя е кръгло тяло, често в средата на клетката."],
        "Ядрото пази наследствената информация и управлява клетката."),
      T("Как се нарича тънката обвивка, която отделя клетката от околната среда?", ["мембрана", "мембраната", "клетъчна мембрана", "клетъчната мембрана", "плазмена мембрана"],
        ["Тя пропуска едни вещества и спира други.", "Думата започва с „мем…“."],
        "Това е клетъчната мембрана."),
      T("Как се нарича гъстата течност, която изпълва клетката?", ["цитоплазма", "цитоплазмата"],
        ["В нея се намират ядрото и другите части на клетката.", "Думата започва с „цито…“."],
        "Това е цитоплазмата. В нея стават процесите в клетката."),
      M("Кои от изброените са живи организми, изградени от клетки?", ["дъб", "камък", "гъба", "бактерия", "вода", "куче"], [0, 2, 3, 5],
        ["Живите организми се хранят, дишат, растат и се размножават.", "Камъкът и водата не растат и не се размножават."],
        "Дъбът, гъбата, бактерията и кучето са живи и са изградени от клетки. Камъкът и водата не са живи."),
      C("Кой учен пръв е видял и назовал клетките през 1665 г.?", ["Чарлз Дарвин", "Робърт Хук", "Грегор Мендел", "Луи Пастьор"], 1,
        ["Той разглеждал тънък срез от корк с микроскоп, който сам направил.", "Името му започва с „Робърт…“."],
        "Робърт Хук видял в корка малки „килийки“ и ги нарекъл клетки."),
      M("Кои твърдения за клетката са верни?", ["Всички живи организми са изградени от клетки.", "Нови клетки се получават чрез делене на други клетки.", "Повечето клетки се виждат с просто око.", "Клетката може да расте."], [0, 1, 3],
        ["Помисли колко голяма е обикновената клетка: от 0,01 до 0,1 mm.", "Само едно твърдение е грешно — това за размера."],
        "Вярно е, че организмите са от клетки, че клетките се делят и растат. Повечето клетки обаче се виждат само с микроскоп.")
    ]
  });

  G("bioMicroscope", function (rng) {
    var oc = pick(rng, [5, 10, 15, 20]), ob = pick(rng, [4, 10, 40, 100]), mag = oc * ob, k = ri(rng, 0, 4);
    if (k === 0) {
      return num("Окулярът увеличава " + oc + " пъти, а обективът — " + ob + " пъти. Колко пъти увеличава микроскопът?", mag,
        ["Общото увеличение = увеличение на окуляра · увеличение на обектива.", oc + " · " + ob + " = ?"],
        oc + " · " + ob + " = " + mag + ". Микроскопът увеличава " + mag + " пъти.", "пъти");
    }
    if (k === 1) {
      return num("Микроскопът увеличава " + mag + " пъти. Окулярът е " + oc + "×. Колко пъти увеличава обективът?", ob,
        ["Окуляр · обектив = общо увеличение.", oc + " · ? = " + mag + ". Раздели " + mag + " на " + oc + "."],
        mag + " : " + oc + " = " + ob + ". Обективът увеличава " + ob + " пъти.", "пъти");
    }
    if (k === 2) {
      return num("Микроскопът увеличава " + mag + " пъти. Обективът е " + ob + "×. Колко пъти увеличава окулярът?", oc,
        ["Окуляр · обектив = общо увеличение.", "? · " + ob + " = " + mag + ". Раздели " + mag + " на " + ob + "."],
        mag + " : " + ob + " = " + oc + ". Окулярът увеличава " + oc + " пъти.", "пъти");
    }
    if (k === 3) {
      var r = pick(rng, [2, 5, 10, 20, 25, 50, 100]), imgUm = r * mag, imgMm = imgUm / 1000;
      return num("Под увеличение " + mag + " пъти клетка изглежда голяма " + fmt(imgMm) + " mm. Колко микрометра е реалният ѝ размер? (1 mm = 1000 µm)", r,
        ["Първо превърни в микрометри: " + fmt(imgMm) + " mm = " + imgUm + " µm.", "Реален размер = видим размер : увеличение. " + imgUm + " : " + mag + " = ?"],
        fmt(imgMm) + " mm = " + imgUm + " µm; " + imgUm + " : " + mag + " = " + r + " µm.", "µm");
    }
    var ocs = [5, 10, 15, 20], obs = [4, 10, 40, 100], combos = [], prods = {}, guard = 0;
    while (combos.length < 4 && guard++ < 200) {
      var a = pick(rng, ocs), b = pick(rng, obs);
      if (prods[a * b]) continue;
      prods[a * b] = 1; combos.push([a, b]);
    }
    var best = combos[0];
    combos.forEach(function (c) { if (c[0] * c[1] > best[0] * best[1]) best = c; });
    function lbl(c) { return "окуляр " + c[0] + "× и обектив " + c[1] + "×"; }
    var list = combos.map(function (c) { return lbl(c) + " = " + (c[0] * c[1]); }).join("; ");
    return choiceEx(rng, "Коя двойка лещи дава най-голямо увеличение?", lbl(best),
      combos.filter(function (c) { return c !== best; }).map(lbl),
      ["Пресметни за всяка двойка: окуляр · обектив.", "Сравни произведенията. Най-голямото е " + (best[0] * best[1]) + "."],
      list + ". Най-голямо е увеличението " + (best[0] * best[1]) + " пъти.");
  });

  add({
    id: "biology.cells.microscope", unitId: "biology.cells", grade: 5, title: "Микроскоп и увеличение",
    summary: "Научаваш частите на микроскопа и как се смята общото увеличение.",
    prereqs: ["biology.cells.cell", "math.arith.multiplication-table"],
    lesson: [
      { type: "text", html: "<p>Светлинният микроскоп има две групи лещи: <b>окуляр</b> (до окото) и <b>обектив</b> (до препарата). Препаратът стои на <b>предметната масичка</b>, а светлината идва отдолу.</p>" },
      { type: "text", html: "<p><b>Общо увеличение = увеличение на окуляра · увеличение на обектива</b></p>" },
      { type: "example", html: "<p>Окуляр 10× и обектив 40×: 10 · 40 = <b>400 пъти</b>.<br>Клетка, голяма 20 µm, ще изглежда голяма 20 · 400 = 8000 µm = 8 mm.</p>" },
      { type: "tip", html: "<p>1 mm = 1000 µm (микрометра). Започвай наблюдението с най-слабия обектив, после минавай към по-силен.</p>" }
    ],
    exercises: [
      N("Окулярът увеличава 10 пъти, а обективът — 40 пъти. Колко пъти увеличава микроскопът?", 400,
        ["Общото увеличение = окуляр · обектив.", "10 · 40 = ?"], "10 · 40 = 400 пъти.", "пъти"),
      N("Окулярът е 15×, а обективът е 10×. Колко пъти увеличава микроскопът?", 150,
        ["Умножи увеличението на окуляра по това на обектива.", "15 · 10 = ?"], "15 · 10 = 150 пъти.", "пъти"),
      N("Микроскопът увеличава 1000 пъти, а окулярът е 10×. Колко пъти увеличава обективът?", 100,
        ["Окуляр · обектив = 1000.", "10 · ? = 1000. Раздели 1000 на 10."], "1000 : 10 = 100. Обективът е 100×.", "пъти"),
      C("Коя част на микроскопа е най-близо до окото?", ["обективът", "окулярът", "предметната масичка", "огледалото"], 1,
        ["Името ѝ идва от латинската дума за „око“ — oculus.", "Око — ок…"],
        "Окулярът е до окото, а обективът е до препарата."),
      M("Кои части на микроскопа имат лещи, които увеличават?", ["окуляр", "обектив", "предметна масичка", "статив"], [0, 1],
        ["Увеличават само лещите.", "Масичката държи препарата, а стативът държи целия микроскоп."],
        "Лещи има в окуляра и в обектива."),
      C("С кой обектив е правилно да започнеш наблюдението?", ["с най-силния", "с най-слабия", "няма значение"], 1,
        ["Първо трябва да намериш обекта.", "Слабият обектив показва по-голяма част от препарата."],
        "Започваме с най-слабия обектив: полето е по-голямо и лесно намираме обекта. После минаваме към по-силен."),
      N("Под увеличение 100 пъти една клетка изглежда голяма 5 mm. Колко милиметра е реалният ѝ размер?", 0.05,
        ["Реален размер = видим размер : увеличение.", "5 : 100 = ?"], "5 : 100 = 0,05 mm. Това са 50 µm.", "mm", 0.0001)
    ],
    generator: "bioMicroscope"
  });

  add({
    id: "biology.cells.organelles", unitId: "biology.cells", grade: 6, title: "Органели на клетката",
    summary: "Научаваш кои са малките части в цитоплазмата и каква работа върши всяка.",
    prereqs: ["biology.cells.cell"],
    lesson: [
      { type: "text", html: "<p>В цитоплазмата има малки части, всяка със своя задача. Наричат се <b>органели</b> — „малки органи“ на клетката.</p>" },
      { type: "text", html: "<ul><li><b>Митохондрии</b> — „електроцентралите“ на клетката. В тях при дишането се освобождава енергия.</li><li><b>Хлоропласти</b> — зелени, съдържат <b>хлорофил</b>. В тях става фотосинтезата. Има ги в растенията, но не и в животните.</li><li><b>Вакуола</b> — мехурче с клетъчен сок (вода и разтворени вещества).</li><li><b>Рибозоми</b> — много малки зрънца. В тях се образуват белтъци.</li></ul>" },
      { type: "example", html: "<p>Мускулните клетки работят много и имат много митохондрии. Клетките в листа са на светло и имат много хлоропласти.</p>" },
      { type: "tip", html: "<p>Свързвай органела с работата му: енергия → митохондрии; фотосинтеза → хлоропласти; белтъци → рибозоми.</p>" }
    ],
    exercises: [
      C("В кой органел се освобождава енергия при клетъчното дишане?", ["хлоропласт", "митохондрия", "вакуола", "рибозома"], 1,
        ["Наричат го „електроцентралата“ на клетката.", "Името му започва с „мито…“."],
        "В митохондриите при дишането се освобождава енергия."),
      C("В кой органел става фотосинтезата?", ["ядро", "митохондрия", "хлоропласт", "рибозома"], 2,
        ["Фотосинтезата има нужда от зелено вещество, което поема светлината.", "Органелът е зелен и започва с „хлоро…“."],
        "Фотосинтезата става в хлоропластите."),
      T("Как се наричат органелите, в които се образуват белтъци?", ["рибозоми", "рибозома", "рибозомите"],
        ["Те са много малки — като зрънца.", "Думата започва с „рибо…“."],
        "Белтъците се образуват в рибозомите."),
      T("Как се нарича зеленото вещество в хлоропластите, което поема светлината?", ["хлорофил", "хлорофилът", "хлорофила"],
        ["То дава зеления цвят на листата.", "Думата започва с „хлоро…“ и завършва на „…фил“."],
        "Това е хлорофилът."),
      M("Кои части има и в растителната, и в животинската клетка?", ["митохондрии", "хлоропласти", "рибозоми", "ядро"], [0, 2, 3],
        ["Хлоропластите служат за фотосинтеза.", "Животните не правят фотосинтеза."],
        "Митохондрии, рибозоми и ядро има и в двата вида клетки. Хлоропласти има само в растителните."),
      C("Защо мускулните клетки имат много митохондрии?", ["за да правят фотосинтеза", "защото им трябва много енергия", "за да пазят вода", "за да се делят по-бавно"], 1,
        ["Мускулите работят много.", "Кой органел освобождава енергия?"],
        "Мускулите имат нужда от много енергия, а тя се освобождава в митохондриите."),
      C("Какво има във вакуолата?", ["клетъчен сок", "хлорофил", "наследствена информация", "въздух"], 0,
        ["Вакуолата е мехурче с течност.", "Течността е вода с разтворени вещества. Как се нарича?"],
        "Вакуолата съдържа клетъчен сок — вода с разтворени вещества.")
    ]
  });

  add({
    id: "biology.cells.plant-animal", unitId: "biology.cells", grade: 6, title: "Растителна и животинска клетка",
    summary: "Сравняваш растителната и животинската клетка: какво е общо и какво е различно.",
    prereqs: ["biology.cells.organelles"],
    lesson: [
      { type: "text", html: "<p>Растителната и животинската клетка имат мембрана, цитоплазма, ядро, митохондрии и рибозоми. Но има и разлики:</p>" },
      { type: "text", html: "<table><tr><th>Част</th><th>Растителна</th><th>Животинска</th></tr><tr><td>Клетъчна стена от целулоза</td><td>има</td><td>няма</td></tr><tr><td>Хлоропласти</td><td>има (в зелените части)</td><td>няма</td></tr><tr><td>Вакуола</td><td>една голяма</td><td>малки или няма</td></tr><tr><td>Форма</td><td>постоянна</td><td>променлива</td></tr></table>" },
      { type: "example", html: "<p>Клетките от кожицата на лука нямат хлоропласти, защото луковицата е под земята. Но имат клетъчна стена и голяма вакуола — значи са растителни.</p>" },
      { type: "tip", html: "<p>Клетъчната стена е здрава и пази формата на клетката. Затова растенията стоят изправени, макар да нямат скелет.</p>" }
    ],
    exercises: [
      M("Кои части има само растителната клетка?", ["клетъчна стена", "ядро", "хлоропласти", "мембрана", "голяма вакуола"], [0, 2, 4],
        ["Ядро и мембрана има във всички клетки на растенията и животните.", "Помисли кое служи за фотосинтеза и кое пази формата."],
        "Само растителната клетка има клетъчна стена, хлоропласти и голяма вакуола."),
      C("От какво вещество е изградена клетъчната стена на растенията?", ["целулоза", "нишесте", "белтък", "мазнина"], 0,
        ["Това вещество е в хартията и памука.", "Започва с „цел…“."],
        "Клетъчната стена на растенията е от целулоза."),
      C("Клетка има мембрана, ядро и митохондрии, но няма клетъчна стена и хлоропласти. Каква е тя?", ["растителна", "животинска", "не може да се каже"], 1,
        ["Кой вид клетка няма клетъчна стена?", "Растителните клетки винаги имат клетъчна стена."],
        "Без клетъчна стена и без хлоропласти — това е животинска клетка."),
      C("Клетките от кожицата на лука нямат хлоропласти. Растителни ли са?", ["Да — имат клетъчна стена и голяма вакуола.", "Не — без хлоропласти клетката е животинска.", "Не — това са клетки на гъба."], 0,
        ["Хлоропласти има само в зелените, осветени части на растението.", "Провери за другите белези: стена и голяма вакуола."],
        "Луковицата е под земята и няма хлоропласти. Клетките ѝ имат стена и голяма вакуола, значи са растителни."),
      T("Коя част пази постоянната форма на растителната клетка?", ["клетъчна стена", "клетъчната стена", "стена", "стената"],
        ["Тази част е твърда и е извън мембраната.", "Тя е от целулоза: „клетъчна …“."],
        "Клетъчната стена пази формата на растителната клетка."),
      M("Кои части имат и растителната, и животинската клетка?", ["мембрана", "цитоплазма", "клетъчна стена", "ядро", "митохондрии"], [0, 1, 3, 4],
        ["Има само една част, която е само в растителната клетка.", "Кое няма животинската клетка?"],
        "Мембрана, цитоплазма, ядро и митохондрии има и в двете клетки. Клетъчна стена има само растителната."),
      C("Защо животинската клетка няма хлоропласти?", ["защото животните не правят фотосинтеза", "защото е по-голяма", "защото няма ядро", "защото живее на тъмно"], 0,
        ["За какво служат хлоропластите?", "Животните приемат храната наготово."],
        "Хлоропластите служат за фотосинтеза. Животните не правят фотосинтеза, а приемат храна наготово.")
    ]
  });

  add({
    id: "biology.cells.unicellular", unitId: "biology.cells", grade: 6, title: "Едноклетъчни и многоклетъчни",
    summary: "Различаваш едноклетъчни и многоклетъчни организми и нивата клетка, тъкан, орган, система.",
    prereqs: ["biology.cells.cell"],
    lesson: [
      { type: "text", html: "<p><b>Едноклетъчните</b> организми са само от една клетка. Тя върши всичко: храни се, движи се, размножава се. Такива са бактериите, амебата, чехълчето, еуглената, дрождите.</p>" },
      { type: "text", html: "<p>В <b>многоклетъчните</b> организми клетките си поделят работата. Нивата са:</p><ol><li><b>клетка</b>;</li><li><b>тъкан</b> — клетки с еднакъв строеж и обща работа;</li><li><b>орган</b> — няколко тъкани заедно (сърце, лист);</li><li><b>система от органи</b> — органи с обща задача;</li><li><b>организъм</b>.</li></ol>" },
      { type: "example", html: "<p>Мускулна клетка → мускулна тъкан → сърце → кръвоносна система → човек.</p>" },
      { type: "tip", html: "<p>Едноклетъчните се размножават най-често с делене: една клетка става две.</p>" }
    ],
    exercises: [
      M("Кои организми са едноклетъчни?", ["амеба", "бактерия", "дъб", "чехълче", "жаба", "дрожди"], [0, 1, 3, 5],
        ["Едноклетъчните се виждат само с микроскоп.", "Дъбът и жабата са изградени от милиони клетки."],
        "Амебата, бактерията, чехълчето и дрождите са едноклетъчни."),
      T("Как се нарича група клетки с еднакъв строеж и обща работа?", ["тъкан", "тъканта", "тъкани"],
        ["Това ниво е между клетката и органа.", "Пример: мускулна …, нервна …"],
        "Това е тъкан."),
      C("Кой е правилният ред от по-простото към по-сложното?", ["клетка → тъкан → орган → система → организъм", "клетка → орган → тъкан → система → организъм", "тъкан → клетка → орган → организъм → система", "организъм → система → орган → тъкан → клетка"], 0,
        ["Започни от най-малката жива част.", "Тъканите изграждат органите, а органите — системите."],
        "Клетка → тъкан → орган → система от органи → организъм."),
      C("Какво е листът на растението?", ["клетка", "тъкан", "орган", "организъм"], 2,
        ["Листът е изграден от няколко вида тъкани.", "Сърцето и листът са на едно и също ниво."],
        "Листът е орган — в него има няколко вида тъкани."),
      N("Една бактерия се дели на две на всеки 20 минути. Колко бактерии ще има след 1 час, ако в началото е една?", 8,
        ["За 60 минути бактериите ще се разделят 60 : 20 = 3 пъти.", "1 → 2 → 4 → ?"],
        "След 3 делéния: 1 · 2 · 2 · 2 = 8 бактерии.", "бактерии"),
      C("Сърцето и кръвоносните съдове заедно образуват…", ["тъкан", "орган", "система от органи", "клетка"], 2,
        ["Сърцето е един орган. Съдовете също са органи.", "Няколко органа с обща задача образуват…"],
        "Сърцето и съдовете образуват кръвоносната система — система от органи."),
      C("Как се размножава най-често амебата?", ["с делене на две", "със семена", "със спори", "с яйца"], 0,
        ["Амебата е едноклетъчна.", "Една клетка става две."],
        "Амебата се размножава с делене: от една клетка стават две.")
    ]
  });

  /* =================== РАСТЕНИЯ И ЕКОСИСТЕМИ =================== */

  add({
    id: "biology.ecology.photosynthesis", unitId: "biology.ecology", grade: 6, title: "Фотосинтеза",
    summary: "Научаваш как зелените растения правят храна от вода и въглероден диоксид със светлина.",
    prereqs: ["biology.cells.plant-animal"],
    lesson: [
      { type: "text", html: "<p><b>Фотосинтеза</b> е процесът, при който зелените растения правят хранителни вещества с помощта на светлината. Тя става в хлоропластите, най-много в листата.</p>" },
      { type: "example", html: "<p><b>въглероден диоксид + вода → глюкоза + кислород</b> (със светлина и хлорофил)<br>Въглеродният диоксид влиза през <b>устицата</b> на листа, а водата идва от корена.</p>" },
      { type: "text", html: "<p>Растенията и <b>дишат</b> — денем и нощем. При дишането поемат кислород и отделят въглероден диоксид. Денем фотосинтезата е по-силна, затова растението отделя повече кислород, отколкото поема.</p>" },
      { type: "tip", html: "<p>Глюкозата се превръща в нишесте и се запасява. Проба: капка йод оцветява нишестето в синьо-виолетово.</p>" }
    ],
    exercises: [
      M("Какво е нужно на растението за фотосинтезата?", ["светлина", "въглероден диоксид", "вода", "кислород", "хлорофил"], [0, 1, 2, 4],
        ["Спомни си схемата на фотосинтезата: кои вещества влизат и кое се отделя?", "Въглероден диоксид + вода → глюкоза + кислород, при светлина и с хлорофил."],
        "Нужни са светлина, хлорофил, въглероден диоксид и вода. Кислородът се отделя."),
      M("Кои вещества се образуват при фотосинтезата?", ["глюкоза", "кислород", "въглероден диоксид", "вода"], [0, 1],
        ["Въглеродният диоксид и водата са в началото на схемата.", "Вдясно от стрелката: глюкоза + …"],
        "При фотосинтезата се образуват глюкоза и кислород."),
      C("Кой газ отделят зелените растения при фотосинтезата?", ["кислород", "въглероден диоксид", "азот", "водород"], 0,
        ["Този газ ни е нужен, за да дишаме.", "Растенията поемат въглероден диоксид и отделят…"],
        "При фотосинтезата растенията отделят кислород."),
      T("Как се наричат малките отвори на листа, през които влизат и излизат газове?", ["устица", "устицата", "устици", "устиците"],
        ["Те са най-много от долната страна на листа.", "Думата прилича на „уста“."],
        "Това са устицата."),
      C("Какво става с растение, оставено дълго на пълна тъмнина?", ["расте по-бързо", "не може да прави фотосинтеза и отслабва", "прави повече нишесте", "спира да диша"], 1,
        ["Какво е нужно за фотосинтезата?", "Без светлина няма фотосинтеза, а растението продължава да харчи храна при дишането."],
        "Без светлина няма фотосинтеза. Растението харчи запасите си и отслабва."),
      C("Лист е бил на светло. Капваме йод и листът става синьо-виолетов. Какво показва това?", ["в листа има нишесте", "в листа има вода", "в листа има кислород", "листът е мъртъв"], 0,
        ["Йодът е проба за едно определено вещество.", "Глюкозата от фотосинтезата се превръща в…"],
        "Йодът оцветява нишестето в синьо-виолетово. Значи листът е правил фотосинтеза."),
      C("Кога дишат растенията?", ["само денем", "само нощем", "и денем, и нощем", "само през пролетта"], 2,
        ["Всяка жива клетка има нужда от енергия през цялото време.", "Фотосинтезата е само на светло, а дишането…"],
        "Растенията дишат непрекъснато — и денем, и нощем.")
    ]
  });

  add({
    id: "biology.ecology.food-chains", unitId: "biology.ecology", grade: 6, title: "Хранителни вериги",
    summary: "Съставяш хранителни вериги и различаваш производители, консуматори и разградители.",
    prereqs: ["biology.ecology.photosynthesis"],
    lesson: [
      { type: "text", html: "<p><b>Хранителната верига</b> показва кой кого яде. Стрелката сочи към този, който яде: трева → заек → лисица.</p>" },
      { type: "text", html: "<ul><li><b>Производители</b> — зелените растения. Правят храна чрез фотосинтеза.</li><li><b>Консуматори</b> — животните. Растителноядните са първи консуматори, хищниците, които ги ядат, са втори и т.н.</li><li><b>Разградители</b> — бактерии и гъби. Разграждат мъртвите останки до вещества, които растенията пак използват.</li></ul>" },
      { type: "example", html: "<p>Жито → мишка → змия → орел. Житото е производител, мишката е първи консуматор, змията — втори, орелът — трети.</p>" },
      { type: "tip", html: "<p>Много вериги, които се пресичат, образуват <b>хранителна мрежа</b>.</p>" }
    ],
    exercises: [
      C("Коя хранителна верига е правилна?", ["лисица → заек → трева", "трева → заек → лисица", "заек → трева → лисица", "трева → лисица → заек"], 1,
        ["Веригата започва с растение.", "Стрелката сочи към този, който яде."],
        "Трева → заек → лисица: заекът яде трева, лисицата яде заека."),
      C("Какво е тревата в хранителната верига?", ["производител", "първи консуматор", "втори консуматор", "разградител"], 0,
        ["Тревата сама прави храна.", "Как се наричат организмите, които правят фотосинтеза?"],
        "Тревата е производител — прави храна чрез фотосинтеза."),
      C("Във веригата „водорасли → дафния → риба → чапла“ кой е втори консуматор?", ["водорасли", "дафния", "риба", "чапла"], 2,
        ["Водораслите са производители. Първият консуматор ги яде.", "Дафнията е първи консуматор. Кой я яде?"],
        "Рибата яде дафнията, затова е втори консуматор."),
      M("Кои организми са разградители?", ["гнилостни бактерии", "плесенни гъби", "заек", "бреза", "вълк"], [0, 1],
        ["Разградителите разграждат мъртвите останки.", "Те са бактерии и гъби."],
        "Гнилостните бактерии и плесенните гъби са разградители."),
      T("Как се наричат организмите, които сами правят хранителни вещества чрез фотосинтеза?", ["производители", "производител", "продуценти", "продуцент"],
        ["Това са зелените растения.", "Те „произвеждат“ храна: про…"],
        "Това са производителите."),
      N("Колко звена има веригата „листа → гъсеница → синигер → ястреб“?", 4,
        ["Всеки организъм във веригата е едно звено.", "Преброй организмите."],
        "Звената са 4: листа, гъсеница, синигер, ястреб."),
      C("Какво ще стане с броя на зайците, ако лисиците изчезнат?", ["ще намалее", "ще се увеличи, поне за известно време", "няма да се промени"], 1,
        ["Лисиците ядат зайци.", "Ако никой не ги лови, повече зайци оцеляват."],
        "Без лисиците повече зайци оцеляват и броят им расте. После може да им стигне храната.")
    ]
  });

  add({
    id: "biology.ecology.ecosystem", unitId: "biology.ecology", grade: 6, title: "Екосистема и връзки в нея",
    summary: "Научаваш какво е екосистема, кои са живите и неживите фактори и как организмите са свързани.",
    prereqs: ["biology.ecology.food-chains"],
    lesson: [
      { type: "text", html: "<p><b>Екосистема</b> е едно място (гора, езеро, ливада) с всички организми в него и неживата среда.</p><ul><li><b>Неживи фактори</b>: светлина, температура, вода, въздух, почва.</li><li><b>Живи фактори</b>: растения, животни, гъби, бактерии и връзките между тях.</li></ul>" },
      { type: "text", html: "<p>Връзки между организмите:</p><ul><li><b>хищничество</b> — хищникът лови и изяжда жертвата (вълк и сърна);</li><li><b>паразитизъм</b> — паразитът живее за сметка на гостоприемника (кърлеж и куче);</li><li><b>симбиоза</b> — и двамата печелят (гъба и корен на дърво);</li><li><b>конкуренция</b> — борба за една и съща храна или място.</li></ul>" },
      { type: "tip", html: "<p>Човекът също е част от екосистемите. Замърсяването и изсичането на горите могат да ги нарушат.</p>" }
    ],
    exercises: [
      M("Кои са неживи фактори на средата?", ["светлина", "температура", "заек", "вода", "гъба", "почва"], [0, 1, 3, 5],
        ["Неживите фактори не са организми.", "Заекът и гъбата са живи."],
        "Светлината, температурата, водата и почвата са неживи фактори."),
      C("Кърлеж смуче кръв от куче. Каква е тази връзка?", ["симбиоза", "паразитизъм", "хищничество", "конкуренция"], 1,
        ["Кърлежът живее за сметка на кучето, без да го убива веднага.", "Кърлежът е паразит, а кучето е гостоприемник."],
        "Това е паразитизъм."),
      C("Гъба получава захари от корена на дърво, а дървото получава от гъбата вода и соли. Каква е тази връзка?", ["симбиоза", "паразитизъм", "хищничество", "конкуренция"], 0,
        ["Кой печели в тази връзка?", "И двата организма печелят."],
        "И двамата печелят — това е симбиоза."),
      C("Два вълка се борят за една и съща сърна. Каква е връзката между вълците?", ["симбиоза", "паразитизъм", "конкуренция", "разграждане"], 2,
        ["Вълците искат едно и също нещо.", "Борба за храна или място е…"],
        "Борбата за една и съща храна е конкуренция."),
      T("Как се нарича едно място заедно с всички организми и неживата среда в него?", ["екосистема", "екосистемата"],
        ["Примери: гора, езеро, ливада.", "Думата започва с „еко…“."],
        "Това е екосистема."),
      C("Кое от изброените е екосистема?", ["една жаба", "езеро с всички растения, животни и водата в него", "само водата в езерото", "един камък"], 1,
        ["В екосистемата има и живи, и неживи фактори.", "Търси отговора, в който ги има и двата вида."],
        "Езерото с организмите и водата е екосистема."),
      C("Сова лови мишка. Каква е тази връзка?", ["хищничество", "симбиоза", "паразитизъм", "конкуренция"], 0,
        ["Совата убива и изяжда мишката.", "Совата е хищник, мишката — жертва."],
        "Това е хищничество.")
    ]
  });

  G("bioEnergy", function (rng) {
    var chains = [
      ["трева", "скакалец", "жаба", "змия"],
      ["фитопланктон", "зоопланктон", "малка риба", "щука"],
      ["дъбови листа", "гъсеница", "синигер", "ястреб"],
      ["жито", "мишка", "змия", "орел"],
      ["детелина", "охлюв", "дрозд", "ястреб"],
      ["водорасли", "дафния", "риба", "чапла"]
    ];
    var ch = pick(rng, chains), t = ri(rng, 1, 3), k = ri(rng, 0, 2), p = Math.pow(10, t);
    var chainTxt = ch.join(" → ");
    if (k === 0) {
      var E0 = ri(rng, 2, 90) * 1000, vals = [E0];
      for (var i = 1; i <= t; i++) vals.push(vals[i - 1] / 10);
      return num("Хранителна верига: " + chainTxt + ". Звеното „" + ch[0] + "“ има " + th(E0) + " kJ енергия. Колко kJ стигат до звеното „" + ch[t] + "“ по правилото за 10%?", E0 / p,
        ["При всяка стъпка по веригата остават около 10% — дели на 10.", "От „" + ch[0] + "“ до „" + ch[t] + "“ има " + pl(t, "стъпка", "стъпки") + ": " + th(E0) + " : " + p + " = ?"],
        vals.map(th).join(" → ") + " kJ. До „" + ch[t] + "“ стигат " + th(E0 / p) + " kJ.", "kJ");
    }
    if (k === 1) {
      var x = ri(rng, 1, 5);
      return num("Хранителна верига: " + chainTxt + ". Колко килограма от звеното „" + ch[0] + "“ са нужни, за да наддаде звеното „" + ch[t] + "“ с " + x + " kg? Използвай правилото за 10%.", x * p,
        ["Назад по веригата — умножавай по 10 за всяка стъпка.", "Назад по веригата има " + pl(t, "стъпка", "стъпки") + ": " + x + " · " + p + " = ?"],
        x + " kg · " + p + " = " + (x * p) + " kg от звеното „" + ch[0] + "“.", "kg");
    }
    var E = ri(rng, 2, 90) * 1000;
    return choiceEx(rng, "Хранителна верига: " + chainTxt + ". Звеното „" + ch[0] + "“ има " + th(E) + " kJ енергия. Кое звено получава около " + th(E / p) + " kJ?", ch[t],
      ch.filter(function (c, j) { return j !== t; }),
      ["Всяка стъпка напред по веригата дели енергията на 10.", th(E) + " : " + th(E / p) + " = " + p + ". Колко пъти делим на 10?"],
      th(E) + " : " + p + " = " + th(E / p) + " kJ — това е звеното „" + ch[t] + "“, " + pl(t, "стъпка", "стъпки") + " след „" + ch[0] + "“.");
  });

  add({
    id: "biology.ecology.energy-pyramid", unitId: "biology.ecology", grade: 7, title: "Енергията във веригата: правило за 10%",
    summary: "Смяташ колко енергия минава от звено на звено в хранителната верига.",
    prereqs: ["biology.ecology.food-chains", "math.percent.intro"],
    lesson: [
      { type: "text", html: "<p>Енергията влиза в екосистемата чрез фотосинтезата. По веригата тя минава от звено на звено, но голяма част се губи — за движение, дишане и като топлина.</p>" },
      { type: "text", html: "<p><b>Правило за 10%:</b> към следващото звено преминава само около 10% (една десета) от енергията на предишното.</p>" },
      { type: "example", html: "<p>Тревата има 10 000 kJ.<br>Скакалци: 10% от 10 000 = 1000 kJ.<br>Жаби: 10% от 1000 = 100 kJ.<br>Змия: 10% от 100 = 10 kJ.</p>" },
      { type: "tip", html: "<p>Една стъпка напред по веригата — дели на 10. Една стъпка назад — умножи по 10. Затова веригите рядко имат повече от 4–5 звена.</p>" }
    ],
    exercises: [
      N("Растенията на една ливада имат 50 000 kJ енергия. Колко kJ получават растителноядните животни?", 5000,
        ["Към следващото звено минават около 10%.", "50 000 : 10 = ?"], "10% от 50 000 = 5000 kJ.", "kJ"),
      N("Веригата е трева → заек → лисица. Тревата има 20 000 kJ. Колко kJ стигат до лисицата?", 200,
        ["От тревата до лисицата има 2 стъпки. Всяка дели на 10.", "20 000 : 10 = 2000 (заек); 2000 : 10 = ?"], "20 000 → 2000 → 200 kJ.", "kJ"),
      N("Веригата е трева → мишка → орел. Колко килограма трева са нужни, за да наддаде орелът с 1 kg?", 100,
        ["Назад по веригата — умножи по 10 за всяка стъпка.", "Мишки: 1 · 10 = 10 kg. Трева: 10 · 10 = ?"], "1 kg орел ← 10 kg мишки ← 100 kg трева.", "kg"),
      C("Около колко процента от енергията на едно звено минават към следващото?", ["1%", "10%", "50%", "100%"], 1,
        ["Правилото носи името си от този процент.", "Една десета = ?%"],
        "Минават около 10% — една десета."),
      C("Защо хранителните вериги рядко имат повече от 4–5 звена?", ["Защото енергията намалява много с всяко звено.", "Защото животните ядат само един вид храна.", "Защото растенията не стигат за всички.", "Защото хищниците не ядат други хищници."], 0,
        ["Колко енергия остава след 5 стъпки от 100 000 kJ?", "100 000 → 10 000 → 1000 → 100 → 10 → 1. Енергията почти свършва."],
        "С всяко звено енергията става 10 пъти по-малко. След 4–5 звена не стига за още едно."),
      M("Къде отива енергията, която НЕ минава към следващото звено?", ["за движение", "отделя се като топлина", "за дишане и живот", "връща се в Слънцето"], [0, 1, 2],
        ["Животните харчат енергия всеки ден, за да живеят.", "Само едно от изброените е невъзможно."],
        "Енергията се харчи за движение, дишане и живот и накрая се отделя като топлина. В Слънцето не се връща."),
      N("Веригата е фитопланктон → зоопланктон → малка риба → щука. Фитопланктонът има 100 000 kJ. Колко kJ стигат до щуката?", 100,
        ["От фитопланктона до щуката има 3 стъпки.", "100 000 : 10 : 10 : 10 = ?"], "100 000 → 10 000 → 1000 → 100 kJ.", "kJ")
    ],
    generator: "bioEnergy"
  });

  /* =================== ТЯЛОТО НА ЧОВЕКА =================== */

  add({
    id: "biology.body.digestion", unitId: "biology.body", grade: 8, title: "Храносмилане",
    summary: "Проследяваш пътя на храната и научаваш къде и как се разгражда и всмуква.",
    prereqs: ["biology.cells.unicellular"],
    lesson: [
      { type: "text", html: "<p><b>Храносмилането</b> разгражда храната до малки молекули, които минават в кръвта. Пътят на храната е: <b>уста → гълтач → хранопровод → стомах → тънко черво → дебело черво</b>.</p>" },
      { type: "text", html: "<ul><li>В устата зъбите раздробяват храната, а слюнката започва да разгражда нишестето.</li><li>В стомаха стомашният сок започва да разгражда белтъците.</li><li>В тънкото черво жлъчката (от черния дроб) и сокът на задстомашната жлеза довършват работата. Тук хранителните вещества се <b>всмукват</b> в кръвта.</li><li>В дебелото черво се всмуква главно вода.</li></ul>" },
      { type: "example", html: "<p>Белтъци → аминокиселини.<br>Нишесте → глюкоза.<br>Мазнини → глицерол и мастни киселини.</p>" },
      { type: "tip", html: "<p>Стената на тънкото черво има милиони малки власинки. Те увеличават площта и помагат за всмукването.</p>" }
    ],
    exercises: [
      C("Кой е правилният път на храната?", ["уста → стомах → хранопровод → тънко черво", "уста → хранопровод → стомах → тънко черво → дебело черво", "уста → хранопровод → дебело черво → стомах", "уста → стомах → дебело черво → тънко черво"], 1,
        ["От устата храната минава през една дълга тръба до стомаха.", "След стомаха идва първо тънкото черво."],
        "Уста → (гълтач) → хранопровод → стомах → тънко черво → дебело черво."),
      C("Къде става основното всмукване на хранителните вещества в кръвта?", ["в стомаха", "в тънкото черво", "в дебелото черво", "в хранопровода"], 1,
        ["Там има милиони малки власинки.", "Това е най-дългата част на храносмилателната тръба."],
        "Хранителните вещества се всмукват главно в тънкото черво."),
      T("Кой орган отделя жлъчка?", ["черен дроб", "черният дроб", "черния дроб"],
        ["Това е най-голямата жлеза в тялото.", "Казва се „черен …“."],
        "Жлъчката се отделя от черния дроб."),
      C("Кое вещество започва да се разгражда още в устата от слюнката?", ["нишесте", "белтък", "мазнина", "вода"], 0,
        ["Ако дъвчеш дълго хляб, той става сладък.", "Сладкият вкус идва от глюкозата. От какво се получава тя?"],
        "Слюнката започва да разгражда нишестето."),
      M("Кои органи са част от храносмилателната система?", ["стомах", "бял дроб", "черен дроб", "тънко черво", "сърце"], [0, 2, 3],
        ["Белият дроб е за дишане, а сърцето — за кръвообращение.", "Черният дроб отделя жлъчка за храносмилането."],
        "Стомахът, черният дроб и тънкото черво са част от храносмилателната система."),
      C("До какво се разграждат белтъците?", ["до глюкоза", "до аминокиселини", "до глицерол", "до вода"], 1,
        ["Глюкозата идва от нишестето.", "Белтъците са изградени от…"],
        "Белтъците се разграждат до аминокиселини."),
      C("Какво се всмуква главно в дебелото черво?", ["вода", "белтъци", "мазнини", "нишесте"], 0,
        ["Хранителните вещества вече са всмукани в тънкото черво.", "Остава главно…"],
        "В дебелото черво се всмуква главно вода.")
    ]
  });

  add({
    id: "biology.body.respiration", unitId: "biology.body", grade: 8, title: "Дишане",
    summary: "Научаваш пътя на въздуха, газообмена в белия дроб и как става вдишването.",
    prereqs: ["biology.cells.organelles"],
    lesson: [
      { type: "text", html: "<p>Въздухът минава през: <b>нос → гълтач → гръклян → трахея → бронхи → бял дроб</b>. В белия дроб бронхите завършват с милиони мехурчета — <b>алвеоли</b>.</p>" },
      { type: "text", html: "<p>В алвеолите става <b>газообменът</b>: кислородът минава от въздуха в кръвта, а въглеродният диоксид — от кръвта във въздуха. Кръвта носи кислорода до всяка клетка. В митохондриите кислородът помага да се освободи енергия от глюкозата.</p>" },
      { type: "example", html: "<p><b>Вдишване</b>: диафрагмата се свива и слиза надолу, гръдният кош се разширява, въздухът влиза.<br><b>Издишване</b>: диафрагмата се отпуска, гръдният кош се свива, въздухът излиза.</p>" },
      { type: "tip", html: "<p>Дишай през носа: там въздухът се затопля, овлажнява и пречиства от прах. Тютюнопушенето уврежда алвеолите.</p>" }
    ],
    exercises: [
      C("Къде става газообменът?", ["в трахеята", "в алвеолите", "в носа", "в гръкляна"], 1,
        ["Газообменът е между въздуха и кръвта.", "Това са малките мехурчета в белия дроб."],
        "Газообменът става в алвеолите на белия дроб."),
      C("Кой газ минава от въздуха в кръвта в белия дроб?", ["кислород", "въглероден диоксид", "азот"], 0,
        ["Този газ е нужен на клетките.", "Въглеродният диоксид върви в обратна посока."],
        "Кислородът минава от въздуха в кръвта."),
      T("Как се нарича мускулът под белия дроб, който помага при вдишването?", ["диафрагма", "диафрагмата"],
        ["Той отделя гръдната от коремната кухина.", "Думата започва с „диа…“."],
        "Това е диафрагмата."),
      C("Кой е правилният път на въздуха?", ["нос → гълтач → гръклян → трахея → бронхи → алвеоли", "нос → трахея → гръклян → алвеоли → бронхи", "нос → бронхи → трахея → гръклян → алвеоли", "нос → алвеоли → бронхи → трахея → гръклян"], 0,
        ["Алвеолите са в края на пътя.", "Трахеята се разделя на два бронха."],
        "Нос → гълтач → гръклян → трахея → бронхи → алвеоли."),
      N("Човек в покой прави около 16 вдишвания в минута. Колко вдишвания прави за 1 час?", 960,
        ["1 час = 60 минути.", "16 · 60 = ?"], "16 · 60 = 960 вдишвания.", "вдишвания"),
      M("Какво става при вдишване?", ["диафрагмата се свива и слиза надолу", "гръдният кош се разширява", "въздухът излиза", "гръдният кош се свива"], [0, 1],
        ["При вдишване въздухът влиза.", "За да влезе въздух, гръдният кош трябва да стане по-голям."],
        "При вдишване диафрагмата се свива и слиза, а гръдният кош се разширява."),
      C("Защо е по-добре да дишаме през носа?", ["въздухът се затопля, овлажнява и пречиства", "така влиза повече въглероден диоксид", "така не използваме белия дроб", "няма разлика"], 0,
        ["В носа има косъмчета и лигавица.", "Те задържат праха и затоплят въздуха."],
        "В носа въздухът се затопля, овлажнява и пречиства.")
    ]
  });

  G("bioHeart", function (rng) {
    var k = ri(rng, 0, 3);
    if (k === 0) {
      var s = pick(rng, [10, 15, 20, 30]), f = 60 / s, lo = Math.ceil(54 / f), hi = Math.floor(96 / f);
      var c = ri(rng, lo, hi), p = c * f;
      return num("Броиш пулса си " + s + " секунди и преброяваш " + c + " удара. Колко е пулсът за една минута?", p,
        ["Пулсът е броят удари за 60 секунди.", "60 секунди = " + f + " · " + s + " секунди. Умножи " + c + " по " + f + "."],
        c + " · " + f + " = " + p + " удара в минута.", "удара");
    }
    if (k === 1) {
      var p1 = ri(rng, 60, 90), t = pick(rng, [2, 5, 10, 15, 30, 60]);
      return num("Пулсът на Мария е " + p1 + " удара в минута. Колко пъти ще удари сърцето ѝ за " + (t === 60 ? "1 час" : t + " минути") + "?", p1 * t,
        [t === 60 ? "1 час = 60 минути." : "Всяка минута сърцето удря " + p1 + " пъти.", p1 + " · " + t + " = ?"],
        p1 + " · " + t + " = " + (p1 * t) + " удара.", "удара");
    }
    if (k === 2) {
      var sv = pick(rng, [60, 65, 70, 75, 80]), p2 = ri(rng, 60, 85);
      return num("При всеки удар сърцето изтласква " + sv + " ml кръв. Пулсът е " + p2 + " удара в минута. Колко милилитра кръв изпомпва сърцето за една минута?", sv * p2,
        ["За минута сърцето удря " + p2 + " пъти и всеки път изтласква " + sv + " ml.", sv + " · " + p2 + " = ?"],
        sv + " · " + p2 + " = " + (sv * p2) + " ml (около " + fmt(round(sv * p2 / 1000, 1)) + " l).", "ml");
    }
    var p3 = ri(rng, 60, 80);
    return num("Пулсът в покой е " + p3 + " удара в минута. Колко пъти ще удари сърцето за едно денонощие (24 часа)?", p3 * 1440,
      ["Едно денонощие = 24 · 60 = 1440 минути.", p3 + " · 1440 = ?"],
      p3 + " · 1440 = " + th(p3 * 1440) + " удара.", "удара");
  });

  add({
    id: "biology.body.circulation", unitId: "biology.body", grade: 8, title: "Кръв и кръвообращение",
    summary: "Научаваш строежа на сърцето, видовете съдове и кръвни клетки и смяташ пулс.",
    prereqs: ["biology.body.respiration", "math.arith.multiplication-table"],
    lesson: [
      { type: "text", html: "<p><b>Сърцето</b> е мускулна помпа с 4 кухини: 2 предсърдия и 2 камери. То тласка кръвта по съдовете:</p><ul><li><b>артерии</b> — носят кръв ОТ сърцето;</li><li><b>вени</b> — носят кръв КЪМ сърцето;</li><li><b>капиляри</b> — най-тънките съдове; през стените им става обменът с клетките.</li></ul>" },
      { type: "text", html: "<p>Кръвта съдържа течна <b>плазма</b> и кръвни клетки:</p><ul><li><b>еритроцити</b> (червени) — носят кислород с помощта на хемоглобина;</li><li><b>левкоцити</b> (бели) — пазят от болести;</li><li><b>тромбоцити</b> (кръвни плочки) — спират кървенето.</li></ul>" },
      { type: "example", html: "<p><b>Пулс</b> — броят удари на сърцето за минута. В покой при възрастен е около 60–80.<br>Пулс 70 → за 1 час: 70 · 60 = 4200 удара.<br>Ако при всеки удар сърцето изтласква 70 ml, за минута то изпомпва 70 · 70 = 4900 ml — почти 5 l кръв.</p>" },
      { type: "tip", html: "<p><b>Голям кръг</b>: лява камера → тялото → дясно предсърдие. <b>Малък кръг</b>: дясна камера → бял дроб → ляво предсърдие.</p>" }
    ],
    exercises: [
      C("Кои съдове носят кръвта ОТ сърцето?", ["вени", "артерии", "капиляри"], 1,
        ["Вените носят кръв към сърцето.", "Пулсът се усеща на тези съдове — на китката и на шията."],
        "Артериите носят кръв от сърцето."),
      C("Кои кръвни клетки пренасят кислород?", ["еритроцити", "левкоцити", "тромбоцити"], 0,
        ["Те съдържат хемоглобин и са червени.", "„Еритрос“ на гръцки значи „червен“."],
        "Еритроцитите пренасят кислород с помощта на хемоглобина."),
      C("Кои кръвни клетки помагат да спре кървенето при порязване?", ["еритроцити", "левкоцити", "тромбоцити"], 2,
        ["Наричат се още „кръвни плочки“.", "Те образуват съсирек."],
        "Тромбоцитите спират кървенето."),
      N("Броиш пулса си 15 секунди и преброяваш 18 удара. Колко е пулсът за една минута?", 72,
        ["1 минута = 60 секунди = 4 · 15 секунди.", "18 · 4 = ?"], "18 · 4 = 72 удара в минута.", "удара"),
      N("Колко кухини има сърцето на човека?", 4,
        ["Има предсърдия и камери.", "2 предсърдия + 2 камери = ?"], "Сърцето има 4 кухини: 2 предсърдия и 2 камери."),
      T("Как се наричат най-тънките кръвоносни съдове?", ["капиляри", "капилярите", "капиляр"],
        ["През стените им става обменът с клетките.", "Думата идва от латинското „косъм“ и започва с „капи…“."],
        "Най-тънките съдове са капилярите."),
      M("Кои твърдения са верни?", ["Сърцето има 2 предсърдия и 2 камери.", "Вените носят кръв към сърцето.", "Левкоцитите пазят организма от болести.", "Плазмата е вид кръвна клетка."], [0, 1, 2],
        ["Плазмата е течност, а не клетка.", "Само едно твърдение е грешно."],
        "Грешно е само твърдението за плазмата: тя е течната част на кръвта, а не клетка.")
    ],
    generator: "bioHeart"
  });

  G("bioFoodEnergy", function (rng) {
    var k = ri(rng, 0, 3);
    if (k === 0) {
      var P = ri(rng, 2, 30), Cg = ri(rng, 5, 80), F = ri(rng, 1, 30), E = P * 4 + Cg * 4 + F * 9;
      return num("Порция храна съдържа " + P + " g белтъци, " + Cg + " g въглехидрати и " + F + " g мазнини. Колко kcal енергия дава? (белтъци и въглехидрати — по 4 kcal/g, мазнини — 9 kcal/g)", E,
        ["Умножи грамовете на всяко вещество по енергията от 1 грам.", P + " · 4 = " + (P * 4) + "; " + Cg + " · 4 = " + (Cg * 4) + "; " + F + " · 9 = " + (F * 9) + ". Събери ги."],
        (P * 4) + " + " + (Cg * 4) + " + " + (F * 9) + " = " + E + " kcal.", "kcal");
    }
    if (k === 1) {
      var items = [["мазнини", 9], ["белтъци", 4], ["въглехидрати", 4]], it = pick(rng, items), g = ri(rng, 3, 60);
      return num("Колко kcal енергия дават " + g + " g " + it[0] + "? (1 g " + it[0] + " дава около " + it[1] + " kcal)", g * it[1],
        ["Енергия = грамове · енергия от 1 грам.", g + " · " + it[1] + " = ?"],
        g + " · " + it[1] + " = " + (g * it[1]) + " kcal.", "kcal");
    }
    if (k === 2) {
      var it2 = pick(rng, [["мазнини", 38], ["белтъци", 17], ["въглехидрати", 17]]), g2 = ri(rng, 2, 40);
      return num("Колко kJ енергия дават " + g2 + " g " + it2[0] + "? (1 g " + it2[0] + " дава около " + it2[1] + " kJ)", g2 * it2[1],
        ["Енергия = грамове · енергия от 1 грам.", g2 + " · " + it2[1] + " = ?"],
        g2 + " · " + it2[1] + " = " + (g2 * it2[1]) + " kJ.", "kJ");
    }
    var g3 = ri(rng, 2, 40), isFat = rng() < 0.5, per = isFat ? 9 : 4, what = isFat ? "мазнини" : "въглехидрати";
    return num("Храна дава " + (g3 * per) + " kcal само от " + what + ". Колко грама " + what + " има в нея? (1 g дава " + per + " kcal)", g3,
      ["Грамове = енергия : енергия от 1 грам.", (g3 * per) + " : " + per + " = ?"],
      (g3 * per) + " : " + per + " = " + g3 + " g.", "g");
  });

  add({
    id: "biology.body.nutrition", unitId: "biology.body", grade: 8, title: "Здравословно хранене",
    summary: "Научаваш кои са хранителните вещества, колко енергия дават и как да се храниш здравословно.",
    prereqs: ["biology.body.digestion", "math.decimals.intro"],
    lesson: [
      { type: "text", html: "<p>Храната ни дава <b>енергия</b> и <b>градивни вещества</b>. Основните хранителни вещества са: белтъци (за растеж и възстановяване), въглехидрати (бърза енергия), мазнини (запас от енергия), витамини, минерални соли и вода.</p>" },
      { type: "example", html: "<p>Енергия от 1 грам:<br>белтъци — около 4 kcal (17 kJ);<br>въглехидрати — около 4 kcal (17 kJ);<br>мазнини — около 9 kcal (38 kJ).<br>Храна с 10 g белтъци, 30 g въглехидрати и 5 g мазнини: 10 · 4 + 30 · 4 + 5 · 9 = 40 + 120 + 45 = <b>205 kcal</b>.</p>" },
      { type: "text", html: "<p>Здравословното хранене е разнообразно: много зеленчуци и плодове, пълнозърнести храни, риба, бобови храни, мляко. По-малко сол, захар и пържени храни. Пий вода.</p>" },
      { type: "tip", html: "<p>Витамин C има в плодовете и зеленчуците. Витамин D се образува в кожата на слънце. При дълга липса на витамин C се развива болестта скорбут.</p>" }
    ],
    exercises: [
      N("Колко kcal енергия дават 20 g мазнини? (1 g мазнини дава 9 kcal)", 180,
        ["Енергия = грамове · 9.", "20 · 9 = ?"], "20 · 9 = 180 kcal.", "kcal"),
      N("Сандвич съдържа 12 g белтъци, 40 g въглехидрати и 10 g мазнини. Колко kcal дава? (белтъци и въглехидрати — по 4 kcal/g, мазнини — 9 kcal/g)", 298,
        ["Пресметни поотделно: 12 · 4, 40 · 4 и 10 · 9.", "48 + 160 + 90 = ?"], "12 · 4 + 40 · 4 + 10 · 9 = 48 + 160 + 90 = 298 kcal.", "kcal"),
      C("Кое хранително вещество дава най-много енергия от 1 грам?", ["белтъци", "въглехидрати", "мазнини", "вода"], 2,
        ["Сравни: 4 kcal, 4 kcal, 9 kcal.", "Водата не дава енергия."],
        "Мазнините дават около 9 kcal на грам — повече от два пъти колкото белтъците и въглехидратите."),
      C("Кои вещества са главният строителен материал за растежа?", ["белтъци", "мазнини", "вода", "витамини"], 0,
        ["Мускулите са изградени главно от тях.", "Има ги много в месото, яйцата и боба."],
        "Белтъците са главният строителен материал на тялото."),
      M("Кои храни са богати на витамин C?", ["портокал", "червена чушка", "захар", "киви", "олио"], [0, 1, 3],
        ["Витамин C има в пресните плодове и зеленчуци.", "Захарта и олиото нямат витамин C."],
        "Портокалът, червената чушка и кивито са богати на витамин C."),
      C("Липсата на кой витамин причинява скорбут?", ["витамин A", "витамин C", "витамин D", "витамин K"], 1,
        ["Скорбут са имали моряците, които месеци наред не яли пресни плодове.", "Това е витаминът в лимоните и портокалите."],
        "Скорбутът се причинява от липса на витамин C."),
      M("Кои навици са здравословни?", ["да пием достатъчно вода", "да ядем зеленчуци всеки ден", "да пропускаме закуската", "да пием газирани напитки вместо вода", "да се храним разнообразно"], [0, 1, 4],
        ["Газираните напитки имат много захар.", "Закуската дава енергия за деня."],
        "Здравословно е да пием вода, да ядем зеленчуци и да се храним разнообразно.")
    ],
    generator: "bioFoodEnergy"
  });

  /* =================== НАСЛЕДСТВЕНОСТ =================== */

  var DNA_PAIR = { "А": "Т", "Т": "А", "Г": "Ц", "Ц": "Г" };
  var DNA_LAT = { "А": "A", "Т": "T", "Г": "G", "Ц": "C" };

  G("bioDna", function (rng) {
    var k = ri(rng, 0, 3);
    if (k <= 1) {
      var L = ri(rng, 5, 8), bases = ["А", "Т", "Г", "Ц"], s = [], c = [];
      for (var i = 0; i < L; i++) { var b = pick(rng, bases); s.push(b); c.push(DNA_PAIR[b]); }
      var lat = c.map(function (x) { return DNA_LAT[x]; });
      var answers = [c.join(""), c.join(" "), c.join("-"), lat.join(""), lat.join(" "), lat.join("-")];
      return { type: "text", prompt: "Напиши комплементарната верига на ДНК за веригата " + s.join(" ") + ". Пиши буквите една след друга.", answer: answers,
        hints: ["Правилото е: А срещу Т, Г срещу Ц.", "Първата буква е " + s[0] + ", срещу нея стои " + c[0] + ". Втората е " + s[1] + ", срещу нея стои " + c[1] + ". Продължи така."],
        explanation: s.join(" ") + "<br>" + c.join(" ") + "<br>Отговор: " + c.join("") + "." };
    }
    if (k === 2) {
      var a = ri(rng, 10, 40), g = 50 - a, names = ["А", "Т", "Г", "Ц"], vals = { "А": a, "Т": a, "Г": g, "Ц": g };
      var given = pick(rng, names), ask = pick(rng, names.filter(function (x) { return x !== given; }));
      var gv = vals[given], pairOf = DNA_PAIR[given];
      return num("В една молекула ДНК базата " + given + " е " + gv + "%. Колко процента е базата " + ask + "?", vals[ask],
        ["Правило на Чаргаф: А = Т и Г = Ц. Сборът на всички е 100%.", ask === pairOf ? ask + " е двойка на " + given + ", значи процентите им са равни." : given + " + " + pairOf + " = " + (2 * gv) + "%. Остават 100 − " + (2 * gv) + " = " + (100 - 2 * gv) + "% за другите две бази. Раздели на 2."],
        "А = Т = " + a + "%, Г = Ц = " + g + "%. Базата " + ask + " е " + vals[ask] + "%.", "%");
    }
    var x = ri(rng, 10, 200), y = ri(rng, 10, 200), total = 2 * x + 2 * y;
    return num("Участък от ДНК (двете вериги) има " + total + " бази. От тях " + x + " са А. Колко са базите Г?", y,
      ["А = Т, значи Т също са " + x + ". Заедно А и Т са " + (2 * x) + ".", "Остават " + total + " − " + (2 * x) + " = " + (2 * y) + " бази Г и Ц. Г е половината."],
      "А + Т = " + (2 * x) + "; Г + Ц = " + (2 * y) + "; Г = " + (2 * y) + " : 2 = " + y + ".", "бази");
  });

  add({
    id: "biology.genetics.dna", unitId: "biology.genetics", grade: 9, title: "ДНК, гени и хромозоми",
    summary: "Научаваш как е устроена ДНК, правилото за комплементарност и какво са ген и хромозома.",
    prereqs: ["biology.cells.organelles", "math.percent.intro"],
    lesson: [
      { type: "text", html: "<p>Наследствената информация е записана в молекулата <b>ДНК</b> (дезоксирибонуклеинова киселина). Тя прилича на усукана стълба — <b>двойна спирала</b>.</p>" },
      { type: "text", html: "<p>„Буквите“ на ДНК са 4 азотни бази: <b>А</b> (аденин), <b>Т</b> (тимин), <b>Г</b> (гуанин), <b>Ц</b> (цитозин). Двете вериги са свързани по правилото за <b>комплементарност</b>: А срещу Т, Г срещу Ц.</p>" },
      { type: "example", html: "<p>Верига: А Т Г Ц Ц А<br>Срещу нея: Т А Ц Г Г Т<br><b>Правило на Чаргаф</b>: А = Т и Г = Ц. Ако А е 20%, то Т е 20%, а Г и Ц са по (100 − 40) : 2 = 30%.</p>" },
      { type: "text", html: "<p><b>Ген</b> — участък от ДНК с информация за един белтък, а чрез него — за един белег. <b>Хромозома</b> — дълга молекула ДНК, навита около белтъци. Хромозомите са в ядрото. Човекът има 46 хромозоми (23 двойки) във всяка телесна клетка.</p>" }
    ],
    exercises: [
      T("Коя база стои срещу А в другата верига на ДНК? Напиши буквата.", ["Т", "T", "тимин"],
        ["Правилото е: А срещу …, Г срещу Ц.", "Това е тимин."],
        "Срещу А стои Т (тимин)."),
      T("Коя база стои срещу Г в другата верига на ДНК? Напиши буквата.", ["Ц", "C", "цитозин"],
        ["Правилото е: А срещу Т, Г срещу …", "Това е цитозин."],
        "Срещу Г стои Ц (цитозин)."),
      N("В молекула ДНК аденинът (А) е 30%. Колко процента е гуанинът (Г)?", 20,
        ["А = Т, значи А + Т = 60%.", "Г + Ц = 100 − 60 = 40%. Г е половината."], "А = Т = 30%; Г = Ц = (100 − 60) : 2 = 20%.", "%"),
      C("Къде в клетката се намират хромозомите?", ["в ядрото", "в митохондриите", "в мембраната", "в рибозомите"], 0,
        ["Тази част пази наследствената информация.", "Тя управлява клетката."],
        "Хромозомите са в ядрото."),
      N("Колко хромозоми има в една телесна клетка на човека?", 46,
        ["Хромозомите са подредени по двойки.", "Двойките са 23: 23 · 2 = ?"], "Телесната клетка на човека има 46 хромозоми — 23 двойки.", "хромозоми"),
      C("Какво е ген?", ["участък от ДНК с информация за един белег", "цялата клетка", "вид органел", "вид кръвна клетка"], 0,
        ["Генът е част от ДНК.", "Той носи информация за един белтък и белег."],
        "Генът е участък от ДНК с информация за един белтък, а чрез него — за един белег."),
      M("Кои букви (бази) има в ДНК?", ["А", "Т", "Г", "Ц", "У"], [0, 1, 2, 3],
        ["Базите на ДНК са 4.", "У (урацил) има в РНК, не в ДНК."],
        "ДНК има бази А, Т, Г и Ц.")
    ],
    generator: "bioDna"
  });

  var SPECIES = [
    ["човек", 46], ["шимпанзе", 48], ["куче", 78], ["котка", 38], ["кон", 64], ["заек", 44],
    ["свиня", 38], ["кокошка", 78], ["плодова мушица", 8], ["грах", 14], ["царевица", 20], ["домат", 24], ["лук", 16], ["ориз", 24]
  ];

  G("bioChromosomes", function (rng) {
    var sp = pick(rng, SPECIES), name = sp[0], d = sp[1], h = d / 2, k = ri(rng, 0, 4);
    var intro = "При вида „" + name + "“ телесните клетки имат " + d + " хромозоми (2n = " + d + "). ";
    if (k === 0) {
      return num(intro + "Колко хромозоми има всяка нова клетка след митоза?", d,
        ["При митоза новите клетки са еднакви с майчината.", "Броят хромозоми не се променя: 2n = ?"],
        "След митоза всяка клетка има пак " + d + " хромозоми.", "хромозоми");
    }
    if (k === 1) {
      return num(intro + "Колко хромозоми има всяка гамета (полова клетка)?", h,
        ["Гаметите се образуват при мейоза.", "При мейоза броят хромозоми става наполовина: " + d + " : 2 = ?"],
        "Гаметите имат n = " + d + " : 2 = " + h + " хромозоми.", "хромозоми");
    }
    if (k === 2) {
      return num("При вида „" + name + "“ всяка гамета има " + h + " хромозоми. Колко хромозоми има зиготата след оплождането?", d,
        ["Зиготата се получава от сливането на две гамети.", h + " + " + h + " = ?"],
        h + " + " + h + " = " + d + " хромозоми (2n).", "хромозоми");
    }
    if (k === 3) {
      var r = ri(rng, 2, 6), cells = Math.pow(2, r), twos = [];
      for (var j = 0; j < r; j++) twos.push("2");
      twos = twos.join(" · ");
      return num("Една клетка се дели с митоза " + r + " пъти подред (всяка нова клетка също се дели). Колко клетки се получават?", cells,
        ["При всяко делене броят клетки се удвоява: 1 → 2 → 4 → …", "Пресметни " + twos + "."],
        twos + " = " + cells + " клетки.", "клетки");
    }
    var askMei = rng() < 0.5;
    return choiceEx(rng, intro + (askMei ? "След кое делене се получават клетки с по " + h + " хромозоми?" : "След кое делене се получават две клетки с по " + d + " хромозоми?"),
      askMei ? "мейоза" : "митоза", [askMei ? "митоза" : "мейоза", "оплождане"],
      ["Митозата пази броя хромозоми, мейозата го намалява наполовина.", askMei ? h + " е половината от " + d + "." : d + " е същият брой като в майчината клетка."],
      askMei ? "При мейоза се получават 4 клетки с по " + h + " хромозоми (n)." : "При митоза се получават 2 клетки с по " + d + " хромозоми (2n).");
  });

  add({
    id: "biology.genetics.cell-division", unitId: "biology.genetics", grade: 9, title: "Делене на клетката: митоза и мейоза",
    summary: "Сравняваш митоза и мейоза и смяташ броя хромозоми в телесни клетки и гамети.",
    prereqs: ["biology.genetics.dna", "biology.cells.unicellular"],
    lesson: [
      { type: "text", html: "<p><b>Митоза</b> — делене, при което от една клетка се получават <b>2 еднакви</b> клетки със същия брой хромозоми. Така растем и заздравяват раните.</p>" },
      { type: "text", html: "<p><b>Мейоза</b> — делене, при което се образуват половите клетки (<b>гамети</b>): яйцеклетки и сперматозоиди. От една клетка се получават <b>4</b> клетки с <b>наполовина</b> по-малко хромозоми.</p>" },
      { type: "example", html: "<p>Човек: телесна клетка — 46 хромозоми (2n = 46).<br>След митоза: 2 клетки по 46.<br>След мейоза: 4 гамети по 23 (n = 23).<br>При оплождането: 23 + 23 = 46 в <b>зиготата</b>.</p>" },
      { type: "tip", html: "<p><b>2n</b> е двоен (диплоиден) набор — в телесните клетки. <b>n</b> е единичен (хаплоиден) набор — в гаметите.</p>" }
    ],
    exercises: [
      N("Телесна клетка на куче има 78 хромозоми. Колко хромозоми има всяка нова клетка след митоза?", 78,
        ["При митоза новите клетки са еднакви с майчината.", "Броят не се променя."], "След митоза клетките имат пак 78 хромозоми.", "хромозоми"),
      N("Колко хромозоми има яйцеклетката на човека?", 23,
        ["Телесните клетки на човека имат 46 хромозоми.", "Гаметите имат наполовина: 46 : 2 = ?"], "Яйцеклетката има 23 хромозоми (n = 23).", "хромозоми"),
      N("Колко клетки се получават от една клетка при мейоза?", 4,
        ["При мейоза клетката се дели два пъти подред.", "1 → 2 → ?"], "При мейоза от една клетка се получават 4 гамети.", "клетки"),
      C("За какво служи митозата?", ["за растеж и заздравяване на рани", "за образуване на гамети", "за намаляване на хромозомите наполовина"], 0,
        ["При митоза се получават еднакви клетки.", "Гаметите се образуват при мейоза."],
        "Митозата служи за растеж и заздравяване — получават се еднакви клетки."),
      N("Гамета на грах има 7 хромозоми. Колко хромозоми има всяка телесна клетка на граха?", 14,
        ["Телесните клетки имат двоен набор (2n).", "7 · 2 = ?"], "2n = 7 · 2 = 14 хромозоми.", "хромозоми"),
      T("Как се нарича клетката, която се получава при сливането на яйцеклетка и сперматозоид?", ["зигота", "зиготата"],
        ["От нея започва развитието на новия организъм.", "Думата започва със „з“."],
        "Това е зиготата."),
      N("Една клетка се дели с митоза 3 пъти подред (всяка нова клетка също се дели). Колко клетки се получават?", 8,
        ["При всяко делене броят клетки се удвоява.", "1 → 2 → 4 → ?"], "1 → 2 → 4 → 8 клетки.", "клетки")
    ],
    generator: "bioChromosomes"
  });

  /* Мендел: кръстосване с един ген (A — доминантен, a — рецесивен). */
  var TRAITS = [
    { org: "граха", D: "жълти семена", r: "зелени семена" },
    { org: "граха", D: "гладки семена", r: "набръчкани семена" },
    { org: "граха", D: "пурпурни цветове", r: "бели цветове" },
    { org: "граха", D: "високо стъбло", r: "ниско стъбло" },
    { org: "морските свинчета", D: "черна козина", r: "бяла козина" }
  ];
  var CROSSES = [["Aa", "Aa"], ["Aa", "aa"], ["AA", "aa"], ["AA", "Aa"], ["Aa", "AA"], ["aa", "Aa"]];
  function sa(n) { return n === 1 ? "е " : "са "; }
  function gametes(g) { return g.charAt(0) === g.charAt(1) ? [g.charAt(0)] : [g.charAt(0), g.charAt(1)]; }
  function punnett(p1, p2) {
    var a = [p1.charAt(0), p1.charAt(1)], b = [p2.charAt(0), p2.charAt(1)], out = [];
    a.forEach(function (x) { b.forEach(function (y) { out.push(x === "A" || y !== "A" ? x + y : y + x); }); });
    return out;
  }

  G("bioMendel", function (rng) {
    var tr = pick(rng, TRAITS), cr = pick(rng, CROSSES), cells = punnett(cr[0], cr[1]);
    var nRec = cells.filter(function (c) { return c === "aa"; }).length, nHet = cells.filter(function (c) { return c === "Aa"; }).length, nDom = 4 - nRec;
    var intro = "При " + tr.org + " белегът „" + tr.D + "“ (A) е доминантен над белега „" + tr.r + "“ (a). Кръстосваме " + cr[0] + " × " + cr[1] + ". ";
    var h1 = "Гамети: " + cr[0] + " → " + gametes(cr[0]).join(" и ") + "; " + cr[1] + " → " + gametes(cr[1]).join(" и ") + ". Направи решетка на Пънет 2 × 2.";
    var grid = "Полетата са: " + cells.join(", ") + ".";
    var k = ri(rng, 0, 4);
    if (k === 0) {
      return num(intro + "Каква е вероятността (в %) потомъкът да има „" + tr.r + "“?", nRec * 25,
        [h1, grid + " Рецесивният белег се проявява само при aa. Всяко поле е 25%."],
        grid + " aa " + sa(nRec) + nRec + " от 4, т.е. " + (nRec * 25) + "%.", "%");
    }
    if (k === 1) {
      return num(intro + "Каква е вероятността (в %) потомъкът да има „" + tr.D + "“?", nDom * 25,
        [h1, grid + " Доминантният белег се проявява при AA и Aa. Всяко поле е 25%."],
        grid + " С поне едно A " + sa(nDom) + nDom + " от 4, т.е. " + (nDom * 25) + "%.", "%");
    }
    if (k === 2) {
      var n = ri(rng, 5, 50) * 4, rec = rng() < 0.5, cnt = (rec ? nRec : nDom) * n / 4;
      return num(intro + "Получени са " + n + " потомци. Колко от тях се очаква да имат „" + (rec ? tr.r : tr.D) + "“?", cnt,
        [h1, grid + " " + (rec ? "aa" : "С поне едно A") + " " + sa(rec ? nRec : nDom) + (rec ? nRec : nDom) + " от 4 полета. Пресметни " + n + " : 4 · " + (rec ? nRec : nDom) + "."],
        n + " : 4 · " + (rec ? nRec : nDom) + " = " + cnt + " потомци.", "потомци");
    }
    if (k === 3) {
      return num(intro + "Каква е вероятността (в %) потомъкът да е хетерозигота (Aa)?", nHet * 25,
        [h1, grid + " Преброй полетата Aa. Всяко поле е 25%."],
        grid + " Aa " + sa(nHet) + nHet + " от 4, т.е. " + (nHet * 25) + "%.", "%");
    }
    var ratio = nRec === 0 ? "всички имат „" + tr.D + "“" : nRec === 4 ? "всички имат „" + tr.r + "“" : nDom + " „" + tr.D + "“ : " + nRec + " „" + tr.r + "“";
    var all = ["всички имат „" + tr.D + "“", "всички имат „" + tr.r + "“", "3 „" + tr.D + "“ : 1 „" + tr.r + "“", "2 „" + tr.D + "“ : 2 „" + tr.r + "“", "1 „" + tr.D + "“ : 3 „" + tr.r + "“"];
    return choiceEx(rng, intro + "Какво съотношение по външен вид се очаква при потомството?", ratio,
      shuffle(rng, all.filter(function (x) { return x !== ratio; })),
      [h1, grid + " Преброй полетата с поне едно A и полетата aa."],
      grid + " Съотношението е: " + ratio + ".");
  });

  add({
    id: "biology.genetics.mendel", unitId: "biology.genetics", grade: 10, title: "Опитите на Мендел",
    summary: "Научаваш доминантни и рецесивни белези и смяташ вероятности с решетка на Пънет.",
    prereqs: ["biology.genetics.cell-division", "math.stats.probability"],
    lesson: [
      { type: "text", html: "<p>Грегор Мендел (1822–1884) кръстосва сортове грах и открива законите на наследствеността. Всеки белег се определя от двойка <b>алели</b> (варианти на един ген) — един от майката, един от бащата.</p>" },
      { type: "text", html: "<ul><li><b>Доминантен</b> алел (главна буква, <b>A</b>) — проявява се, дори да е само един.</li><li><b>Рецесивен</b> алел (малка буква, <b>a</b>) — проявява се само при <b>aa</b>.</li><li><b>AA</b> и <b>aa</b> са хомозиготи, <b>Aa</b> е хетерозигота.</li></ul>" },
      { type: "example", html: "<p>Жълтите семена (A) са доминантни над зелените (a). Кръстосваме <b>Aa × Aa</b>:</p><table><tr><th></th><th>A</th><th>a</th></tr><tr><th>A</th><td>AA</td><td>Aa</td></tr><tr><th>a</th><td>Aa</td><td>aa</td></tr></table><p>3 от 4 полета са жълти (AA, Aa, Aa), 1 е зелено (aa). Съотношение <b>3 : 1</b>. Вероятност за зелено — 1/4 = 25%.</p>" },
      { type: "tip", html: "<p>Решетка на Пънет: гаметите на единия родител — горе, на другия — отляво. Всяко поле е едно възможно потомство с вероятност 1/4 = 25%.</p>" }
    ],
    exercises: [
      C("Жълтите семена на граха (A) са доминантни над зелените (a). Какъв цвят са семената с генотип Aa?", ["жълти", "зелени", "жълто-зелени"], 0,
        ["Доминантният алел се проявява, дори да е само един.", "В Aa има едно A."],
        "Aa има доминантния алел A, затова семената са жълти."),
      N("Кръстосваме Aa × Aa. Каква е вероятността (в %) потомъкът да е aa?", 25,
        ["Направи решетка на Пънет: AA, Aa, Aa, aa.", "aa е 1 от 4 полета. 1/4 = ?%"], "aa е 1 от 4 полета: 1/4 = 25%.", "%"),
      C("Кръстосваме AA × aa. Какво ще е потомството?", ["всички Aa (с доминантния белег)", "половината с доминантния, половината с рецесивния белег", "всички с рецесивния белег", "3 с доминантния : 1 с рецесивния белег"], 0,
        ["AA дава само гамети A, aa дава само гамети a.", "Всяко потомство получава A и a."],
        "Всички потомци са Aa и имат доминантния белег."),
      N("Кръстосваме Aa × aa. Каква е вероятността (в %) потомъкът да има рецесивния белег?", 50,
        ["Решетката е: Aa, Aa, aa, aa.", "aa са 2 от 4 полета."], "aa са 2 от 4: 2/4 = 50%.", "%"),
      C("Какво е съотношението по външен вид при Aa × Aa?", ["1 : 1", "3 : 1", "1 : 2 : 1", "всички еднакви"], 1,
        ["Решетката е: AA, Aa, Aa, aa.", "С поне едно A са 3 полета, aa е 1."],
        "3 с доминантния белег : 1 с рецесивния. (1 : 2 : 1 е съотношението по генотип.)"),
      C("Какво е хетерозигота?", ["организъм с два различни алела, например Aa", "организъм с два еднакви доминантни алела", "организъм без гени", "полова клетка"], 0,
        ["Сравни: при хомозиготата двата алела са еднакви (AA или aa).", "„Хетеро“ значи „различен“."],
        "Хетерозиготата има два различни алела — Aa."),
      N("Кръстосваме Aa × Aa и получаваме 400 семена. Колко от тях се очаква да са зелени (aa)?", 100,
        ["aa е 1 от 4 полета — 1/4.", "400 : 4 = ?"], "1/4 от 400 = 100 семена.", "семена")
    ],
    generator: "bioMendel"
  });

  /* =================== 10. КЛАС =================== */

  add({
    id: "biology.g10.reproduction",
    lesson: [
      { type: "text", html: "<p><b>Безполово размножаване</b> — от един родител, без полови клетки. Потомците са генетично еднакви с родителя (клонинги). Начини: делене (бактерии, амеба), пъпкуване (хидра, дрожди), спори (гъби, папрати), <b>вегетативно</b> при растенията — с грудки (картоф), луковици (лук), резници, вкоренени филизи (ягода).</p>" },
      { type: "text", html: "<p><b>Полово размножаване</b> — с полови клетки (гамети), които се образуват чрез мейоза. При <b>оплождането</b> те се сливат в <b>зигота</b>. Потомците са различни, защото съчетават гени от двамата родители. Това разнообразие помага на вида да оцелее при промени в средата.</p>" },
      { type: "tip", html: "<p>Организъм, който образува и мъжки, и женски гамети, е <b>хермафродит</b> — например дъждовният червей.</p>" }
    ],
    exercises: [
      C("С какво се размножава вегетативно картофът?", ["със семена", "с грудки", "със спори", "с пъпкуване"], 1,
        ["Садим част от растението, която расте под земята.", "Това, което ядем."],
        "Картофът се размножава с грудки."),
      C("Какви са потомците при безполово размножаване?", ["генетично еднакви с родителя", "винаги различни", "само мъжки", "без ДНК"], 0,
        ["Има само един родител.", "Гените не се смесват."],
        "Потомците са генетично еднакви с родителя."),
      M("Кои са начини на безполово размножаване?", ["пъпкуване", "делене", "оплождане", "спори", "вегетативно с резници"], [0, 1, 3, 4],
        ["Оплождането е част от половото размножаване.", "Четири отговора са верни."],
        "Пъпкуването, деленето, спорите и вегетативното размножаване са безполови."),
      C("Защо половото размножаване е изгодно за вида?", ["потомците са разнообразни и видът по-лесно се приспособява", "става по-бързо", "не са нужни двама родители", "потомците са еднакви"], 0,
        ["Гените на двамата родители се комбинират.", "Ако средата се промени, някои потомци ще оцелеят."],
        "Разнообразието на потомците помага на вида при промени в средата."),
      T("Как се нарича организъм, който образува и мъжки, и женски гамети?", ["хермафродит", "хермафродитът", "хермафродити"],
        ["Пример е дъждовният червей.", "Думата започва с „хер…“."],
        "Това е хермафродит."),
      C("С какво се размножава ягодата вегетативно?", ["с луковици", "с вкоренени филизи (стълбчета)", "с шишарки", "със спори"], 1,
        ["Тя пуска дълги стъбла по земята.", "На тях израстват нови растенийца."],
        "Ягодата се размножава с вкоренени филизи."),
      C("Как се размножава амебата?", ["с пъпкуване", "чрез делене", "със семена", "с грудки"], 1,
        ["Тя е едноклетъчна.", "Една клетка става две."],
        "Амебата се размножава чрез делене."),
      C("С какво се размножава вегетативно лукът?", ["с грудки", "със спори", "с луковици", "с шишарки"], 2,
        ["Името подсказва.", "Картофът е с грудки."],
        "Лукът се размножава с луковици."),
      C("Чрез какво делене се образуват гаметите?", ["митоза", "пъпкуване", "фотосинтеза", "мейоза"], 3,
        ["Гаметите имат половин набор хромозоми.", "Това делене не е митоза."],
        "Гаметите се образуват чрез мейоза."),
      C("Как се нарича клетката, получена при сливането на две гамети?", ["зигота", "спора", "грудка", "клонинг"], 0,
        ["Получава се при оплождането.", "От нея се развива новият организъм."],
        "При сливането на гаметите се получава зигота.")
    ]
  });

  add({
    id: "biology.g10.dihybrid",
    lesson: [
      { type: "text", html: "<p>При <b>дихибридно кръстосване</b> следим два белега наведнъж. Мендел кръстосал грах с жълти гладки семена (AABB) с грах със зелени набръчкани (aabb). В F<sub>1</sub> всички са AaBb — жълти и гладки.</p>" },
      { type: "text", html: "<p>Организъм AaBb образува <b>4 вида гамети</b>: AB, Ab, aB, ab. При AaBb × AaBb решетката на Пънет има 4 · 4 = 16 полета. По външен вид съотношението е <b>9 : 3 : 3 : 1</b>.</p>" },
      { type: "tip", html: "<p>Това е законът за <b>независимото комбиниране</b>: двата белега се унаследяват независимо един от друг. Броят видове гамети е 2<sup>n</sup>, където n е броят на хетерозиготните двойки гени.</p>" }
    ],
    exercises: [
      N("Колко вида гамети образува организъм с генотип AaBb?", 4,
        ["Всяка гамета получава по един алел от всяка двойка.", "AB, Ab, aB, ab."],
        "AaBb образува 4 вида гамети.", "вида"),
      C("Какво е съотношението по външен вид при AaBb × AaBb?", ["3 : 1", "1 : 2 : 1", "9 : 3 : 3 : 1", "1 : 1 : 1 : 1"], 2,
        ["Сборът на частите е 16.", "9 + 3 + 3 + 1 = 16."],
        "Съотношението е 9 : 3 : 3 : 1."),
      N("Колко полета има решетката на Пънет при AaBb × AaBb?", 16,
        ["Всеки родител дава 4 вида гамети.", "4 · 4 = ?"],
        "4 · 4 = 16 полета.", "полета"),
      N("Каква е вероятността (в %) потомък от AaBb × AaBb да е с двата рецесивни белега (aabb)?", 6.25,
        ["Това е 1 поле от 16.", "1/16 = 0,0625 = ?%"],
        "1/16 = 6,25%.", "%", 0.01),
      T("Как се нарича законът, според който двата белега се унаследяват независимо?", ["независимо комбиниране", "независимото комбиниране"],
        ["Това е третият закон на Мендел.", "Независимо …"],
        "Това е законът за независимото комбиниране."),
      C("Колко вида гамети образува организъм AABB?", ["1", "2", "4", "16"], 0,
        ["И двете двойки са хомозиготни.", "Всяка гамета е AB."],
        "AABB образува само един вид гамети — AB.")
    ],
    generator: "bioDihybrid"
  });

  G("bioDihybrid", function (rng) {
    var k = ri(rng, 0, 1), letters = ["A", "B", "C", "D"], n = ri(rng, 2, 4), het = 0, parts = [];
    if (k === 0) {
      for (var i = 0; i < n; i++) {
        var L = letters[i], t = ri(rng, 0, 2);
        if (t === 0) { parts.push(L + L); } else if (t === 1) { parts.push(L + L.toLowerCase()); het++; } else { parts.push(L.toLowerCase() + L.toLowerCase()); }
      }
      if (!het) { parts[0] = letters[0] + letters[0].toLowerCase(); het = 1; }   // поне една хетерозиготна двойка: отговорът е „2 вида“ и нагоре
      var v = Math.pow(2, het);
      return num("Колко вида гамети образува организъм с генотип " + parts.join("") + "? (гените са в различни хромозоми)", v,
        ["Преброй хетерозиготните двойки (с главна и малка буква).", "Видове гамети = 2<sup>n</sup>; тук n = " + het + "."],
        "Хетерозиготните двойки са " + het + ", затова видовете гамети са 2<sup>" + het + "</sup> = " + v + ".", "вида");
    }
    var ph = pick(rng, [[9, "с двата доминантни белега"], [3, "с първия доминантен и втория рецесивен белег"], [1, "с двата рецесивни белега"]]);
    var tot = 16 * ri(rng, 2, 20), exp = tot * ph[0] / 16;
    return num("При кръстосване AaBb × AaBb са получени " + tot + " потомъка. Колко от тях се очаква да са " + ph[1] + "?", exp,
      ["Съотношението е 9 : 3 : 3 : 1 от общо 16 части.", "Търсената група е " + ph[0] + "/16 от " + tot + "."],
      tot + " · " + ph[0] + "/16 = " + exp + " потомъка.", "потомъка");
  });

  add({
    id: "biology.g10.sex-linked",
    lesson: [
      { type: "text", html: "<p>Човекът има 46 хромозоми: 44 <b>автозоми</b> и 2 <b>полови хромозоми</b>. Жената е XX, мъжът — XY. Яйцеклетките носят винаги X, а сперматозоидите — X или Y. Затова полът се определя при оплождането от сперматозоида, а вероятността за момче или момиче е по 50%.</p>" },
      { type: "text", html: "<p>Някои гени са в X хромозомата: за <b>далтонизъм</b> (не различава червено от зелено) и за <b>хемофилия</b> (кръвта не се съсирва добре). Те са <b>рецесивни</b>. Жена X<sup>D</sup>X<sup>d</sup> е здрава <b>носителка</b>. Мъжът има само едно X — ако то носи d, той е болен. Затова тези болести са по-чести при мъжете.</p>" },
      { type: "example", html: "<p>X<sup>D</sup>X<sup>d</sup> × X<sup>D</sup>Y: дъщерите са X<sup>D</sup>X<sup>D</sup> или X<sup>D</sup>X<sup>d</sup> — всички здрави; синовете са X<sup>D</sup>Y (здрав) или X<sup>d</sup>Y (болен) — по 50%.</p>" }
    ],
    exercises: [
      C("Кой определя пола на детето?", ["яйцеклетката", "сперматозоидът", "хипофизата", "случайно, без връзка с хромозомите"], 1,
        ["Яйцеклетката винаги носи X.", "Сперматозоидът носи X или Y."],
        "Полът се определя от сперматозоида — с X или с Y."),
      N("Колко автозоми има в телесна клетка на човека?", 44,
        ["Общо хромозомите са 46.", "46 − 2 полови = ?"],
        "46 − 2 = 44 автозоми.", "автозоми"),
      C("Защо далтонизмът е по-чест при мъжете?", ["мъжете имат само една X хромозома", "мъжете имат повече гени", "Y хромозомата причинява болестта", "мъжете гледат повече екрани"], 0,
        ["Генът е в X хромозомата и е рецесивен.", "Жената има втора X, която може да е със здрав алел."],
        "При мъжа няма втора X, която да „прикрие“ рецесивния алел."),
      N("Майката е носителка X<sup>D</sup>X<sup>d</sup>, бащата е здрав X<sup>D</sup>Y. Каква е вероятността (в %) син да е болен?", 50,
        ["Синът получава Y от бащата и едно от двете X на майката.", "Половината от синовете получават X<sup>d</sup>."],
        "Синовете са X<sup>D</sup>Y или X<sup>d</sup>Y поравно — 50%.", "%"),
      T("Как се нарича наследствената болест, при която кръвта не се съсирва добре?", ["хемофилия", "хемофилията"],
        ["„Хемо“ значи кръв.", "Думата започва с „хемо…“."],
        "Това е хемофилията."),
      C("Какви X хромозоми има здрава жена — носителка на далтонизъм?", ["две X със здравия алел D", "една X с алел D и една X с алел d", "две X с алела d", "една X с алел d и една Y"], 1,
        ["Носителката има един здрав и един болестен алел.", "Тя е хетерозиготна."],
        "Носителката е X<sup>D</sup>X<sup>d</sup>.")
    ],
    generator: "bioSexLinked"
  });

  var XM = [["D", "D"], ["D", "d"], ["d", "d"]], XF = ["D", "d"];
  function xs(a) { return "X<sup>" + a + "</sup>"; }
  G("bioSexLinked", function (rng) {
    var m = pick(rng, XM), f = pick(rng, XF), ask = ri(rng, 0, 2);
    var mg = xs(m[0]) + xs(m[1]), fg = xs(f) + "Y";
    // синове: X от майката + Y; дъщери: X от майката + X от бащата
    var sonsSick = m.filter(function (a) { return a === "d"; }).length / 2;
    var dauSick = f === "d" ? sonsSick : 0;
    var p, what;
    if (ask === 0) { p = sonsSick; what = "син да е болен"; }
    else if (ask === 1) { p = dauSick; what = "дъщеря да е болна"; }
    else { p = (sonsSick + dauSick) / 2; what = "детето им (син или дъщеря) да е болно"; }
    var pct = round(p * 100, 1);
    return num("Далтонизмът се дължи на рецесивен алел d в X хромозомата. Майката е " + mg + ", бащата е " + fg + ". Каква е вероятността (в %) " + what + "?", pct,
      ["Синът получава Y от бащата и едно X от майката. Дъщерята получава X от бащата и едно X от майката.",
        "Болен е синът с X<sup>d</sup>Y и дъщерята с X<sup>d</sup>X<sup>d</sup>. Сметни колко от възможните комбинации са такива."],
      "Синове болни: " + round(sonsSick * 100, 1) + "%; дъщери болни: " + round(dauSick * 100, 1) + "%. Отговор: " + fmt(pct) + "%.", "%", 0.1);
  });

  add({
    id: "biology.g10.variation",
    lesson: [
      { type: "text", html: "<p><b>Модификационна изменчивост</b> — промени под влияние на средата, които <b>не се унаследяват</b>: загар, по-силни мускули след тренировка, по-големи листа на сянка. Те са в граници, определени от гените — <b>норма на реакция</b>.</p>" },
      { type: "text", html: "<p><b>Наследствена изменчивост</b>:</p><ul><li><b>комбинативна</b> — нови съчетания на гени при мейозата и оплождането;</li><li><b>мутационна</b> — <b>мутации</b>, т.е. промени в ДНК. Генни (в един ген), хромозомни (в строежа на хромозома) и геномни (в броя на хромозомите — например синдром на Даун: 47 хромозоми, три хромозоми 21).</li></ul>" },
      { type: "tip", html: "<p><b>Мутагени</b> са фактори, които предизвикват мутации: йонизиращо лъчение, ултравиолетови лъчи, някои химични вещества, тютюнев дим. Мутациите в половите клетки се предават на потомството.</p>" }
    ],
    exercises: [
      C("Кое е пример за модификационна изменчивост?", ["загар през лятото", "синдром на Даун", "цвят на очите", "кръвна група"], 0,
        ["Тя не се унаследява и зависи от средата.", "Зиме изчезва."],
        "Загарът е модификация — не се унаследява."),
      C("Колко хромозоми има в клетките на човек със синдром на Даун?", ["45", "46", "47", "48"], 2,
        ["Хромозома 21 е три пъти вместо два.", "46 + 1 = ?"],
        "При синдром на Даун хромозомите са 47."),
      T("Как се наричат факторите, които предизвикват мутации?", ["мутагени", "мутаген", "мутагените"],
        ["Пример: радиацията.", "Думата започва с „мута…“."],
        "Това са мутагените."),
      M("Кои са мутагени?", ["ултравиолетови лъчи", "йонизиращо лъчение", "тютюнев дим", "чиста вода"], [0, 1, 2],
        ["Водата не променя ДНК.", "Три отговора са верни."],
        "UV лъчите, йонизиращото лъчение и тютюневият дим са мутагени."),
      C("Как се наричат границите, в които средата може да промени белега?", ["мутация", "норма на реакция", "кръстосване", "отбор"], 1,
        ["Те са определени от гените.", "Ръстът зависи от храната, но не може да е 5 метра."],
        "Това е нормата на реакция."),
      C("Коя изменчивост се дължи на нови съчетания на гените при половото размножаване?", ["модификационна", "комбинативна", "мутационна", "сезонна"], 1,
        ["Гените не се променят, а се смесват.", "Името подсказва „комбинации“."],
        "Това е комбинативната изменчивост."),
      C("По-силните мускули след тренировка са пример за:", ["мутация", "модификационна изменчивост", "комбинативна изменчивост", "геномна мутация"], 1,
        ["Промяната идва от средата и начина на живот.", "Тя не се предава на децата."],
        "Това е модификационна изменчивост."),
      C("Какъв вид мутация е синдромът на Даун?", ["генна", "хромозомна", "геномна", "модификация"], 2,
        ["Променен е броят на хромозомите.", "Промяна в броя е…"],
        "Синдромът на Даун е геномна мутация: 47 хромозоми."),
      C("Кои мутации се предават на потомството?", ["само тези в кожата", "никакви", "само загарът", "тези в половите клетки"], 3,
        ["Детето се развива от гамети.", "Значи промяната трябва да е в тях."],
        "На потомството се предават мутациите в половите клетки."),
      C("Какъв вид мутация засяга само един ген?", ["генна", "хромозомна", "геномна", "модификационна"], 0,
        ["Името идва от „ген“.", "Хромозомната засяга строежа на хромозома."],
        "Мутация в един ген е генна мутация.")
    ]
  });

  add({
    id: "biology.g10.population",
    lesson: [
      { type: "text", html: "<p><b>Популация</b> е група индивиди от един вид, които живеят дълго на обща територия и се кръстосват свободно помежду си.</p>" },
      { type: "text", html: "<p>Показатели на популацията:</p><ul><li><b>численост</b> — брой индивиди;</li><li><b>плътност</b> — брой индивиди на единица площ или обем: плътност = численост : площ;</li><li><b>раждаемост</b> и <b>смъртност</b>; прираст = родени − умрели;</li><li><b>възрастов</b> и <b>полов</b> състав.</li></ul>" },
      { type: "example", html: "<p>В гора с площ 20 km<sup>2</sup> живеят 60 сърни. Плътността е 60 : 20 = 3 сърни на km<sup>2</sup>.</p>" }
    ],
    exercises: [
      N("В езеро с площ 5 ha живеят 400 жаби. Каква е плътността (жаби на хектар)?", 80,
        ["Плътност = численост : площ.", "400 : 5 = ?"],
        "400 : 5 = 80 жаби на хектар.", "на ha"),
      C("Кое НЕ е показател на популацията?", ["плътност", "численост", "възрастов състав", "брой видове в гората"], 3,
        ["Популацията е от един вид.", "Броят видове е показател на биоценозата."],
        "Броят видове описва биоценозата, а не популацията."),
      N("В популация от 1000 мишки за година се раждат 300 и умират 200. Колко са мишките в края на годината?", 1100,
        ["Прираст = родени − умрели = 300 − 200.", "1000 + 100 = ?"],
        "1000 + 300 − 200 = 1100 мишки.", "мишки"),
      T("Как се нарича група индивиди от един вид, които живеят на обща територия и се кръстосват?", ["популация", "популацията"],
        ["Тя е по-малка от вида.", "Думата започва с „попу…“."],
        "Това е популация."),
      C("Какво показва плътността на популацията?", ["броя индивиди на единица площ или обем", "колко бързо тичат индивидите", "броя видове", "възрастта на индивидите"], 0,
        ["Плътност = численост : площ.", "Колко са „нагъсто“."],
        "Плътността е броят индивиди на единица площ или обем."),
      M("Кои показатели описват популацията?", ["раждаемост", "смъртност", "полов състав", "цвят на почвата"], [0, 1, 2],
        ["Цветът на почвата е неживо условие.", "Три отговора са верни."],
        "Раждаемостта, смъртността и половият състав са показатели на популацията.")
    ],
    generator: "bioPopulation"
  });

  G("bioPopulation", function (rng) {
    var k = ri(rng, 0, 2), sp = pick(rng, [["сърни", "km<sup>2</sup>"], ["зайци", "km<sup>2</sup>"], ["жаби", "ha"], ["глухари", "km<sup>2</sup>"], ["катерици", "ha"]]);
    if (k === 0) {
      var a = ri(rng, 2, 40), d = ri(rng, 2, 25), n = a * d;
      return num("На площ " + a + " " + sp[1] + " живеят " + n + " " + sp[0] + ". Каква е плътността на популацията (брой на 1 " + sp[1] + ")?", d,
        ["Плътност = численост : площ.", n + " : " + a + " = ?"], n + " : " + a + " = " + d + " на 1 " + sp[1] + ".");
    }
    if (k === 1) {
      var a2 = ri(rng, 2, 40), d2 = ri(rng, 2, 25);
      return num("Плътността на популация " + sp[0] + " е " + d2 + " на 1 " + sp[1] + ". Колко са " + sp[0] + "те на площ " + a2 + " " + sp[1] + "?", a2 * d2,
        ["Численост = плътност · площ.", d2 + " · " + a2 + " = ?"], d2 + " · " + a2 + " = " + a2 * d2 + ".", sp[0]);
    }
    var n0 = 10 * ri(rng, 20, 200), b = 10 * ri(rng, 1, 40), m = 10 * ri(rng, 1, 40);
    return num("Популация има " + n0 + " " + sp[0] + ". За година се раждат " + b + " и умират " + m + ". Колко " + sp[0] + " ще има в края на годината?", n0 + b - m,
      ["Прираст = родени − умрели = " + b + " − " + m + ".", n0 + " + (" + (b - m) + ") = ?"], n0 + " + " + b + " − " + m + " = " + (n0 + b - m) + ".", sp[0]);
  });

  add({
    id: "biology.g10.cycles",
    lesson: [
      { type: "text", html: "<p>Веществата в биосферата се движат в кръг — <b>кръговрат</b>. Енергията идва от Слънцето и не се връща, а веществата се използват отново.</p>" },
      { type: "text", html: "<ul><li><b>Въглерод</b>: CO<sub>2</sub> от въздуха → фотосинтеза → органични вещества в растенията → животните → дишане, разлагане и горене връщат CO<sub>2</sub>.</li><li><b>Азот</b>: растенията не могат да поемат азота от въздуха. <b>Азотфиксиращите бактерии</b> (напр. грудковите бактерии на бобовите) го свързват. Растенията поемат нитрати от почвата. Разградителите връщат азота в почвата, а други бактерии — във въздуха.</li><li><b>Вода</b>: изпаряване, изпарение от листата (транспирация), валежи, оттичане.</li></ul>" }
    ],
    exercises: [
      C("Кой процес извлича CO<sub>2</sub> от въздуха?", ["дишането", "горенето", "фотосинтезата", "разлагането"], 2,
        ["Другите три отделят CO<sub>2</sub>.", "Става в зелените растения."],
        "Фотосинтезата поема CO<sub>2</sub>."),
      M("Кои процеси връщат CO<sub>2</sub> във въздуха?", ["дишане", "горене на гориво", "разлагане от разградителите", "фотосинтеза"], [0, 1, 2],
        ["Фотосинтезата поема CO<sub>2</sub>.", "Три отговора са верни."],
        "Дишането, горенето и разлагането отделят CO<sub>2</sub>."),
      C("Кои организми свързват азота от въздуха?", ["зелените растения", "азотфиксиращите бактерии", "гъбите", "птиците"], 1,
        ["Растенията не могат да го поемат директно.", "Живеят в грудки по корените на бобовите."],
        "Азотфиксиращите бактерии свързват азота от въздуха."),
      T("Как се нарича изпарението на вода от листата на растенията?", ["транспирация", "транспирацията"],
        ["Става през устицата.", "Думата започва с „транс…“."],
        "Това е транспирацията."),
      C("Защо се казва, че веществата се движат в кръг, а енергията — не?", ["енергията от Слънцето накрая се разсейва като топлина", "енергията се връща в Слънцето", "веществата изчезват", "енергията остава в почвата"], 0,
        ["При всяко звено част от енергията става топлина.", "Тази топлина не може да се използва отново от растенията."],
        "Енергията се разсейва като топлина; веществата се използват отново."),
      C("Защо фермерите садят бобови растения, за да обогатят почвата?", ["заради грудковите бактерии, които свързват азот", "защото правят сянка", "защото пият малко вода", "защото гонят вредителите"], 0,
        ["Мисли за кръговрата на азота.", "Бактериите са в грудки по корените."],
        "Грудковите бактерии по корените на бобовите обогатяват почвата с азот."),
      C("Откъде идва енергията за живота в биосферата?", ["от почвата", "от Слънцето", "от водата", "от вятъра"], 1,
        ["Растенията я улавят при фотосинтезата.", "Тя идва отвън."],
        "Енергията идва от Слънцето."),
      C("В какъв вид растенията поемат азот от почвата?", ["като азот от въздуха", "като белтъци", "като нитрати", "като CO<sub>2</sub>"], 2,
        ["Растенията не могат да ползват азота от въздуха.", "Поемат соли от почвата."],
        "Растенията поемат азота като нитрати."),
      M("Кои процеси са част от кръговрата на водата? Избери всички.", ["изпаряване", "валежи", "транспирация", "свързване на азот"], [0, 1, 2],
        ["Водата минава от земята във въздуха и обратно.", "Азотът е друг кръговрат."],
        "Изпаряването, валежите и транспирацията са част от кръговрата на водата."),
      C("Кои организми връщат азота от мъртвите останки в почвата?", ["продуцентите", "хищниците", "тревопасните", "разградителите"], 3,
        ["Те разграждат останките.", "Това са бактерии и гъби."],
        "Разградителите връщат азота в почвата.")
    ]
  });

  add({
    id: "biology.g10.pollution",
    lesson: [
      { type: "text", html: "<p><b>Въздух</b>: серен диоксид и азотни оксиди от горива → <b>киселинни дъждове</b> (увреждат гори и води); CO<sub>2</sub> → засилен <b>парников ефект</b>; фреони → изтъняване на <b>озоновия слой</b>, който ни пази от ултравиолетовите лъчи; фини прахови частици → болести на дишането.</p>" },
      { type: "text", html: "<p><b>Вода</b>: отпадни води и торове → много хранителни вещества → бурно развитие на водорасли (<b>еутрофикация</b>, „цъфтеж“ на водата), липса на кислород и измиране на рибите. Нефтени разливи.</p><p><b>Почва</b>: пестициди, тежки метали, отпадъци, ерозия.</p>" },
      { type: "tip", html: "<p>Мерки: пречиствателни станции и филтри, по-малко торове и пестициди, рециклиране, енергия от слънце и вятър, обществен транспорт, залесяване.</p>" }
    ],
    exercises: [
      C("Кои газове предизвикват киселинни дъждове?", ["кислород и азот", "серен диоксид и азотни оксиди", "хелий и неон", "водна пара"], 1,
        ["Отделят се при горене на въглища и нефт.", "Във водата образуват киселини."],
        "Серният диоксид и азотните оксиди предизвикват киселинни дъждове."),
      C("От какво ни пази озоновият слой?", ["от ултравиолетовите лъчи", "от метеорити", "от студа", "от киселинните дъждове"], 0,
        ["Тези лъчи изгарят кожата.", "Те са невидими, с висока енергия."],
        "Озоновият слой поглъща голяма част от ултравиолетовите лъчи."),
      T("Как се нарича бурното развитие на водорасли във вода, богата на торове?", ["еутрофикация", "еутрофикацията", "цъфтеж"],
        ["Водата става зелена.", "Думата започва с „еу…“."],
        "Това е еутрофикация (цъфтеж на водата)."),
      C("Защо при еутрофикация умират рибите?", ["водата става солена", "водораслите изгниват и във водата не остава кислород", "водата става много студена", "рибите изяждат водораслите"], 1,
        ["Разградителите харчат кислород, докато разлагат водораслите.", "Без кислород рибите се задушават."],
        "При гниенето на водораслите кислородът във водата свършва."),
      M("Кои мерки намаляват замърсяването?", ["пречиствателни станции", "рециклиране", "повече пестициди", "енергия от слънце и вятър"], [0, 1, 3],
        ["Пестицидите замърсяват почвата и водата.", "Три отговора са верни."],
        "Пречиствателните станции, рециклирането и чистата енергия намаляват замърсяването."),
      C("Кои вещества разрушават озоновия слой?", ["фреоните", "кислородът", "водата", "азотът"], 0,
        ["Използвани са били в стари хладилници и спрейове.", "Днес са забранени."],
        "Фреоните разрушават озоновия слой."),
      C("Какво увреждат фините прахови частици във въздуха?", ["дихателната система", "костите", "косата", "ноктите"], 0,
        ["Ние ги вдишваме.", "Те стигат до белите дробове."],
        "Фините прахови частици причиняват болести на дишането."),
      M("Кое замърсява почвата? Избери всички.", ["пестициди", "тежки метали", "отпадъци", "хумус"], [0, 1, 2],
        ["Хумусът е полезна част от почвата.", "Останалите са вредни."],
        "Пестицидите, тежките метали и отпадъците замърсяват почвата."),
      C("Коя мярка е за по-чист въздух в града?", ["повече коли в центъра", "повече обществен транспорт и велосипеди", "горене на гуми", "изсичане на парковете"], 1,
        ["Колите отделят изгорели газове.", "Кое намалява колите?"],
        "Общественият транспорт и велосипедите намаляват изгорелите газове."),
      C("Защо залесяването помага срещу ерозията?", ["дърветата правят дъжд", "дърветата изпиват всичката вода", "корените задържат почвата", "не помага"], 2,
        ["Ерозията е отнасяне на почвата.", "Какво държи почвата на място?"],
        "Корените на дърветата задържат почвата.")
    ]
  });

  add({
    id: "biology.g10.darwin",
    lesson: [
      { type: "text", html: "<p><b>Чарлз Дарвин</b> пътувал около света с кораба „Бигъл“. През 1859 г. издал книгата „Произход на видовете“. Той обяснил еволюцията с три фактора:</p><ul><li><b>наследствена изменчивост</b> — индивидите се различават;</li><li><b>борба за съществуване</b> — раждат се повече индивиди, отколкото могат да оцелеят;</li><li><b>естествен отбор</b> — оцеляват и оставят потомство най-приспособените.</li></ul>" },
      { type: "example", html: "<p>Чинките на островите Галапагос имат различни човки според храната. Бактериите стават устойчиви на антибиотик: оцелелите устойчиви бактерии се размножават. Човекът също подбира — <b>изкуствен отбор</b> — и така създава породи животни и сортове растения.</p>" },
      { type: "tip", html: "<p>Приспособеността е <b>относителна</b>: белият цвят пази зайеца в снега, но го издава в гората без сняг.</p>" }
    ],
    exercises: [
      C("Как се казва книгата на Дарвин от 1859 г.?", ["„Произход на видовете“", "„Система на природата“", "„Опити с растителни хибриди“", "„Микрография“"], 0,
        ["В нея е теорията за естествения отбор.", "Заглавието съдържа думата „видовете“."],
        "Книгата е „Произход на видовете“."),
      M("Кои са движещите сили на еволюцията според Дарвин?", ["наследствена изменчивост", "борба за съществуване", "естествен отбор", "упражняване на органите"], [0, 1, 2],
        ["Упражняването е идея на Ламарк — придобитото не се унаследява.", "Три отговора са верни."],
        "Наследствената изменчивост, борбата за съществуване и естественият отбор."),
      C("Защо бактериите стават устойчиви на антибиотици?", ["антибиотикът ги учи", "оцеляват устойчивите бактерии и се размножават", "бактериите искат да оцелеят", "антибиотикът се разваля"], 1,
        ["Устойчивите бактерии са съществували и преди лечението.", "Това е естествен отбор."],
        "Естественият отбор: оцеляват устойчивите и се размножават."),
      T("Как се нарича подборът, с който човекът създава породи и сортове?", ["изкуствен отбор", "изкуственият отбор", "изкуствен"],
        ["Обратното на естествен.", "Не го прави природата, а човекът. Първата дума започва с „изк…“."],
        "Това е изкуственият отбор."),
      C("На кои острови Дарвин изучавал чинки с различни човки?", ["Канарските", "Галапагос", "Хавайските", "Британските"], 1,
        ["Те са в Тихия океан, до Еквадор.", "Там живеят и гигантски костенурки."],
        "На островите Галапагос."),
      C("Белият заек е незабележим в снега, но лесно се вижда в гората без сняг. Това показва, че приспособеността е:", ["абсолютна", "относителна", "вредна", "случайна"], 1,
        ["Тя помага само при определени условия.", "Зависи от средата."],
        "Приспособеността е относителна — полезна е при определени условия."),
      C("С кой кораб пътувал Дарвин около света?", ["„Титаник“", "„Санта Мария“", "„Виктория“", "„Бигъл“"], 3,
        ["Пътуването е от 1831 до 1836 г.", "Името на кораба е порода куче."],
        "Дарвин пътувал с кораба „Бигъл“."),
      N("През коя година Дарвин издал „Произход на видовете“?", 1859,
        ["Средата на XIX век.", "Пътешествието с кораба „Бигъл“ завършва през 1836 г. Книгата излиза 23 години по-късно."],
        "Книгата е издадена през 1859 г.", "г."),
      C("Какво е борба за съществуване?", ["раждат се повече индивиди, отколкото могат да оцелеят", "животните се бият всеки ден", "всички оцеляват", "видовете не се променят"], 0,
        ["Храната и мястото не стигат за всички.", "Не става дума само за бой."],
        "Раждат се повече индивиди, отколкото могат да оцелеят, и те се „състезават“ за храна и място."),
      C("Кои индивиди оставят най-много потомство според Дарвин?", ["най-старите", "най-приспособените", "винаги най-големите", "случайно избрани"], 1,
        ["Това е естественият отбор.", "Средата „избира“."],
        "Най-приспособените оцеляват и оставят потомство.")
    ]
  });

  /* =================== 7. КЛАС: ОРГАНИЗМИТЕ, БАКТЕРИИ, ПРОТИСТИ, ГЪБИ, РАСТЕНИЯ =================== */

  add({
    id: "biology.g7.tissues",
    lesson: [
      { type: "text", html: "<p><b>Тъкан</b> е група клетки с еднакъв строеж, които вършат една и съща работа. От тъкани се изграждат <b>органи</b>, а органите, които работят заедно, образуват <b>система от органи</b>.</p>" },
      { type: "text", html: "<p><b>Тъкани при растенията:</b></p><ul><li><b>образувателна</b> — клетките ѝ се делят; от нея растението расте;</li><li><b>покривна</b> — пази органите отвън (кожица на листа, корк);</li><li><b>основна</b> — в нея става фотосинтезата и се трупат запаси;</li><li><b>проводяща</b> — дървесината (ксилем) носи вода и соли нагоре, ликото (флоем) носи органични вещества;</li><li><b>механична</b> — дава здравина.</li></ul>" },
      { type: "text", html: "<p><b>Тъкани при животните:</b> <b>епителна</b> (покрива тялото и органите), <b>съединителна</b> (кост, хрущял, кръв, мастна тъкан), <b>мускулна</b> (свива се и движи) и <b>нервна</b> (провежда сигнали).</p>" },
      { type: "tip", html: "<p>Редът е винаги: клетка → тъкан → орган → система от органи → организъм.</p>" }
    ],
    exercises: [
      T("Как се нарича група клетки с еднакъв строеж, които вършат една и съща работа?", ["тъкан", "тъканта"],
        ["Тя е между клетката и органа.", "Думата започва с „тъ…“."],
        "Това е тъкан. От тъкани се изграждат органите."),
      C("Коя тъкан носи водата и солите от корена към листата?", ["покривната", "образувателната", "дървесината (ксилем)", "ликото (флоем)"], 2,
        ["Това е проводяща тъкан.", "Ликото носи органичните вещества. Другата проводяща тъкан носи водата."],
        "Дървесината (ксилемът) носи вода и минерални соли от корена нагоре."),
      C("Към кой вид тъкан спада кръвта?", ["епителна", "съединителна", "мускулна", "нервна"], 1,
        ["Към същия вид спадат костите и хрущялите.", "Тази тъкан има много междуклетъчно вещество; при кръвта то е течно."],
        "Кръвта е съединителна тъкан — междуклетъчното ѝ вещество е течната кръвна плазма."),
      M("Кои са тъкани при животните?", ["епителна", "проводяща", "мускулна", "нервна", "образувателна", "съединителна"], [0, 2, 3, 5],
        ["Животинските тъкани са четири вида.", "Проводящата и образувателната тъкан са при растенията."],
        "При животните тъканите са епителна, съединителна, мускулна и нервна."),
      C("Благодарение на коя тъкан растението расте на дължина?", ["образувателната", "механичната", "покривната", "основната"], 0,
        ["Клетките на тази тъкан постоянно се делят.", "Името ѝ подсказва, че „образува“ нови клетки."],
        "Образувателната тъкан има делящи се клетки — от нея растението расте."),
      C("Кой е правилният ред от по-малко към по-голямо?", ["тъкан → клетка → орган → система", "клетка → орган → тъкан → система", "клетка → тъкан → орган → система от органи", "орган → тъкан → клетка → система"], 2,
        ["Започни от най-малката жива част.", "Клетките образуват тъкани, а тъканите — органи."],
        "Клетка → тъкан → орган → система от органи → организъм."),
      C("Коя тъкан провежда сигнали в тялото на животното?", ["мускулната", "нервната", "епителната", "съединителната"], 1,
        ["Сигналите от сетивата стигат до мозъка по нея.", "Клетките ѝ се наричат неврони."],
        "Нервната тъкан провежда сигнали (нервни импулси).")
    ]
  });

  add({
    id: "biology.g7.taxa",
    lesson: [
      { type: "text", html: "<p>Учените подреждат организмите в групи, наречени <b>таксони</b>. Най-малкият таксон е <b>видът</b>: организми, които си приличат, живеят заедно и дават плодовито потомство.</p>" },
      { type: "text", html: "<p>Таксоните от най-малкия към най-големия:</p><p><b>вид → род → семейство → разред → клас → тип → царство</b></p><p>При растенията вместо „тип“ се казва <b>отдел</b>.</p>" },
      { type: "example", html: "<p>Шведският учен <b>Карл Линей</b> въвел научните имена от <b>две думи</b> на латински: първата е родът, втората — видът. Пример: <i>Canis lupus</i> — вълк (род <i>Canis</i> — куче). Човекът е <i>Homo sapiens</i>.</p>" },
      { type: "tip", html: "<p>Колкото по-голям е таксонът, толкова повече и по-различни организми има в него.</p>" }
    ],
    exercises: [
      C("Кой е най-малкият таксон?", ["родът", "видът", "семейството", "царството"], 1,
        ["Той включва организми, които дават плодовито потомство помежду си.", "Научното име завършва с неговото име."],
        "Видът е най-малкият таксон."),
      C("Кой учен въвел научните имена от две думи?", ["Чарлз Дарвин", "Луи Пастьор", "Карл Линей", "Грегор Мендел"], 2,
        ["Той е шведски учен от XVIII век.", "Името му започва с „Карл…“."],
        "Карл Линей въвел двойните (бинарни) научни имена."),
      N("От колко думи се състои научното име на вида?", 2,
        ["Пример: Homo sapiens.", "Едната дума е родът, другата — видът."],
        "Научното име има две думи: род и вид.", "думи"),
      C("В научното име <i>Canis lupus</i> (вълк) какво означава думата <i>Canis</i>?", ["рода", "семейството", "класа", "царството"], 0,
        ["Първата дума винаги е по-големият таксон от двата.", "Над вида стои родът."],
        "Първата дума е родът (Canis), втората — видът."),
      T("Кой таксон стои непосредствено над рода?", ["семейство", "семейството"],
        ["Редът е: вид → род → … → разред.", "Котките (котка, рис, лъв) са в едно такова."],
        "Над рода е семейството."),
      C("Как се нарича при растенията таксонът, който при животните е „тип“?", ["клас", "отдел", "разред", "род"], 1,
        ["Той е между класа и царството.", "Покритосеменните са такъв таксон."],
        "При растенията се казва „отдел“, например отдел Покритосеменни."),
      M("Кои твърдения за вида са верни?", ["Организмите от един вид дават плодовито потомство.", "Видът е най-големият таксон.", "Научното име на вида се пише на латински.", "Организмите от един вид си приличат."], [0, 2, 3],
        ["Едно твърдение бърка най-малкия с най-големия таксон.", "Най-големият таксон е царството."],
        "Видът е най-малкият таксон. Индивидите му си приличат и дават плодовито потомство; името е на латински.")
    ],
    generator: "bioTaxa"
  });

  G("bioTaxa", function (rng) {
    var ranks = ["вид", "род", "семейство", "разред", "клас", "тип", "царство"];
    var k = ri(rng, 0, 2);
    if (k === 0) {
      var i = ri(rng, 0, 5);
      return choiceEx(rng, "Кой таксон при животните стои непосредствено над таксона „" + ranks[i] + "“?", ranks[i + 1],
        shuffle(rng, ranks.filter(function (r, j) { return j !== i + 1 && j !== i; })).slice(0, 3),
        ["Редът е: вид → род → семейство → разред → клас → тип → царство.", "Намери „" + ranks[i] + "“ в реда и вземи следващия."],
        "Над „" + ranks[i] + "“ стои „" + ranks[i + 1] + "“.");
    }
    if (k === 1) {
      var a = ri(rng, 0, 6), b = ri(rng, 0, 5); if (b >= a) b++;
      var big = a > b ? ranks[a] : ranks[b];
      var opts = shuffle(rng, [ranks[a], ranks[b]]);
      return { type: "choice", prompt: "Кой таксон е по-голям (включва повече организми)?", choices: opts, answer: opts.indexOf(big),
        hints: ["Редът от малък към голям е: вид → род → семейство → разред → клас → тип → царство.", "Кой от двата е по-надясно в този ред?"],
        explanation: "„" + big + "“ е по-голям таксон — стои по-близо до царството." };
    }
    var j = ri(rng, 1, 6);
    return choiceEx(rng, "Кой таксон стои непосредствено под таксона „" + ranks[j] + "“?", ranks[j - 1],
      shuffle(rng, ranks.filter(function (r, x) { return x !== j - 1 && x !== j; })).slice(0, 3),
      ["Редът е: вид → род → семейство → разред → клас → тип → царство.", "Намери „" + ranks[j] + "“ и вземи предишния."],
      "Под „" + ranks[j] + "“ стои „" + ranks[j - 1] + "“.");
  });

  add({
    id: "biology.g7.kingdoms",
    lesson: [
      { type: "text", html: "<p>Клетъчните организми се делят на <b>пет царства</b>: Бактерии, Протисти, Гъби, Растения и Животни.</p>" },
      { type: "text", html: "<table><tr><th>Царство</th><th>Клетки</th><th>Хранене</th></tr><tr><td>Бактерии</td><td>без ядро, едноклетъчни</td><td>най-често с готова храна</td></tr><tr><td>Протисти</td><td>с ядро, най-често едноклетъчни</td><td>фотосинтеза или готова храна</td></tr><tr><td>Гъби</td><td>с ядро, стена от хитин</td><td>всмукват готови вещества</td></tr><tr><td>Растения</td><td>с ядро, стена от целулоза, хлоропласти</td><td>фотосинтеза</td></tr><tr><td>Животни</td><td>с ядро, без клетъчна стена</td><td>готова храна</td></tr></table>" },
      { type: "tip", html: "<p>Организмите, които сами правят органични вещества чрез фотосинтеза, са <b>автотрофи</b>. Тези, които се хранят с готови органични вещества, са <b>хетеротрофи</b>.</p>" }
    ],
    exercises: [
      N("На колко царства се делят клетъчните организми?", 5,
        ["Бактерии, Протисти, … — продължи.", "Бактерии, Протисти, Гъби, Растения, Животни."],
        "Царствата са пет: Бактерии, Протисти, Гъби, Растения, Животни.", "царства"),
      C("В клетките на кое царство няма оформено ядро?", ["Протисти", "Гъби", "Бактерии", "Растения"], 2,
        ["Тези организми са най-малките и най-простите клетки.", "Наследственото им вещество е направо в цитоплазмата."],
        "Бактериите нямат оформено ядро."),
      C("Организмът има клетъчна стена от хитин, няма хлорофил и всмуква готови вещества. От кое царство е?", ["Растения", "Гъби", "Животни", "Бактерии"], 1,
        ["Хитин има и в черупката на насекомите, но те нямат клетъчна стена.", "Печурката и дрождите са такива."],
        "Това са гъбите: стена от хитин и хранене чрез всмукване."),
      M("Кои от тези организми са хетеротрофи (хранят се с готови органични вещества)?", ["печурка", "куче", "дъб", "царевица", "мухоморка"], [0, 1, 4],
        ["Растенията сами правят храна чрез фотосинтеза.", "Гъбите и животните нямат хлорофил."],
        "Печурката, мухоморката (гъби) и кучето (животно) са хетеротрофи. Дъбът и царевицата фотосинтезират."),
      T("Към кое царство спада амебата?", ["протисти", "царство протисти"],
        ["Тя е едноклетъчна и има ядро.", "Царството ѝ е заедно с еуглената и чехълчето."],
        "Амебата е протист."),
      C("Коя клетка няма клетъчна стена?", ["бактериалната", "растителната", "гъбната", "животинската"], 3,
        ["Отвън тази клетка е обвита само от мембрана.", "Затова тези клетки могат да менят формата си."],
        "Животинската клетка няма клетъчна стена.")
    ],
    generator: "bioKingdom"
  });

  var KINGDOM_EX = {
    "Бактерии": ["млечнокисела бактерия", "бактерията на тетануса", "грудкова бактерия", "чревна бактерия"],
    "Протисти": ["амеба", "еуглена", "чехълче", "маларийният плазмодий"],
    "Гъби": ["печурка", "манатарка", "хлебни дрожди", "зелена плесен (пеницилиум)", "мухоморка"],
    "Растения": ["бял бор", "слънчоглед", "папрат", "лале", "дъб", "торфен мъх"],
    "Животни": ["дъждовен червей", "градински охлюв", "медоносна пчела", "шаран", "зелена жаба", "делфин"]
  };
  G("bioKingdom", function (rng) {
    var names = Object.keys(KINGDOM_EX), kg = pick(rng, names), org = pick(rng, KINGDOM_EX[kg]);
    var hint2 = { "Бактерии": "Клетката е без ядро.", "Протисти": "Едноклетъчен организъм с ядро.", "Гъби": "Няма хлорофил, а клетъчната стена е от хитин.",
      "Растения": "Има хлорофил и прави храна чрез фотосинтеза.", "Животни": "Храни се с готова храна и клетките нямат стена." }[kg];
    var opts = shuffle(rng, names);
    return { type: "choice", prompt: "Към кое царство спада: <b>" + org + "</b>?", choices: opts, answer: opts.indexOf(kg),
      hints: ["Спомни си: клетка с ядро или без, има ли хлорофил, как се храни.", hint2],
      explanation: "„" + org + "“ е от царство " + kg + "." };
  });

  add({
    id: "biology.g7.viruses",
    lesson: [
      { type: "text", html: "<p><b>Вирусите</b> не са клетки. Те са изградени само от <b>нуклеинова киселина</b> (ДНК или РНК) и <b>белтъчна обвивка</b>. Много са малки — виждат се само с електронен микроскоп.</p>" },
      { type: "text", html: "<p>Вирусът се размножава <b>само в жива клетка</b>: влиза в нея и я кара да прави нови вируси. Вън от клетката той не расте и не се храни.</p>" },
      { type: "example", html: "<p>Вирусни болести: грип, морбили, варицела, COVID-19, бяс. Вирусите, които нападат бактерии, се наричат <b>бактериофаги</b>.</p>" },
      { type: "tip", html: "<p><b>Антибиотиците не действат на вирусите.</b> Пазим се с ваксини, миене на ръцете, проветряване и като стоим у дома, когато сме болни.</p>" }
    ],
    exercises: [
      C("Защо вирусите не са клетки?", ["защото са твърде големи", "защото имат само нуклеинова киселина и белтъчна обвивка", "защото имат клетъчна стена", "защото живеят само във водата"], 1,
        ["Помисли какво нямат вирусите: цитоплазма, мембрана, органели.", "Те имат само „инструкции“ (ДНК или РНК) и обвивка."],
        "Вирусите нямат клетъчен строеж: само нуклеинова киселина и белтъчна обвивка."),
      C("Къде се размножават вирусите?", ["в почвата", "във въздуха", "само в живи клетки", "във водата"], 2,
        ["Вън от клетката вирусът не се храни и не расте.", "Той кара чуждата клетка да прави копия от него."],
        "Вирусите се размножават само в живи клетки."),
      M("Кои болести се причиняват от вируси?", ["грип", "морбили", "тетанус", "варицела", "туберкулоза"], [0, 1, 3],
        ["Тетанусът и туберкулозата се лекуват с антибиотици.", "Антибиотиците действат на бактерии."],
        "Грипът, морбилите и варицелата са вирусни. Тетанусът и туберкулозата са бактериални."),
      C("Ще помогне ли антибиотик при грип?", ["Да, винаги.", "Не, антибиотиците действат на бактерии, а не на вируси.", "Да, ако е взет преди ядене.", "Само при деца."], 1,
        ["Грипът е вирусна болест.", "Срещу кого действат антибиотиците?"],
        "Не. Антибиотиците убиват бактерии; на вирусите не действат."),
      T("Как се наричат вирусите, които нападат бактерии?", ["бактериофаги", "бактериофаг", "фаги"],
        ["Името съдържа думата „бактерия“.", "„Фаг“ значи „ям“: бактерио-…"],
        "Това са бактериофагите."),
      M("Кои мерки пазят от вирусни болести?", ["ваксинация", "миене на ръцете", "антибиотик при всяка настинка", "проветряване на стаята", "оставане у дома при болест"], [0, 1, 3, 4],
        ["Едната мярка не действа на вирусите.", "Антибиотиците не помагат при вируси."],
        "Ваксините, хигиената, проветряването и оставането у дома пазят. Антибиотикът не действа на вируси."),
      C("С какъв микроскоп се виждат вирусите?", ["с електронен микроскоп", "с лупа", "с училищен светлинен микроскоп", "с просто око"], 0,
        ["Вирусите са много по-малки от клетките.", "Трябва най-силният вид микроскоп."],
        "Вирусите са толкова малки, че се виждат само с електронен микроскоп."),
      C("Какво прави вирусът, когато влезе в клетка?", ["храни се с нея като животно", "кара я да прави нови вируси", "превръща я в бактерия", "нищо"], 1,
        ["Вън от клетката вирусът не се размножава.", "Той използва клетката като „фабрика“."],
        "Вирусът кара клетката да прави копия от него."),
      T("Освен нуклеинова киселина, от какво още е изграден вирусът? (1–2 думи)", ["белтъчна обвивка", "белтък", "белтъци", "белтъчна", "обвивка"],
        ["Нуклеиновата киселина е отвътре.", "Отвън има обвивка от вещество, което е и в месото и яйцата."],
        "Вирусът има нуклеинова киселина и белтъчна обвивка."),
      C("Коя от тези болести е вирусна?", ["тетанус", "туберкулоза", "бяс", "холера"], 2,
        ["Антибиотиците не я лекуват.", "Пренася се чрез ухапване от болно животно."],
        "Бясът е вирусна болест. Тетанусът, туберкулозата и холерата са бактериални.")
    ]
  });

  add({
    id: "biology.g7.bacteria",
    lesson: [
      { type: "text", html: "<p><b>Бактериите</b> са едноклетъчни организми <b>без оформено ядро</b>. Наследственото им вещество е в цитоплазмата. Имат клетъчна стена, а някои — камшиче.</p>" },
      { type: "text", html: "<p>По форма: <b>коки</b> (кълбовидни), <b>бацили</b> (пръчковидни), <b>спирили</b> (спираловидни), <b>вибриони</b> (като запетая). Размножават се чрез <b>делене на две</b>. При добри условия делят се на всеки 20–30 минути. При лоши условия образуват <b>спори</b>.</p>" },
      { type: "example", html: "<p>Полезни бактерии: разграждат мъртвите останки в почвата; грудковите бактерии по корените на бобовите растения свързват азот от въздуха; млечнокиселите бактерии правят кисело мляко. Българинът <b>Стамен Григоров</b> открил бактерията на киселото мляко (1905 г.). Вредни бактерии причиняват тетанус, туберкулоза, ангина.</p>" },
      { type: "tip", html: "<p>При делене на две броят се удвоява: 1 → 2 → 4 → 8 → 16…</p>" }
    ],
    exercises: [
      C("Как се наричат кълбовидните бактерии?", ["бацили", "коки", "спирили", "вибриони"], 1,
        ["Бацилите са пръчковидни.", "Името им прилича на „кокичка“ — топче."],
        "Кълбовидните бактерии са коки."),
      C("Кой български учен открил бактерията на киселото мляко?", ["Стамен Григоров", "Иван Вазов", "Асен Златаров", "Петър Берон"], 0,
        ["Откритието е от 1905 г.", "Бактерията се казва Lactobacillus bulgaricus; ученият е Стамен…"],
        "Стамен Григоров открил бактерията на киселото мляко."),
      M("Кои са полезни дейности на бактериите?", ["правят кисело мляко", "разграждат мъртви останки", "причиняват тетанус", "свързват азот от въздуха в грудките на бобовите растения"], [0, 1, 3],
        ["Само едно от тези е болест.", "Тетанусът е опасна болест."],
        "Киселото мляко, разграждането и свързването на азота са полезни. Тетанусът е болест."),
      N("Бактерия се дели на всеки 20 минути. Колко бактерии ще има след 1 час от една бактерия?", 8,
        ["За 1 час (60 min) има 60 : 20 = 3 деления.", "1 → 2 → 4 → ?"],
        "3 деления: 1 → 2 → 4 → 8 бактерии.", "бактерии"),
      C("Какво нямат бактериите?", ["цитоплазма", "клетъчна мембрана", "оформено ядро", "наследствено вещество"], 2,
        ["Наследственото вещество го имат, но то е свободно в цитоплазмата.", "Затова ги наричат прокариоти."],
        "Бактериите нямат оформено ядро."),
      T("Как се размножават бактериите?", ["делене", "чрез делене", "делене на две", "с делене"],
        ["Една клетка става на две.", "Думата е „дел…“."],
        "Бактериите се размножават чрез делене на две."),
      C("Какво образуват бактериите при лоши условия (студ, суша)?", ["цветове", "спори", "семена", "шишарки"], 1,
        ["Това е покой с дебела обвивка.", "Гъбите и папратите също образуват такива, но за размножаване."],
        "При лоши условия бактериите образуват спори и така оцеляват.")
    ],
    generator: "bioBacteria"
  });

  G("bioBacteria", function (rng) {
    var t = pick(rng, [20, 30]), d = ri(rng, 2, 6), n0 = pick(rng, [1, 2, 3, 5, 10]), total = t * d, n = n0 * Math.pow(2, d), k = ri(rng, 0, 2);
    var tt = total % 60 === 0 ? pl(total / 60, "час", "часа") : total + " минути";
    if (k === 0) {
      return num("В началото има " + pl(n0, "бактерия", "бактерии") + ". Всяка се дели на две на всеки " + t + " минути. Колко бактерии ще има след " + tt + "?", n,
        ["Брой деления = " + total + " : " + t + " = " + d + ". При всяко делене броят се удвоява.", n0 + " · 2" + "<sup>" + d + "</sup> = " + n0 + " · " + Math.pow(2, d) + " = ?"],
        d + " деления: " + n0 + " · " + Math.pow(2, d) + " = " + th(n) + " бактерии.", "бактерии");
    }
    if (k === 1) {
      return num("Бактерия се дели на две на всеки " + t + " минути. За колко минути от " + pl(n0, "бактерия", "бактерии") + " ще станат " + th(n) + "?", total,
        ["Колко пъти трябва да се удвои " + n0 + ", за да стане " + th(n) + "?", "Удвоявания: " + d + ". Време = " + d + " · " + t + " min."],
        "Нужни са " + d + " удвоявания: " + d + " · " + t + " = " + total + " минути.", "min");
    }
    return num("От " + pl(n0, "бактерия", "бактерии") + " след няколко деления на две се получават " + th(n) + ". Колко пъти са се разделили (колко удвоявания)?", d,
      ["Удвоявай: " + n0 + " → " + 2 * n0 + " → " + 4 * n0 + " → …", "Брой стъпките, докато стигнеш " + th(n) + "."],
      n0 + " · 2<sup>" + d + "</sup> = " + th(n) + ", значи " + pl(d, "удвояване", "удвоявания") + ".", "пъти");
  });

  add({
    id: "biology.g7.protists",
    lesson: [
      { type: "text", html: "<p><b>Протистите</b> са организми с ядро, най-често едноклетъчни. Живеят във водата и във влажна почва.</p>" },
      { type: "text", html: "<ul><li><b>Амеба</b> — мени формата си и се движи с <b>лъжливи крачета</b>. С тях обгражда храната.</li><li><b>Чехълче</b> — движи се с много <b>реснички</b>.</li><li><b>Еуглена</b> — движи се с <b>камшиче</b>. Има хлоропласти: на светло фотосинтезира, на тъмно се храни с готови вещества.</li></ul><p>Сладководните протисти изхвърлят излишната вода чрез <b>съкратителна вакуола</b>.</p>" },
      { type: "example", html: "<p>Към протистите са и <b>водораслите</b>: те фотосинтезират, но нямат корен, стъбло и листа. Някои протисти са паразити: <b>маларийният плазмодий</b> се пренася от комари и причинява малария.</p>" }
    ],
    exercises: [
      C("С какво се движи амебата?", ["с камшиче", "с реснички", "с лъжливи крачета", "с перки"], 2,
        ["Амебата постоянно сменя формата си.", "Цитоплазмата ѝ се издава навън като „крачета“."],
        "Амебата се движи с лъжливи крачета."),
      C("С какво се движи чехълчето?", ["с реснички", "с камшиче", "с лъжливи крачета", "не се движи"], 0,
        ["То е покрито с много къси власинки.", "Те се движат като весла."],
        "Чехълчето се движи с реснички."),
      C("Как се храни еуглената на тъмно?", ["фотосинтезира", "с готови органични вещества", "не се храни", "с минерални соли само"], 1,
        ["На тъмно няма светлина за фотосинтеза.", "Тогава тя поема готови вещества от водата."],
        "На тъмно еуглената се храни с готови органични вещества."),
      T("Как се нарича вакуолата, която изхвърля излишната вода от амебата?", ["съкратителна", "съкратителна вакуола", "съкратителната"],
        ["Тя се пълни и после се свива.", "Думата започва със „съкрат…“."],
        "Това е съкратителната вакуола."),
      M("Кои от тези организми са протисти?", ["амеба", "еуглена", "млечнокисела бактерия", "чехълче", "хлебни дрожди"], [0, 1, 3],
        ["Бактериите нямат ядро — те са отделно царство.", "Дрождите са гъби."],
        "Амебата, еуглената и чехълчето са протисти."),
      C("Как се пренася маларията?", ["чрез вода", "чрез ухапване от комар", "чрез храна", "по въздуха"], 1,
        ["Причинителят е протист — маларийният плазмодий.", "Пренася го насекомо, което смуче кръв."],
        "Маларийният плазмодий се пренася с ухапване от комар."),
      C("С какво се движи еуглената?", ["с реснички", "с лъжливи крачета", "с крачета", "с камшиче"], 3,
        ["Тя има един дълъг израстък.", "Той се върти като витло."],
        "Еуглената се движи с камшиче."),
      C("Какво нямат водораслите, което имат растенията?", ["корен, стъбло и листа", "хлорофил", "клетки", "ядро"], 0,
        ["Водораслите фотосинтезират, значи имат хлорофил.", "Помисли за органите на растението."],
        "Водораслите нямат корен, стъбло и листа."),
      C("Какво е общото за всички протисти?", ["всички са паразити", "клетките им имат ядро", "всички фотосинтезират", "нямат ядро"], 1,
        ["Сравни ги с бактериите.", "Бактериите нямат оформено ядро."],
        "Протистите са организми с ядро."),
      C("Как амебата хваща храната си?", ["с камшиче", "с уста и зъби", "обгражда я с лъжливите си крачета", "с хриле"], 2,
        ["Амебата мени формата си.", "Тя „прегръща“ храната."],
        "Амебата обгражда храната с лъжливите си крачета.")
    ]
  });

  add({
    id: "biology.g7.fungi",
    lesson: [
      { type: "text", html: "<p><b>Гъбите</b> нямат хлорофил и се хранят с готови органични вещества, които всмукват. Тялото им е от тънки нишки — <b>хифи</b>. Всички хифи заедно образуват <b>мицел</b>. Клетъчната им стена е от <b>хитин</b>. Размножават се със <b>спори</b>.</p>" },
      { type: "text", html: "<ul><li><b>Шапкови гъби</b> — над земята е плодното тяло: пънче и шапка. Ядливи: печурка, манатарка. Смъртоносно отровна е <b>зелената мухоморка</b>.</li><li><b>Плесени</b> — бяла плесен по хляба (мукор), зелена плесен (пеницилиум). От пеницилиума <b>Александър Флеминг</b> получил първия антибиотик — пеницилин.</li><li><b>Дрожди</b> — едноклетъчни, размножават се с <b>пъпкуване</b>. Ползват се за хляб.</li></ul>" },
      { type: "tip", html: "<p>Никога не бери и не яж гъби, които не познаваш със сигурност. При съмнение ги покажи на специалист.</p>" },
      { type: "example", html: "<p>Хифите на много гъби обвиват корените на дърветата. Гъбата дава вода и соли, дървото — захари. Тази взаимна полза се нарича <b>микориза</b>.</p>" }
    ],
    exercises: [
      C("Как се наричат тънките нишки, от които е изградено тялото на гъбата?", ["хифи", "ризоиди", "реснички", "жилки"], 0,
        ["Те образуват мицела.", "Думата е къса — четири букви."],
        "Тялото на гъбата е от хифи."),
      T("Как се нарича съвкупността от всички хифи на гъбата?", ["мицел", "мицелът", "мицела"],
        ["Той е под земята или в храната.", "Думата започва с „ми…“."],
        "Всички хифи заедно образуват мицела."),
      C("От коя гъба е получен първият антибиотик?", ["от печурката", "от зелената плесен (пеницилиум)", "от хлебните дрожди", "от мухоморката"], 1,
        ["Името на гъбата прилича на името на лекарството.", "Антибиотикът се казва пеницилин."],
        "Пеницилинът е получен от зелената плесен пеницилиум (Флеминг, 1928 г.)."),
      C("Как се размножават дрождите?", ["с пъпкуване", "със семена", "с шишарки", "с цветове"], 0,
        ["Върху клетката израства малка нова клетка.", "Тя прилича на пъпка."],
        "Дрождите се размножават с пъпкуване."),
      M("Кои гъби са отровни?", ["зелена мухоморка", "печурка", "червена мухоморка", "манатарка"], [0, 2],
        ["Печурката се продава в магазина.", "Мухоморките са отровни — двете."],
        "Зелената и червената мухоморка са отровни. Зелената е смъртоносна."),
      C("Какво да направиш, ако не си сигурен дали гъбата е ядлива?", ["да я опиташ малко", "да не я береш и да не я ядеш", "да я свариш дълго", "да я дадеш на животно"], 1,
        ["Варенето не маха отровата на мухоморката.", "Най-сигурното е да не рискуваш."],
        "Не бери и не яж непозната гъба. Варенето не я прави безопасна."),
      C("Как се нарича взаимната полза между гъба и корен на дърво?", ["паразитизъм", "микориза", "фотосинтеза", "пъпкуване"], 1,
        ["Гъбата дава вода, дървото — захари.", "Думата съдържа „мико-“ (гъба) и „-риза“ (корен)."],
        "Това е микориза.")
    ]
  });

  add({
    id: "biology.g7.mosses",
    lesson: [
      { type: "text", html: "<p><b>Мъховете</b> са ниски растения с просто стъбълце и листенца. Нямат истински корени — прикрепват се с <b>ризоиди</b>. Нямат проводящи тъкани, затова са ниски и живеят на влажни места.</p>" },
      { type: "text", html: "<p>Размножават се със <b>спори</b>, които се образуват в <b>кутийка</b> на дръжка. За оплождането е нужна <b>вода</b> — мъжките полови клетки плуват до женските.</p>" },
      { type: "example", html: "<p><b>Торфеният мъх (сфагнум)</b> задържа много вода. От отмрелите му части в блатата се образува <b>торф</b>.</p>" }
    ],
    exercises: [
      C("С какво се прикрепват мъховете към почвата?", ["с корени", "с ризоиди", "с хифи", "с коренище"], 1,
        ["Истински корени мъховете нямат.", "Думата започва с „ризо…“."],
        "Мъховете се прикрепват с ризоиди."),
      C("Защо мъховете растат на влажни места?", ["защото не понасят светлина", "защото водата им трябва за оплождането", "защото имат големи корени", "защото са водорасли"], 1,
        ["Помисли как се движат мъжките полови клетки.", "Те плуват."],
        "Мъжките полови клетки плуват във вода до женските — затова им трябва влага."),
      C("Къде се образуват спорите на мъха?", ["в кутийка на дръжка", "в шишарка", "в цвят", "по долната страна на листата"], 0,
        ["Тя стърчи над мъха като малка главичка.", "По долната страна на листата са спорите на папратта."],
        "Спорите на мъха се образуват в кутийка."),
      T("Какво се образува от отмрелия торфен мъх в блатата?", ["торф", "торфът"],
        ["Мъхът се казва торфен.", "Ползва се за гориво и за почва за саксии."],
        "От торфения мъх се образува торф."),
      M("Кои твърдения за мъховете са верни?", ["Нямат проводящи тъкани.", "Имат цветове.", "Размножават се със спори.", "Имат истински корени."], [0, 2],
        ["Цветове имат само покритосеменните.", "Мъховете се прикрепват с ризоиди, а не с корени."],
        "Мъховете нямат проводящи тъкани и се размножават със спори. Нямат цветове и истински корени."),
      C("Защо мъховете са ниски растения?", ["защото нямат проводящи тъкани", "защото са млади", "защото растат на сянка", "защото нямат хлорофил"], 0,
        ["Как стига водата до горните части?", "Без проводящи тъкани водата не може да се вдигне високо."],
        "Без проводящи тъкани водата не стига далеч — затова мъховете са ниски."),
      C("Как се нарича торфеният мъх с друго име?", ["хвощ", "плаун", "сфагнум", "лишей"], 2,
        ["Името е латинско.", "Започва със „сф…“."],
        "Торфеният мъх се нарича сфагнум."),
      C("Какво нямат мъховете?", ["хлорофил", "листенца", "стъбълце", "истински корени"], 3,
        ["Те се прикрепват с ризоиди.", "Ризоидите не са корени."],
        "Мъховете нямат истински корени."),
      C("Какво свойство на торфения мъх е важно за блатата?", ["задържа много вода", "отровен е", "гори под вода", "има цветове"], 0,
        ["Той е като гъба за миене.", "Затова блатото остава влажно."],
        "Торфеният мъх задържа много вода."),
      C("Как стигат мъжките полови клетки на мъха до женските?", ["с вятъра", "плуват във вода", "с насекоми", "с птици"], 1,
        ["Затова мъховете живеят на влажни места.", "Нужни са капки дъжд или роса."],
        "Мъжките клетки плуват във вода до женските.")
    ]
  });

  add({
    id: "biology.g7.ferns",
    lesson: [
      { type: "text", html: "<p><b>Папратовидните</b> (папрати, хвощове, плаунове) са първите растения с истински <b>корени</b>, стъбло, листа и <b>проводящи тъкани</b>. Затова могат да са по-високи от мъховете.</p>" },
      { type: "text", html: "<p>Стъблото на папратта е под земята — <b>коренище</b>. Спорите се образуват в кафяви купчинки по <b>долната страна на листата</b>. За оплождането също е нужна вода.</p>" },
      { type: "example", html: "<p>Преди милиони години е имало дървовидни папрати, хвощове и плаунове. От техните останки са се образували <b>каменните въглища</b>.</p>" }
    ],
    exercises: [
      C("Къде са спорите на папратта?", ["в цветовете", "по долната страна на листата", "в шишарките", "в корените"], 1,
        ["Обърни листо на папрат — ще видиш кафяви точки.", "Те са отдолу на листата."],
        "Спорите са в купчинки по долната страна на листата."),
      C("Какво имат папратите, което мъховете нямат?", ["хлорофил", "спори", "истински корени и проводящи тъкани", "клетки"], 2,
        ["Мъховете се прикрепват с ризоиди.", "Папратите са по-високи — водата се качва по специална тъкан."],
        "Папратите имат истински корени и проводящи тъкани."),
      C("От какви растения са се образували каменните въглища?", ["от древни дървовидни папратовидни", "от днешните кактуси", "от водорасли в морето", "от житни растения"], 0,
        ["Това са били гори преди милиони години.", "Растенията били папрати, хвощове и плаунове — но дървовидни."],
        "Каменните въглища са от древни дървовидни папрати, хвощове и плаунове."),
      M("Кои растения са папратовидни?", ["папрат", "хвощ", "бял бор", "плаун", "лале"], [0, 1, 3],
        ["Боровете са голосеменни, лалето — покритосеменно.", "Папратовидните нямат семена."],
        "Папратта, хвощът и плаунът са папратовидни."),
      T("Как се нарича подземното стъбло на папратта?", ["коренище", "коренището"],
        ["Прилича на корен, но е стъбло.", "Думата започва с „корен…“."],
        "Подземното стъбло е коренище."),
      C("Нужна ли е вода за оплождането при папратите?", ["Да, мъжките клетки плуват във вода.", "Не, прашецът се носи от вятъра.", "Не, оплождат се с насекоми.", "Папратите не се оплождат."], 0,
        ["Папратите нямат прашец.", "Както при мъховете, мъжките клетки плуват."],
        "Да — както при мъховете, оплождането става във вода."),
      C("Защо папратите могат да са по-високи от мъховете?", ["растат на слънце", "нямат листа", "имат корени и проводящи тъкани", "имат цветове"], 2,
        ["Водата трябва да стигне до върха на растението.", "По какво се пренася тя?"],
        "Корените и проводящите тъкани носят вода нагоре — затова папратите са по-високи."),
      C("Какъв цвят са купчинките със спори по листата на папратта?", ["бели", "сини", "червени", "кафяви"], 3,
        ["Те са по долната страна на листата.", "Цветът е като на сухи листа."],
        "Купчинките със спори са кафяви."),
      C("Имат ли папратите цветове и семена?", ["не — размножават се със спори", "да, и двете", "само цветове", "само семена"], 0,
        ["Спомни си какво има по долната страна на листата.", "Семена имат голосеменните и покритосеменните."],
        "Папратите нямат цветове и семена. Размножават се със спори."),
      C("Къде обикновено расте папратта?", ["в пустини", "на сенчести и влажни места в горите", "в морето", "по голи скали на слънце"], 1,
        ["За оплождането ѝ е нужна вода.", "Търси сянка и влага."],
        "Папратта расте на сенчести и влажни места.")
    ]
  });

  add({
    id: "biology.g7.gymnosperms",
    lesson: [
      { type: "text", html: "<p><b>Голосеменните</b> се размножават със <b>семена</b>, но нямат цветове и плодове. Семената лежат открито („голи“) върху люспите на <b>шишарките</b>.</p>" },
      { type: "text", html: "<p>Прашецът се пренася от <b>вятъра</b>. За оплождането <b>не е нужна вода</b> — затова голосеменните растат и на сухи и студени места.</p>" },
      { type: "example", html: "<p>Повечето са вечнозелени иглолистни дървета: бял и черен бор, смърч, ела, хвойна, тис. Бялата и черната мура в Пирин са редки балкански видове. Лиственицата е изключение — тя губи иглите си всяка есен.</p>" }
    ],
    exercises: [
      C("Защо растенията се наричат голосеменни?", ["защото нямат листа", "защото семената им лежат открито върху люспите на шишарките", "защото нямат корени", "защото семената им са без обвивка"], 1,
        ["Сравни с ябълката: там семето е скрито в плод.", "Тук семето не е затворено в плод."],
        "Семената им не са в плод — лежат открито върху люспите на шишарките."),
      C("Как се пренася прашецът при боровете?", ["от пчели", "от вятъра", "от водата", "от птици"], 1,
        ["Боровете нямат красиви цветове, които да привличат насекоми.", "През пролетта жълтият прашец се вижда като прах във въздуха."],
        "Прашецът на голосеменните се пренася от вятъра."),
      M("Кои растения са голосеменни?", ["бял бор", "дъб", "смърч", "ела", "папрат", "хвойна"], [0, 2, 3, 5],
        ["Дъбът има плод — жълъд.", "Папратта няма семена."],
        "Бял бор, смърч, ела и хвойна са голосеменни."),
      T("Как се наричат органите, в които голосеменните образуват семена?", ["шишарки", "шишарка", "шишарките"],
        ["Боровете ги имат — дървени, с люспи.", "Думата започва с „ши…“."],
        "Семената се образуват в шишарки."),
      C("Кое иглолистно дърво губи иглите си през есента?", ["смърч", "бял бор", "лиственица", "ела"], 2,
        ["Името му подсказва, че е като широколистните.", "„Листвен…“"],
        "Лиственицата губи иглите си всяка есен."),
      C("Нужна ли е вода за оплождането при голосеменните?", ["Да, винаги.", "Не, прашецът стига до семепъпката с вятъра.", "Само при дъжд.", "Голосеменните нямат оплождане."], 1,
        ["Голосеменните имат прашец.", "Това им позволява да живеят и на сухи места."],
        "Не. Прашецът се носи с вятъра — вода не е нужна. Това е предимство пред папратите."),
      C("Кои са редките балкански видове бор в Пирин?", ["смърчът и елата", "хвойната и тисът", "бялата и черната мура", "лиственицата и смърчът"], 2,
        ["Името им не е „бор“, а друго.", "Започва с „м“."],
        "Бялата и черната мура са редки балкански видове."),
      C("Какво нямат голосеменните растения?", ["семена", "корени", "игли", "цветове и плодове"], 3,
        ["Семената им лежат открито.", "Няма какво да ги обвие."],
        "Голосеменните нямат цветове и плодове."),
      C("Защо голосеменните растат и на сухи и студени места?", ["не им трябва вода за оплождането", "нямат нужда от светлина", "корените им са във водата", "не правят фотосинтеза"], 0,
        ["Прашецът се носи от вятъра.", "Сравни с мъховете и папратите."],
        "За оплождането им не е нужна вода."),
      M("Кои дървета са вечнозелени иглолистни? Избери всички.", ["смърч", "ела", "лиственица", "черен бор", "бук"], [0, 1, 3],
        ["Букът е широколистен.", "Едно иглолистно губи иглите си наесен."],
        "Смърчът, елата и черният бор са вечнозелени. Лиственицата губи иглите си, букът е широколистен.")
    ]
  });

  add({
    id: "biology.g7.angiosperms",
    lesson: [
      { type: "text", html: "<p><b>Покритосеменните</b> имат <b>цвят</b>, а семената им са скрити в <b>плод</b>. Това е най-голямата група растения.</p>" },
      { type: "text", html: "<p>Части на цвета:</p><ul><li><b>чашка</b> и <b>венче</b> — пазят и привличат;</li><li><b>тичинки</b> (мъжки) — в прашника се образува прашец;</li><li><b>плодник</b> (женски) — близалце, стълбче и яйчник със семепъпки.</li></ul>" },
      { type: "text", html: "<p><b>Опрашване</b> е пренасянето на прашеца върху близалцето — от насекоми или от вятъра. След <b>оплождането</b> семепъпката става <b>семе</b>, а яйчникът — <b>плод</b>.</p>" },
      { type: "tip", html: "<p>Запомни: семепъпка → семе; яйчник → плод.</p>" }
    ],
    exercises: [
      C("От коя част на цвета се образува плодът?", ["от тичинката", "от венчелистчетата", "от яйчника", "от чашката"], 2,
        ["Тази част е в долния край на плодника.", "Вътре в нея са семепъпките."],
        "Плодът се образува от яйчника."),
      C("Какво се образува от семепъпката след оплождането?", ["плод", "семе", "прашец", "цвят"], 1,
        ["Името подсказва.", "Семе-пъпка → ?"],
        "От семепъпката се образува семе."),
      T("Как се нарича пренасянето на прашеца върху близалцето?", ["опрашване", "опрашването"],
        ["Това правят пчелите и вятърът.", "Думата идва от „прашец“."],
        "Това е опрашването."),
      M("Кои части образуват плодника?", ["близалце", "прашник", "стълбче", "яйчник", "венче"], [0, 2, 3],
        ["Прашникът е част от тичинката.", "Плодникът има три части: горе, по средата и долу."],
        "Плодникът се състои от близалце, стълбче и яйчник."),
      C("Коя е мъжката част на цвета?", ["плодникът", "тичинката", "чашката", "яйчникът"], 1,
        ["В нея се образува прашецът.", "Тя има дръжка и прашник."],
        "Мъжката част е тичинката."),
      C("Как се опрашват житото и царевицата?", ["от пчели", "от вятъра", "от птици", "от водата"], 1,
        ["Цветовете им са дребни, без ярко венче и аромат.", "Прашецът им е много и е лек."],
        "Житото и царевицата се опрашват от вятъра."),
      C("Защо растенията се наричат покритосеменни?", ["защото семената им са затворени в плод", "защото листата им покриват семената", "защото растат под земята", "защото нямат семена"], 0,
        ["Сравни с голосеменните — при тях семената са открити.", "Помисли за ябълка и череша."],
        "Семената на покритосеменните са затворени („покрити“) в плод.")
    ]
  });

  add({
    id: "biology.g7.monocots-dicots",
    lesson: [
      { type: "text", html: "<p>Покритосеменните се делят на два класа според броя на <b>семеделите</b> (първите листа на зародиша в семето).</p>" },
      { type: "text", html: "<table><tr><th>Белег</th><th>Двусемеделни</th><th>Едносемеделни</th></tr><tr><td>Семедели</td><td>2</td><td>1</td></tr><tr><td>Жилкуване</td><td>мрежесто</td><td>успоредно или дъговидно</td></tr><tr><td>Корен</td><td>главен корен</td><td>брадест корен</td></tr><tr><td>Части на цвета</td><td>по 4 или 5</td><td>по 3</td></tr></table>" },
      { type: "example", html: "<p>Двусемеделни: фасул, грах, роза, ябълка, слънчоглед, дъб. Едносемеделни: жито, царевица, ориз, лале, лук, кокиче.</p>" }
    ],
    exercises: [
      C("Растение има брадест корен и листа с успоредно жилкуване. От кой клас е?", ["двусемеделни", "едносемеделни", "голосеменни", "папратовидни"], 1,
        ["Сравни с житото и царевицата.", "Брадестият корен е без главен корен."],
        "Брадестият корен и успоредното жилкуване са белези на едносемеделните."),
      C("Към кой клас е фасулът?", ["едносемеделни", "двусемеделни"], 1,
        ["Разтвори накиснато зърно фасул — колко половинки има?", "Двете половинки са двата семедела."],
        "Фасулът е двусемеделно растение."),
      M("Кои растения са едносемеделни?", ["жито", "роза", "царевица", "лале", "слънчоглед", "лук"], [0, 2, 3, 5],
        ["Едносемеделните имат успоредно жилкуване на листата.", "Розата и слънчогледът имат мрежесто жилкуване."],
        "Житото, царевицата, лалето и лукът са едносемеделни."),
      N("Колко семедела има зародишът на двусемеделните растения?", 2,
        ["Името подсказва.", "„Дву-“ значи две."],
        "Двусемеделните имат 2 семедела.", "семедела"),
      C("Цвят има 6 венчелистчета. Вероятно растението е:", ["едносемеделно", "двусемеделно"], 0,
        ["При едносемеделните частите са по 3 или кратни на 3.", "6 = 2 · 3."],
        "6 е кратно на 3 — вероятно е едносемеделно (напр. лале)."),
      T("Какво жилкуване имат листата на двусемеделните?", ["мрежесто", "мрежовидно"],
        ["Жилките се разклоняват като мрежа.", "Думата започва с „мреж…“."],
        "Двусемеделните имат мрежесто жилкуване.")
    ],
    generator: "bioMonoDicot"
  });

  G("bioMonoDicot", function (rng) {
    var mono = ["жито", "царевица", "ориз", "лале", "лук", "кокиче", "ечемик"], di = ["фасул", "грах", "роза", "ябълка", "слънчоглед", "дъб", "домат"];
    var traitsM = ["листата са с успоредно жилкуване", "коренът е брадест", "цветът има 3 венчелистчета", "зародишът има 1 семедел"];
    var traitsD = ["листата са с мрежесто жилкуване", "има главен корен", "цветът има 5 венчелистчета", "зародишът има 2 семедела"];
    var opts = ["едносемеделни", "двусемеделни"], isMono = rng() < 0.5, k = ri(rng, 0, 1);
    var ans = isMono ? 0 : 1;
    if (k === 0) {
      var p = pick(rng, isMono ? mono : di);
      return { type: "choice", prompt: "Към кой клас е <b>" + p + "</b>?", choices: opts, answer: ans,
        hints: ["Спомни си листата и корена на растението.", isMono ? "Листата са дълги, с успоредни жилки." : "Листата са с разклонени, мрежести жилки."],
        explanation: "Растението „" + p + "“ е от клас " + opts[ans] + "." };
    }
    var t = pick(rng, isMono ? traitsM : traitsD);
    return { type: "choice", prompt: "За растение знаем: " + t + ". От кой клас е?", choices: opts, answer: ans,
      hints: ["Спомни си белезите на двата класа: жилкуване на листата, вид на корена, брой на частите на цвета, брой на семеделите.", "Двусемеделни: мрежесто жилкуване, главен корен, части по 4–5. Едносемеделни: успоредно жилкуване, брадест корен, части по 3."],
      explanation: "Това е белег на " + opts[ans] + "те." };
  });

  /* =================== 7. КЛАС: ЖИВОТНИ =================== */

  add({
    id: "biology.g7.sponges-cnidarians",
    lesson: [
      { type: "text", html: "<p><b>Гъбите (спонгиите)</b> са най-простите многоклетъчни животни. Живеят прикрепени на дъното на водата. Тялото им е като торбичка с много <b>пори</b>. Те прецеждат водата и задържат храната. Нямат истински тъкани и органи.</p>" },
      { type: "text", html: "<p><b>Мешестите</b> (хидра, медузи, корали, актинии) имат тяло като торбичка с <b>един отвор</b> — устата, обиколена от пипала. По пипалата имат <b>парещи клетки</b>, с които ловят плячка. Тялото им има <b>лъчева симетрия</b>.</p>" },
      { type: "example", html: "<p>Сладководната <b>хидра</b> се размножава безполово с <b>пъпкуване</b> и може да възстанови изгубена част от тялото си. Коралите изграждат коралови рифове в топлите морета.</p>" }
    ],
    exercises: [
      C("Какви клетки имат пипалата на мешестите?", ["парещи", "мускулни", "костни", "кръвни"], 0,
        ["С тях мешестите ловят плячка.", "Ако докоснеш медуза, кожата те смъди."],
        "Пипалата на мешестите имат парещи клетки."),
      C("Колко отвора има храносмилателната кухина на хидрата?", ["нито един", "един — устата", "два — уста и анус", "много пори"], 1,
        ["Храната влиза и остатъците излизат през едно и също място.", "Порите са при спонгиите."],
        "Хидрата има един отвор — устата."),
      T("Как се размножава безполово хидрата?", ["пъпкуване", "с пъпкуване", "чрез пъпкуване"],
        ["Върху тялото израства малка хидра.", "Същото правят и дрождите."],
        "Хидрата се размножава с пъпкуване."),
      M("Кои животни са мешести?", ["хидра", "медуза", "дъждовен червей", "корал", "охлюв", "актиния"], [0, 1, 3, 5],
        ["Мешестите имат пипала с парещи клетки.", "Червеят и охлювът са от други типове."],
        "Хидрата, медузата, коралът и актинията са мешести."),
      C("Как се хранят спонгиите?", ["ловят плячка с пипала", "прецеждат водата през порите", "фотосинтезират", "пасат водорасли"], 1,
        ["Те живеят прикрепени и не могат да гонят храна.", "Тялото им е пълно с малки дупчици."],
        "Спонгиите прецеждат водата, която минава през порите, и задържат храната."),
      C("Каква симетрия има тялото на медузата?", ["двустранна", "лъчева", "няма симетрия", "спирална"], 1,
        ["Погледни медузата отгоре.", "Частите ѝ са наредени около център, като спици."],
        "Мешестите имат лъчева симетрия."),
      C("Кои са най-простите многоклетъчни животни?", ["мешестите", "спонгиите (гъбите)", "мекотелите", "насекомите"], 1,
        ["Те нямат истински тъкани и органи.", "Тялото им е като торбичка с пори."],
        "Спонгиите са най-простите многоклетъчни животни."),
      C("Какво изграждат коралите в топлите морета?", ["пясъчни дюни", "ледници", "коралови рифове", "вулкани"], 2,
        ["Коралите са мешести.", "Голямата бариера край Австралия е такава."],
        "Коралите изграждат коралови рифове."),
      C("Какво може хидрата, ако изгуби част от тялото си?", ["нищо — умира", "да стане медуза", "да пусне корени", "да я възстанови"], 3,
        ["Хидрата има силна способност за възстановяване.", "Изгубената част израства отново."],
        "Хидрата може да възстанови изгубената част."),
      C("Какво обикаля устата на мешестите?", ["пипала", "перки", "хриле", "крака"], 0,
        ["С тях ловят плячка.", "По тях са парещите клетки."],
        "Устата на мешестите е обиколена от пипала.")
    ]
  });

  add({
    id: "biology.g7.worms",
    lesson: [
      { type: "text", html: "<ul><li><b>Плоски червеи</b> — тялото е сплеснато. Свободноживеещ е планарията. Паразити: <b>тения</b> (в червата), <b>чернодробен метил</b>.</li><li><b>Обли червеи</b> — тялото е кръгло на напречен срез. Паразити при човека: <b>аскарида</b>, <b>острица</b>.</li><li><b>Пръстеновидни червеи</b> — тялото е от еднакви <b>членчета</b>. Представители: <b>дъждовен червей</b>, пиявица.</li></ul>" },
      { type: "text", html: "<p>Дъждовният червей <b>диша през влажната си кожа</b>. Прокопава ходове, разрохква почвата и прави хумус — полезен е за растенията.</p>" },
      { type: "tip", html: "<p>Как се пазим от червеите паразити: мий ръцете преди ядене и след тоалетна, мий плодовете и зеленчуците, яж само добре сготвено месо.</p>" }
    ],
    exercises: [
      C("Към кой тип червеи е дъждовният червей?", ["плоски", "обли", "пръстеновидни"], 2,
        ["Тялото му е от много еднакви части.", "Тези части приличат на пръстенчета."],
        "Дъждовният червей е пръстеновиден червей."),
      C("Как диша дъждовният червей?", ["с хриле", "с бели дробове", "през влажната си кожа", "с трахеи"], 2,
        ["Затова излиза на повърхността след дъжд, когато почвата е пълна с вода.", "Кожата му трябва да е влажна."],
        "Дъждовният червей диша през влажната си кожа."),
      M("Кои червеи са паразити по човека?", ["тения", "дъждовен червей", "аскарида", "острица", "планария"], [0, 2, 3],
        ["Планарията и дъждовният червей живеят свободно.", "Паразитите живеят в червата на човека."],
        "Тенията, аскаридата и острицата са паразити."),
      M("Кои навици пазят от червеи паразити?", ["миене на ръцете преди ядене", "ядене на недопечено месо", "миене на плодовете и зеленчуците", "пиене на вода от локва"], [0, 2],
        ["Яйцата на паразитите са по мръсни ръце, храна и вода.", "Сготвеното месо е безопасно, а недопеченото — не."],
        "Пазят миенето на ръцете и на плодовете и зеленчуците."),
      C("Към кой тип е тенията?", ["плоски червеи", "обли червеи", "пръстеновидни червеи", "мекотели"], 0,
        ["Тялото ѝ е като лента.", "Тя е сплескана."],
        "Тенията е плосък червей."),
      T("Как се наричат еднаквите части, от които е изградено тялото на пръстеновидните червеи?", ["членчета", "членче", "сегменти", "пръстенчета"],
        ["Тялото на дъждовния червей е от много еднакви части, наредени една след друга.", "Думата започва с „член…“."],
        "Тялото е от членчета (сегменти)."),
      C("Каква е ползата от дъждовните червеи?", ["разрохкват почвата и правят хумус", "опрашват цветята", "унищожават вредителите", "пречистват въздуха"], 0,
        ["Те живеят в почвата и ядат гниещи листа.", "Ходовете им пускат въздух и вода в почвата."],
        "Дъждовните червеи разрохкват почвата и правят хумус.")
    ]
  });

  add({
    id: "biology.g7.molluscs",
    lesson: [
      { type: "text", html: "<p><b>Мекотелите</b> имат меко, нечленесто тяло. То е обвито от <b>мантия</b>, която при повечето отделя <b>черупка</b>. Имат мускулест <b>крак</b>.</p>" },
      { type: "text", html: "<ul><li><b>Коремоноги</b> — охлюви (гроздов охлюв, голи охлюви). Пълзят по крака си.</li><li><b>Миди</b> — имат <b>две</b> черупки. Прецеждат водата и така я пречистват. В бисерната мида се образува бисер.</li><li><b>Главоноги</b> — октопод, сепия, калмар. Имат пипала с вендузи и мастилена торбичка. Черупката им е скрита или липсва.</li></ul>" }
    ],
    exercises: [
      C("Към кой клас мекотели е гроздовият охлюв?", ["миди", "главоноги", "коремоноги"], 2,
        ["Той пълзи по широкия си крак.", "Името на класа казва къде е кракът."],
        "Охлювите са коремоноги."),
      C("Кои мекотели прецеждат водата и така я пречистват?", ["мидите", "охлювите", "октоподите", "калмарите"], 0,
        ["Те живеят неподвижно на дъното.", "Имат две черупки."],
        "Мидите прецеждат водата."),
      C("Кой мекотел изпуска мастило, когато е в опасност?", ["гроздовият охлюв", "черната мида", "сепията", "голият охлюв"], 2,
        ["Той е главоного.", "Мастилото скрива бягството му."],
        "Сепията (и октоподът, калмарът) изпускат мастило."),
      M("Кои са общи белези на мекотелите?", ["меко, нечленесто тяло", "мантия", "членести крака", "мускулест крак", "пера"], [0, 1, 3],
        ["Членестите крака са на членестоногите.", "Мекотелите са без вътрешен скелет и без членчета."],
        "Мекотелите имат меко нечленесто тяло, мантия и мускулест крак."),
      N("Колко черупки има мидата?", 2,
        ["Те се отварят и затварят като кутийка.", "Мидите са „двучерупчести“."],
        "Мидата има 2 черупки.", "черупки"),
      T("Какво ценно образование може да се получи в бисерната мида?", ["бисер", "перла", "бисери"],
        ["То е кръгло и блести.", "Името на мидата го казва."],
        "В бисерната мида се образува бисер (перла)."),
      C("Коя част на мекотелите отделя черупката?", ["кракът", "мантията", "хрилете", "пипалата"], 1,
        ["Тя обвива тялото.", "Името ѝ звучи като дреха."],
        "Мантията отделя черупката."),
      M("Кои животни са главоноги? Избери всички.", ["октопод", "сепия", "калмар", "гроздов охлюв", "черна мида"], [0, 1, 2],
        ["Главоногите имат пипала с вендузи.", "Охлювът и мидата са от други класове."],
        "Октоподът, сепията и калмарът са главоноги."),
      C("Какво има по пипалата на главоногите?", ["парещи клетки", "пера", "вендузи", "люспи"], 2,
        ["С тях се залепват за плячката.", "Прилича на малки чашки."],
        "Пипалата на главоногите имат вендузи."),
      C("Как се придвижва охлювът?", ["лети", "скача", "плува с перки", "пълзи по мускулестия си крак"], 3,
        ["Коремоноги значи „крак на корема“.", "Оставя лепкава следа."],
        "Охлювът пълзи по мускулестия си крак.")
    ]
  });

  add({
    id: "biology.g7.arthropods",
    lesson: [
      { type: "text", html: "<p><b>Членестоногите</b> имат <b>членести крайници</b> и твърда външна обвивка от <b>хитин</b> — външен скелет. За да растат, те сменят обвивката си — <b>линеят</b>. Това е най-голямата група животни.</p>" },
      { type: "text", html: "<table><tr><th>Клас</th><th>Части на тялото</th><th>Крака</th><th>Антени</th></tr><tr><td>Ракообразни</td><td>главогръд и коремче</td><td>5 чифта (10)</td><td>2 чифта</td></tr><tr><td>Паякообразни</td><td>главогръд и коремче</td><td>4 чифта (8)</td><td>няма</td></tr><tr><td>Насекоми</td><td>глава, гърди и коремче</td><td>3 чифта (6)</td><td>1 чифт</td></tr></table>" },
      { type: "example", html: "<p>Ракообразни: речен рак, скарида. Паякообразни: кръстат паяк, кърлеж, скорпион. Насекоми: пчела, муха, калинка, скакалец. Кърлежите могат да пренасят болести — след разходка в гората прегледай кожата си.</p>" }
    ],
    exercises: [
      N("Колко крака има паякът?", 8,
        ["Паякообразните имат 4 чифта крака.", "4 · 2 = ?"],
        "Паякът има 4 чифта, т.е. 8 крака.", "крака"),
      C("Животно има 3 чифта крака и тяло от глава, гърди и коремче. Какво е то?", ["паякообразно", "насекомо", "ракообразно", "мекотело"], 1,
        ["3 чифта = 6 крака.", "Пчелата и мухата имат толкова крака."],
        "Това е насекомо."),
      C("Към кой клас е кърлежът?", ["насекоми", "ракообразни", "паякообразни", "червеи"], 2,
        ["Преброй краката му: 8.", "Няма антени."],
        "Кърлежът е паякообразно."),
      C("Защо членестоногите линеят?", ["за да сменят цвета си", "защото твърдата обвивка не расте заедно с тях", "за да се скрият от хищници", "за да зимуват"], 1,
        ["Обвивката им е от хитин и е твърда.", "Тя не може да се разтяга."],
        "Хитиновата обвивка не расте — затова животното я сменя, за да порасне."),
      M("Кои животни са ракообразни?", ["речен рак", "скарида", "скорпион", "калинка"], [0, 1],
        ["Ракообразните живеят най-често във водата и дишат с хриле.", "Скорпионът е паякообразно, калинката — насекомо."],
        "Речният рак и скаридата са ракообразни."),
      T("От какво вещество е външната обвивка на членестоногите?", ["хитин", "хитинът"],
        ["От същото е и клетъчната стена на гъбите.", "Думата започва с „хи…“."],
        "Обвивката е от хитин."),
      C("Колко чифта антени имат паякообразните?", ["нито един", "един", "два", "три"], 0,
        ["Сравни с таблицата в урока.", "Паякът опипва с предните си крайници, а не с антени."],
        "Паякообразните нямат антени.")
    ],
    generator: "bioArthropod"
  });

  var ARTHRO = {
    "насекоми": { legs: 6, list: ["медоносна пчела", "домашна муха", "калинка", "скакалец", "мравка", "бръмбар рогач", "пеперуда"] },
    "паякообразни": { legs: 8, list: ["кръстат паяк", "кърлеж", "скорпион"] },
    "ракообразни": { legs: 10, list: ["речен рак", "скарида", "морски рак"] }
  };
  G("bioArthropod", function (rng) {
    var cls = Object.keys(ARTHRO), c = pick(rng, cls), k = ri(rng, 0, 2), a = pick(rng, ARTHRO[c].list);
    var tbl = "Насекоми — 6 крака, паякообразни — 8, ракообразни — 10.";
    if (k === 0) {
      var opts = shuffle(rng, cls);
      return { type: "choice", prompt: "Към кой клас членестоноги е <b>" + a + "</b>?", choices: opts, answer: opts.indexOf(c),
        hints: ["Спомни си колко крака има.", tbl], explanation: "„" + a + "“ е от клас " + c + " — има " + ARTHRO[c].legs + " крака." };
    }
    if (k === 1) {
      return num("Колко крака има животно от клас " + c + "?", ARTHRO[c].legs,
        ["Помисли за пример: " + ARTHRO[c].list[0] + ".", tbl], "Членестоногите от клас " + c + " имат " + ARTHRO[c].legs + " крака (" + ARTHRO[c].legs / 2 + " чифта).", "крака");
    }
    var o2 = shuffle(rng, cls);
    return { type: "choice", prompt: "Членестоного има " + ARTHRO[c].legs + " крака. Към кой клас е?", choices: o2, answer: o2.indexOf(c),
      hints: ["Сети се за пример от всеки клас: муха, паяк, рак. Колко крака има всеки?", tbl], explanation: ARTHRO[c].legs + " крака имат " + c + "те." };
  });

  add({
    id: "biology.g7.insects",
    lesson: [
      { type: "text", html: "<p>Насекомите се развиват с превръщане.</p><ul><li><b>Пълно превръщане</b>: яйце → ларва → <b>какавида</b> → възрастно. Пример: пеперуда (ларвата е гъсеница), пчела, муха, калинка, комар.</li><li><b>Непълно превръщане</b>: яйце → ларва → възрастно, <b>без какавида</b>. Ларвата прилича на възрастното. Пример: скакалец, водно конче, хлебарка.</li></ul>" },
      { type: "text", html: "<p>Насекомите опрашват растенията. Пчелата дава мед и восък, а <b>копринената буба</b> — коприна. Някои са вредители (колорадски бръмбар по картофите), а други пренасят болести (комари, мухи).</p>" },
      { type: "tip", html: "<p>Пчелите и мравките живеят в семейства с разделение на труда — те са обществени насекоми.</p>" }
    ],
    exercises: [
      C("Кой етап има при пълното превръщане, но липсва при непълното?", ["яйцето", "ларвата", "какавидата", "възрастното"], 2,
        ["При непълното ларвата направо става възрастно.", "Гъсеницата се превръща в … , а после в пеперуда."],
        "Какавидата е само при пълното превръщане."),
      M("Кои насекоми се развиват с пълно превръщане?", ["пеперуда", "скакалец", "пчела", "домашна муха", "водно конче"], [0, 2, 3],
        ["Скакалецът и водното конче нямат какавида.", "Ларвите им приличат на възрастните."],
        "Пеперудата, пчелата и мухата имат пълно превръщане."),
      C("Какво е гъсеницата?", ["възрастна пеперуда", "ларва на пеперуда", "какавида на пеперуда", "яйце на пеперуда"], 1,
        ["Тя се храни много и расте.", "От нея после се образува какавида."],
        "Гъсеницата е ларвата на пеперудата."),
      N("Колко етапа има развитието с пълно превръщане?", 4,
        ["Яйце → … → … → възрастно.", "Яйце, ларва, какавида, възрастно."],
        "Етапите са 4: яйце, ларва, какавида, възрастно.", "етапа"),
      C("Кое насекомо дава коприна?", ["медоносната пчела", "копринената буба", "калинката", "мравката"], 1,
        ["Името подсказва.", "Тя е ларва на пеперуда и си прави пашкул."],
        "Коприната се получава от пашкула на копринената буба."),
      T("Кой бръмбар е вредител по картофите?", ["колорадски", "колорадски бръмбар", "колорадският бръмбар"],
        ["Той е на жълти и черни ивици.", "Името идва от щат в САЩ."],
        "Това е колорадският бръмбар."),
      M("Кои насекоми се развиват с непълно превръщане? Избери всички.", ["скакалец", "водно конче", "хлебарка", "пеперуда", "пчела"], [0, 1, 2],
        ["При непълното превръщане няма какавида.", "Пеперудата има гъсеница и какавида."],
        "Скакалецът, водното конче и хлебарката се развиват без какавида."),
      C("Кои насекоми са обществени?", ["пчелите и мравките", "скакалците и калинките", "пеперудите и мухите", "водните кончета"], 0,
        ["Живеят в семейства.", "Имат разделение на труда."],
        "Пчелите и мравките са обществени насекоми."),
      N("Колко етапа има развитието с непълно превръщане?", 3,
        ["Яйце → ларва → …", "Какавида няма."],
        "Яйце, ларва и възрастно — 3 етапа."),
      C("Каква е ползата от насекомите за растенията?", ["ядат корените им", "опрашват ги", "пият водата им", "нямат полза"], 1,
        ["Пчелите летят от цвят на цвят.", "Пренасят прашеца."],
        "Насекомите опрашват растенията.")
    ]
  });

  add({
    id: "biology.g7.chordate-traits",
    lesson: [
      { type: "text", html: "<p><b>Хордовите</b> имат три общи белега (поне като зародиш):</p><ul><li><b>хорда</b> — еластична гръбна струна, която служи за опора;</li><li><b>нервна тръба</b> на гърба, над хордата;</li><li><b>хрилни цепки</b> в гърлото.</li></ul>" },
      { type: "text", html: "<p>Малкото морско животно <b>ланцетник</b> запазва хордата цял живот. При <b>гръбначните</b> хордата се заменя с <b>гръбначен стълб</b>. Гръбначните са пет класа: риби, земноводни, влечуги, птици и бозайници.</p>" },
      { type: "tip", html: "<p>Рибите, земноводните и влечугите имат <b>променлива</b> телесна температура. Птиците и бозайниците имат <b>постоянна</b> телесна температура.</p>" }
    ],
    exercises: [
      C("Какво е хордата?", ["еластична гръбна струна за опора", "вид хриле", "кост на черепа", "кръвоносен съд"], 0,
        ["Тя е по дължината на гърба.", "Името на типа „хордови“ идва от нея."],
        "Хордата е еластична гръбна струна, която служи за опора."),
      C("Кое животно запазва хордата през целия си живот?", ["шаранът", "ланцетникът", "жабата", "кучето"], 1,
        ["То е малко морско животно.", "При гръбначните хордата се заменя."],
        "Ланцетникът има хорда цял живот."),
      N("Колко класа гръбначни животни изучаваме?", 5,
        ["Риби, земноводни, …", "Риби, земноводни, влечуги, птици, бозайници."],
        "Класовете са 5.", "класа"),
      M("Кои гръбначни имат постоянна телесна температура?", ["риби", "земноводни", "влечуги", "птици", "бозайници"], [3, 4],
        ["Гущерът се пече на слънце, за да се стопли.", "Перата и козината пазят топлината."],
        "Птиците и бозайниците имат постоянна телесна температура."),
      T("С какво се заменя хордата при гръбначните животни?", ["гръбначен стълб", "гръбначния стълб", "гръбначният стълб", "гръбнак"],
        ["Той е от много прешлени.", "Затова животните се наричат „гръбначни“."],
        "Хордата се заменя с гръбначен стълб."),
      C("Къде е нервната тръба при хордовите?", ["на корема", "на гърба, над хордата", "в опашката само", "няма такава"], 1,
        ["При човека гръбначният мозък е в гръбначния стълб.", "Той е на гърба."],
        "Нервната тръба е на гърба, над хордата."),
      C("Къде са хрилните цепки при хордовите?", ["на опашката", "на гърба", "в гърлото", "в корема"], 2,
        ["При рибите през тях минава водата.", "Те са близо до устата."],
        "Хрилните цепки са в гърлото."),
      M("Кои са трите общи белега на хордовите? Избери всички.", ["хорда", "нервна тръба на гърба", "хрилни цепки в гърлото", "перки", "пера"], [0, 1, 2],
        ["Белезите се срещат поне при зародиша.", "Перките и перата са само при някои групи."],
        "Общите белези са хорда, нервна тръба на гърба и хрилни цепки."),
      C("Кои гръбначни имат променлива телесна температура?", ["птиците и бозайниците", "само рибите", "всички", "рибите, земноводните и влечугите"], 3,
        ["Постоянна температура имат два класа.", "Кои са другите три?"],
        "Рибите, земноводните и влечугите имат променлива телесна температура."),
      C("Към кой клас гръбначни е човекът?", ["бозайници", "птици", "влечуги", "земноводни"], 0,
        ["Майките кърмят децата си.", "Имаме косми и млечни жлези."],
        "Човекът е бозайник.")
    ]
  });

  add({
    id: "biology.g7.fish",
    lesson: [
      { type: "text", html: "<p><b>Рибите</b> живеят във водата. Тялото им е с обтекаема форма и е покрито с <b>люспи</b> и слуз. Плуват с <b>перки</b>, а опашната перка тласка тялото напред.</p>" },
      { type: "text", html: "<ul><li>Дишат с <b>хриле</b> — поемат разтворения във водата кислород.</li><li><b>Плавателният мехур</b> им помага да стоят на една дълбочина.</li><li><b>Страничната линия</b> усеща движението и теченията във водата.</li><li>Сърцето е <b>двукамерно</b>, телесната температура — променлива.</li><li>Хвърлят хайвер (яйца) във водата.</li></ul>" },
      { type: "example", html: "<p>Хрущялни риби: акула, скат (скелетът им е от хрущял). Костни риби: шаран, пъстърва, скумрия.</p>" }
    ],
    exercises: [
      C("С какво дишат рибите?", ["с бели дробове", "с хриле", "през кожата само", "с трахеи"], 1,
        ["Те поемат кислорода, разтворен във водата.", "Хрилете са зад главата, под хрилните капаци."],
        "Рибите дишат с хриле."),
      C("Кой орган помага на рибата да стои на една дълбочина?", ["страничната линия", "плавателният мехур", "опашната перка", "хрилете"], 1,
        ["Той е пълен с газ.", "Когато се напълни повече, рибата изплува нагоре."],
        "Плавателният мехур."),
      C("Какво усеща страничната линия на рибите?", ["светлината", "движението и теченията на водата", "миризмите", "температурата на въздуха"], 1,
        ["Тя е по двете страни на тялото.", "С нея рибата „чува“ движение близо до себе си."],
        "Страничната линия усеща движението и теченията във водата."),
      N("Колко камери има сърцето на рибите?", 2,
        ["Сърцето на рибите е най-простото при гръбначните.", "Има едно предсърдие и една камера."],
        "Сърцето на рибите е двукамерно.", "камери"),
      T("Как се наричат яйцата на рибите?", ["хайвер", "хайверът"],
        ["Рибите го хвърлят във водата.", "Думата започва с „хай…“."],
        "Яйцата на рибите са хайвер."),
      M("Кои риби са хрущялни?", ["акула", "шаран", "скат", "пъстърва"], [0, 2],
        ["Скелетът им не е от кост.", "Двете морски хищни риби."],
        "Акулата и скатът са хрущялни риби."),
      C("С какво е покрито тялото на рибите?", ["с пера", "с люспи и слуз", "с козина", "с гола кожа"], 1,
        ["Слузта намалява триенето.", "Люспите пазят тялото."],
        "Рибите са покрити с люспи и слуз."),
      C("Коя перка тласка тялото на рибата напред?", ["гръдната", "гръбната", "опашната", "коремната"], 2,
        ["Тя е най-отзад.", "Движи се наляво-надясно."],
        "Опашната перка тласка рибата напред."),
      C("Каква е телесната температура на рибите?", ["постоянна", "винаги 37 °C", "винаги 0 °C", "променлива"], 3,
        ["Тя зависи от водата.", "Сърцето им е двукамерно."],
        "Рибите имат променлива телесна температура."),
      M("Кои риби са костни? Избери всички.", ["шаран", "пъстърва", "скумрия", "акула", "скат"], [0, 1, 2],
        ["Акулата и скатът имат скелет от хрущял.", "Останалите имат кости."],
        "Шаранът, пъстървата и скумрията са костни риби.")
    ]
  });

  add({
    id: "biology.g7.amphibians",
    lesson: [
      { type: "text", html: "<p><b>Земноводните</b> живеят и във водата, и на сушата. Кожата им е гола и влажна, с много жлези. Възрастните дишат с <b>бели дробове и през кожата</b>.</p>" },
      { type: "text", html: "<p>Яйцата им нямат черупка и се развиват <b>във водата</b>. От тях излиза ларва — <b>попова лъжичка</b>. Тя има опашка и диша с <b>хриле</b> като риба. Постепенно ѝ растат крака, опашката изчезва и тя става жаба. Това е превръщане.</p>" },
      { type: "example", html: "<p>Сърцето е <b>трикамерно</b>, телесната температура — променлива. Безопашати: зелена жаба, крастава жаба. Опашати: дъждовник, тритон.</p>" }
    ],
    exercises: [
      C("Как се нарича ларвата на жабата?", ["гъсеница", "попова лъжичка", "какавида", "хайвер"], 1,
        ["Тя прилича на малка рибка с голяма глава.", "Името ѝ я сравнява с прибор за хранене."],
        "Ларвата на жабата е поповата лъжичка."),
      C("С какво диша поповата лъжичка?", ["с бели дробове", "с хриле", "с трахеи", "не диша"], 1,
        ["Тя живее само във водата.", "Като рибите."],
        "Поповата лъжичка диша с хриле."),
      M("С какво дишат възрастните жаби?", ["с бели дробове", "с хриле", "през кожата", "с трахеи"], [0, 2],
        ["Хрилете изчезват при превръщането.", "Кожата им е влажна и тънка."],
        "Възрастните жаби дишат с бели дробове и през кожата."),
      N("Колко камери има сърцето на земноводните?", 3,
        ["То има две предсърдия.", "2 предсърдия + 1 камера."],
        "Сърцето на земноводните е трикамерно.", "камери"),
      C("Защо земноводните снасят яйцата си във водата?", ["защото яйцата нямат черупка и на сушата изсъхват", "защото там е по-топло", "защото на сушата няма храна", "защото ларвите летят"], 0,
        ["Сравни с яйцата на кокошката.", "Яйцата на жабите са желирани, без твърда обвивка."],
        "Яйцата нямат черупка — на сушата биха изсъхнали."),
      M("Кои животни са земноводни?", ["зелена жаба", "зелен гущер", "дъждовник", "тритон", "смок"], [0, 2, 3],
        ["Гущерът и смокът имат суха кожа с люспи.", "Земноводните имат гола влажна кожа."],
        "Зелената жаба, дъждовникът и тритонът са земноводни."),
      C("Каква е кожата на земноводните?", ["гола и влажна, с много жлези", "суха с люспи", "покрита с пера", "покрита с козина"], 0,
        ["Те дишат и през кожата.", "За това тя трябва да е влажна."],
        "Кожата на земноводните е гола и влажна."),
      M("Кои земноводни са опашати? Избери всички.", ["дъждовник", "тритон", "зелена жаба", "крастава жаба"], [0, 1],
        ["Жабите са безопашати.", "Опашатите приличат на гущери."],
        "Дъждовникът и тритонът са опашати земноводни."),
      C("Какво става с опашката на поповата лъжичка, докато тя става жаба?", ["расте още", "изчезва", "става крак", "става хриле"], 1,
        ["Възрастната жаба няма опашка.", "Растат ѝ крака, а опашката…"],
        "Опашката постепенно изчезва."),
      C("Защо земноводните не могат да живеят далеч от вода?", ["не могат да ходят", "ядат само риба", "кожата им трябва да е влажна, а яйцата се развиват във вода", "нямат бели дробове"], 2,
        ["Помисли за кожата им.", "Помисли и за яйцата без черупка."],
        "Влажната кожа изсъхва, а яйцата се развиват само във вода.")
    ]
  });

  add({
    id: "biology.g7.reptiles",
    lesson: [
      { type: "text", html: "<p><b>Влечугите</b> са първите гръбначни, които живеят изцяло на сушата:</p><ul><li>кожата им е <b>суха</b>, с <b>рогови люспи</b> или щитчета — не губи вода;</li><li>дишат <b>само с бели дробове</b>;</li><li>оплождането е вътрешно, а яйцата имат <b>черупка</b> и се развиват на сушата.</li></ul>" },
      { type: "text", html: "<p>Телесната им температура е променлива — затова се пекат на слънце и зимуват в <b>зимен сън</b>. Групи: гущери, змии, костенурки, крокодили.</p>" },
      { type: "tip", html: "<p>В България отровни змии са <b>пепелянката</b> и <b>усойницата</b>. При ухапване: спокойствие, неподвижност и веднага към лекар. Смокът не е отровен.</p>" }
    ],
    exercises: [
      C("Защо влечугите могат да живеят изцяло на сушата?", ["яйцата им имат черупка, а кожата е суха с люспи", "дишат с хриле", "имат пера", "раждат малки във водата"], 0,
        ["Помисли какво пази яйцата и тялото от изсъхване.", "Земноводните не могат — техните яйца изсъхват."],
        "Яйцата с черупка и сухата кожа с рогови люспи пазят от изсъхване."),
      C("Коя от тези змии в България е отровна?", ["смок мишкар", "пепелянка", "медянка", "водна змия"], 1,
        ["Тя има „рогче“ на муцуната.", "Името ѝ звучи като „пепел“."],
        "Пепелянката е отровна змия."),
      M("Кои животни са влечуги?", ["гущер", "костенурка", "дъждовник", "смок", "крокодил", "жаба"], [0, 1, 3, 4],
        ["Дъждовникът и жабата са земноводни.", "Влечугите имат рогови люспи."],
        "Гущерът, костенурката, смокът и крокодилът са влечуги."),
      C("Защо влечугите изпадат в зимен сън?", ["защото телесната им температура зависи от средата", "защото нямат храна лятото", "защото се страхуват от сняг", "защото линеят"], 0,
        ["Те нямат постоянна телесна температура.", "На студено стават бавни и не могат да ловят храна."],
        "Температурата им зависи от средата — зиме изстиват и изпадат в зимен сън."),
      T("С какво е покрита кожата на влечугите?", ["люспи", "рогови люспи", "люспи и щитчета", "щитчета"],
        ["Покритието е сухо и твърдо.", "Рогови …"],
        "Кожата на влечугите е покрита с рогови люспи."),
      C("С какво дишат влечугите?", ["само с бели дробове", "с хриле и кожа", "само през кожата", "с трахеи"], 0,
        ["Кожата им е суха и не пропуска газове.", "Хриле нямат."],
        "Влечугите дишат само с бели дробове."),
      C("Коя змия в България НЕ е отровна?", ["пепелянка", "усойница", "всички са отровни", "смок"], 3,
        ["Отровните у нас са две.", "Името на неотровната е кратко."],
        "Смокът не е отровен. Пепелянката и усойницата са отровни."),
      C("Какво е оплождането при влечугите?", ["вътрешно", "външно, във водата", "няма оплождане", "с прашец"], 0,
        ["Яйцата им имат черупка.", "Оплождането става преди черупката да се образува."],
        "Оплождането при влечугите е вътрешно."),
      C("Какво правиш, ако те ухапе пепелянка?", ["тичаш бързо до вкъщи", "стоиш спокойно и неподвижно и веднага търсиш лекар", "режеш раната", "не правиш нищо"], 1,
        ["Движението разнася отровата по-бързо.", "Нужна е медицинска помощ."],
        "Спокойствие, неподвижност и веднага към лекар."),
      C("Защо гущерите се пекат на слънце?", ["за да почернеят", "за да изсъхнат", "за да се затоплят, защото температурата им зависи от средата", "за да спят"], 2,
        ["Телесната им температура е променлива.", "Студеният гущер е бавен."],
        "Гущерите се затоплят на слънце, защото нямат постоянна температура.")
    ]
  });

  add({
    id: "biology.g7.birds",
    lesson: [
      { type: "text", html: "<p><b>Птиците</b> са пригодени за летене:</p><ul><li>тялото е покрито с <b>пера</b>, предните крайници са <b>крила</b>;</li><li>костите са <b>кухи</b> и леки, а клюнът е без зъби;</li><li>силните летателни мускули са прикрепени за <b>гръдния кил</b>;</li><li>имат <b>въздушни торби</b>, които помагат при дишането.</li></ul>" },
      { type: "text", html: "<p>Сърцето е <b>четирикамерно</b>, телесната температура е <b>постоянна</b>. Снасят яйца с варовита черупка, мътят ги и се грижат за малките.</p>" },
      { type: "example", html: "<p>Прелетни птици (отлитат на юг за зимата): бял щъркел, селска лястовица. Постоянно живеят у нас: врабче, сврака, синигер.</p>" }
    ],
    exercises: [
      M("Какво прави тялото на птицата по-леко?", ["кухите кости", "въздушните торби", "клюнът без зъби", "дебелата козина"], [0, 1, 2],
        ["Птиците нямат козина.", "Три от отговорите са верни."],
        "Кухите кости, въздушните торби и клюнът без зъби олекотяват тялото."),
      N("Колко камери има сърцето на птиците?", 4,
        ["Като при бозайниците.", "2 предсърдия + 2 камери."],
        "Сърцето на птиците е четирикамерно.", "камери"),
      C("За коя кост са прикрепени летателните мускули?", ["за черепа", "за гръдния кил", "за опашката", "за краката"], 1,
        ["Тя е на гърдите и прилича на кил на лодка.", "Гръден …"],
        "Летателните мускули са прикрепени за гръдния кил."),
      M("Кои птици са прелетни?", ["бял щъркел", "врабче", "селска лястовица", "сврака"], [0, 2],
        ["Врабчетата и свраките виждаме и зиме.", "Двете птици, които се връщат през пролетта."],
        "Белият щъркел и селската лястовица са прелетни."),
      T("Как се наричат предните крайници на птиците?", ["крила", "крило", "крилата"],
        ["С тях летят.", "Покрити са с големи пера."],
        "Предните крайници на птиците са крила."),
      C("Какво помага на птиците да пазят постоянна телесна температура?", ["перата и четирикамерното сърце", "люспите и хрилете", "голата кожа", "плавателният мехур"], 0,
        ["Пухът е като топло яке.", "Добре снабдената с кислород кръв дава много енергия."],
        "Перата пазят топлината, а четирикамерното сърце осигурява много кислород."),
      C("Каква черупка имат яйцата на птиците?", ["кожеста", "нямат черупка", "от хитин", "варовита"], 3,
        ["Тя е твърда и се троши.", "Съдържа калций."],
        "Яйцата на птиците имат варовита черупка."),
      M("Кои птици живеят у нас през цялата година? Избери всички.", ["врабче", "сврака", "синигер", "бял щъркел", "селска лястовица"], [0, 1, 2],
        ["Прелетните отлитат на юг за зимата.", "Щъркелът и лястовицата са прелетни."],
        "Врабчето, свраката и синигерът живеят у нас постоянно."),
      C("Какво правят птиците с яйцата си?", ["мътят ги и се грижат за малките", "оставят ги във водата", "заравят ги и ги забравят", "носят ги в торба"], 0,
        ["Яйцата трябва да са топли.", "Родителите седят върху тях."],
        "Птиците мътят яйцата и се грижат за малките."),
      C("Какво помага на птиците при дишането освен белите дробове?", ["хрилете", "въздушните торби", "кожата", "трахеите"], 1,
        ["Те правят тялото и по-леко.", "Пълни са с въздух."],
        "Въздушните торби помагат при дишането.")
    ]
  });

  add({
    id: "biology.g7.mammals",
    lesson: [
      { type: "text", html: "<p><b>Бозайниците</b> имат <b>козина</b> и хранят малките си с <b>мляко</b> от млечните жлези. Повечето раждат живи малки. Имат четирикамерно сърце, постоянна телесна температура, <b>диафрагма</b> и добре развит главен мозък. Зъбите им са три вида: резци, кучешки и кътници.</p>" },
      { type: "text", html: "<p>Разреди и примери:</p><ul><li>яйценосни — птицечовка (снася яйца);</li><li>торбести — кенгуру;</li><li>насекомоядни — таралеж, къртица;</li><li>прилепи — летят с крила от кожа;</li><li>гризачи — катерица, мишка (резците им растат цял живот);</li><li>хищници — вълк, мечка, лисица;</li><li>чифтокопитни — елен, глиган; нечифтокопитни — кон;</li><li>китоподобни — делфин, кит;</li><li>примати — маймуни, човек.</li></ul>" }
    ],
    exercises: [
      M("Кои белези имат само бозайниците?", ["козина", "млечни жлези", "пера", "яйца с варовита черупка", "люспи"], [0, 1],
        ["Перата и варовитите яйца са на птиците.", "Името „бозайници“ идва от „бозая“ — суча мляко."],
        "Само бозайниците имат козина и млечни жлези."),
      C("Кой бозайник снася яйца?", ["птицечовка", "кенгуру", "делфин", "прилеп"], 0,
        ["Той живее в Австралия и има клюн като на патица.", "Името му съдържа „птица“."],
        "Птицечовката е яйценосен бозайник."),
      C("Делфинът е:", ["риба", "влечуго", "бозайник", "земноводно"], 2,
        ["Делфинът диша въздух с бели дробове.", "Той храни малките си с мляко."],
        "Делфинът е бозайник."),
      C("Към кой разред е катерицата?", ["хищници", "гризачи", "насекомоядни", "примати"], 1,
        ["Тя гризе ядки.", "Резците ѝ растат цял живот."],
        "Катерицата е гризач."),
      T("Как се нарича мускулът, който отделя гръдната от коремната кухина при бозайниците?", ["диафрагма", "диафрагмата"],
        ["Той помага при дишането.", "Думата започва с „диа…“."],
        "Това е диафрагмата."),
      N("Колко камери има сърцето на бозайниците?", 4,
        ["Като при птиците.", "2 предсърдия + 2 камери."],
        "Сърцето е четирикамерно.", "камери"),
      C("С какво лети прилепът?", ["с крила от пера", "с кожна ципа между пръстите на предните крайници", "с плавници", "не лети"], 1,
        ["Прилепът е бозайник — няма пера.", "Крилото му е от кожа."],
        "Крилото на прилепа е кожна ципа между удължените пръсти.")
    ]
  });

  add({
    id: "biology.g7.vertebrates",
    lesson: [
      { type: "text", html: "<table><tr><th>Клас</th><th>Покривка</th><th>Дишане</th><th>Сърце</th><th>Температура</th></tr><tr><td>Риби</td><td>люспи</td><td>хриле</td><td>2 камери</td><td>променлива</td></tr><tr><td>Земноводни</td><td>гола влажна кожа</td><td>бели дробове и кожа</td><td>3 камери</td><td>променлива</td></tr><tr><td>Влечуги</td><td>рогови люспи</td><td>бели дробове</td><td>3 камери*</td><td>променлива</td></tr><tr><td>Птици</td><td>пера</td><td>бели дробове</td><td>4 камери</td><td>постоянна</td></tr><tr><td>Бозайници</td><td>козина</td><td>бели дробове</td><td>4 камери</td><td>постоянна</td></tr></table><p>* При крокодилите е четирикамерно.</p>" },
      { type: "tip", html: "<p>За да определиш класа, гледай най-напред <b>покривката на тялото</b> и <b>как се хранят малките</b>: пера — птица; козина и мляко — бозайник.</p>" }
    ],
    exercises: [
      C("Животно има пера и снася яйца. Към кой клас е?", ["влечуги", "птици", "бозайници", "земноводни"], 1,
        ["Пера имат само едни животни.", "Те и летят — повечето."],
        "Перата са белег на птиците."),
      C("Животно има гола влажна кожа, а ларвата му диша с хриле. Към кой клас е?", ["риби", "земноводни", "влечуги", "бозайници"], 1,
        ["Ларвата е като поповата лъжичка.", "Живее и във водата, и на сушата."],
        "Това е земноводно."),
      M("Кои класове имат четирикамерно сърце?", ["риби", "земноводни", "птици", "бозайници"], [2, 3],
        ["Това са класовете с постоянна температура.", "Рибите имат 2, земноводните — 3 камери."],
        "Птиците и бозайниците имат четирикамерно сърце."),
      C("Китът е:", ["риба", "бозайник", "влечуго", "земноводно"], 1,
        ["Китът диша въздух и изплува, за да вдиша.", "Малките му сучат мляко."],
        "Китът е бозайник."),
      C("Кой клас е с променлива температура и диша само с бели дробове?", ["риби", "земноводни", "влечуги", "птици"], 2,
        ["Рибите дишат с хриле, а земноводните — и с кожа.", "Птиците имат постоянна температура."],
        "Това са влечугите."),
      N("Колко камери има сърцето на земноводните?", 3,
        ["Между рибите (2) и птиците (4).", "Две предсърдия и една камера."],
        "Земноводните имат трикамерно сърце.", "камери")
    ],
    generator: "bioVertebrate"
  });

  var VERT = {
    "риби": { list: ["шаран", "пъстърва", "акула", "скумрия"], trait: "диша с хриле и тялото му е покрито с люспи" },
    "земноводни": { list: ["зелена жаба", "дъждовник", "тритон", "крастава жаба"], trait: "има гола влажна кожа, а ларвата му диша с хриле" },
    "влечуги": { list: ["зелен гущер", "пепелянка", "шипоопашата костенурка", "крокодил"], trait: "има суха кожа с рогови люспи и снася яйца с черупка на сушата" },
    "птици": { list: ["бял щъркел", "врабче", "пингвин", "щраус", "скален орел"], trait: "тялото му е покрито с пера" },
    "бозайници": { list: ["делфин", "прилеп", "таралеж", "кафява мечка", "кит"], trait: "храни малките си с мляко и има козина" }
  };
  G("bioVertebrate", function (rng) {
    var cls = Object.keys(VERT), c = pick(rng, cls), opts = shuffle(rng, cls), k = ri(rng, 0, 1);
    if (k === 0) {
      var a = pick(rng, VERT[c].list);
      return { type: "choice", prompt: "Към кой клас гръбначни е <b>" + a + "</b>?", choices: opts, answer: opts.indexOf(c),
        hints: ["Помисли с какво е покрито тялото и как диша.", "Белег на класа: " + VERT[c].trait + "."],
        explanation: "„" + a + "“ е от клас " + c + ": " + VERT[c].trait + "." };
    }
    return { type: "choice", prompt: "Гръбначно животно " + VERT[c].trait + ". Към кой клас е?", choices: opts, answer: opts.indexOf(c),
      hints: ["Сравни с таблицата в урока: покривка, дишане, хранене на малките.", "Пример за такова животно: " + VERT[c].list[0] + "."],
      explanation: "Това е белег на клас " + c + "." };
  });

  /* =================== 7. КЛАС: ОРГАНИЗЪМ И СРЕДА, ЗДРАВЕ =================== */

  add({
    id: "biology.g7.organisms-and-people",
    lesson: [
      { type: "text", html: "<p>Хората използват организми от всички царства:</p><ul><li><b>Бактерии</b> — кисело мляко и сирене; компост; грудковите бактерии торят почвата с азот.</li><li><b>Гъби</b> — дрождите за хляб; плесени за антибиотици и някои сирена; ядливи гъби.</li><li><b>Растения</b> — храна, дървесина, лекарства (лайка, мента), кислород.</li><li><b>Животни</b> — месо, мляко, яйца, вълна, мед; пчелите опрашват посевите.</li></ul>" },
      { type: "text", html: "<p>Някои организми вредят: бактерии и вируси причиняват болести, плесените развалят храната, вредители унищожават реколтата (колорадски бръмбар, листни въшки).</p>" },
      { type: "tip", html: "<p>Храната се пази в хладилник, защото на студено бактериите и плесените се развиват бавно.</p>" }
    ],
    exercises: [
      C("Кой организъм се използва, за да втаса тестото за хляб?", ["млечнокисели бактерии", "хлебни дрожди", "зелена плесен", "амеба"], 1,
        ["Той е едноклетъчна гъба.", "Отделя въглероден диоксид и тестото бухва."],
        "Хлебните дрожди карат тестото да втаса."),
      C("Кои организми превръщат млякото в кисело мляко?", ["дрожди", "млечнокисели бактерии", "плесени", "вируси"], 1,
        ["Името им го подсказва: „млечно-кисели“.", "Те са бактерии."],
        "Млечнокиселите бактерии правят киселото мляко."),
      M("Кои са ползи от животните за човека?", ["вълна", "мед", "опрашване на посевите", "антибиотици от плесен"], [0, 1, 2],
        ["Антибиотиците са от гъби.", "Пчелите дават мед и опрашват."],
        "Вълната, медът и опрашването идват от животни. Антибиотиците — от гъби."),
      C("Защо храната се пази дълго в хладилник?", ["на студено бактериите и плесените се развиват бавно", "студът убива всички бактерии", "в хладилника няма въздух", "храната става по-полезна"], 0,
        ["Студът не ги убива, а ги забавя.", "След като извадиш храната, тя пак може да се развали."],
        "На студено бактериите и плесените растат бавно."),
      M("Кои организми се използват като лекарство или за лекарства?", ["лайка", "мента", "зелена плесен (пеницилиум)", "колорадски бръмбар"], [0, 1, 2],
        ["Колорадският бръмбар е вредител.", "От пеницилиума се получава пеницилин."],
        "Лайката, ментата и пеницилиумът се ползват за лечение."),
      T("Кое насекомо дава мед?", ["пчела", "пчелата", "медоносна пчела", "медоносната пчела"],
        ["Живее в кошер.", "Медоносна …"],
        "Медът е от медоносната пчела."),
      C("Какво правят грудковите бактерии по корените на бобовите растения?", ["развалят корените", "правят кисело мляко", "обогатяват почвата с азот", "причиняват болести"], 2,
        ["Те свързват азот от въздуха.", "Азотът е нужен на растенията."],
        "Грудковите бактерии обогатяват почвата с азот."),
      C("От коя гъба се получават антибиотици?", ["от печурка", "от мухоморка", "от хлебни дрожди", "от плесен (пеницилиум)"], 3,
        ["Тя е зелена и расте по стар хляб.", "Първият антибиотик се нарича пеницилин."],
        "Антибиотици се получават от плесента пеницилиум."),
      M("Кои организми вредят на реколтата? Избери всички.", ["колорадски бръмбар", "листни въшки", "медоносна пчела", "калинка"], [0, 1],
        ["Пчелата опрашва, калинката яде въшки.", "Вредителите ядат растенията."],
        "Колорадският бръмбар и листните въшки са вредители. Пчелата и калинката са полезни."),
      C("Какво става с хляб, оставен дълго на топло и влажно?", ["мухлясва — по него расте плесен", "става по-пресен", "превръща се в кисело мляко", "нищо"], 0,
        ["Плесента обича топлина и влага.", "Появяват се зелени или черни петна."],
        "Хлябът мухлясва — плесента го разваля.")
    ]
  });

  add({
    id: "biology.g7.biodiversity",
    lesson: [
      { type: "text", html: "<p><b>Биоразнообразие</b> е многообразието на живота: видовете, техните гени и екосистемите. България е малка, но с голямо биоразнообразие заради разнообразния релеф и климат.</p>" },
      { type: "text", html: "<p>Защитени територии:</p><ul><li><b>3 национални парка</b>: Рила, Пирин и Централен Балкан. Пирин е в списъка на ЮНЕСКО.</li><li>Природни паркове, например <b>Витоша</b> — първият природен парк на Балканите (1934 г.), Странджа, Русенски Лом.</li><li>Резервати, например <b>Сребърна</b> — езеро с колония на <b>къдроглавия пеликан</b>, също в списъка на ЮНЕСКО.</li></ul>" },
      { type: "example", html: "<p><b>Ендемит</b> е вид, който живее само на едно място на Земята. Пример: рилската иглика — само в Рила. Застрашените видове са записани в <b>Червената книга</b>.</p>" }
    ],
    exercises: [
      N("Колко национални парка има в България?", 3,
        ["Те са в три планини.", "Рила, Пирин и …"],
        "Националните паркове са 3: Рила, Пирин и Централен Балкан.", "парка"),
      C("С коя птица е известен резерватът „Сребърна“?", ["белия щъркел", "къдроглавия пеликан", "скалния орел", "розовото фламинго"], 1,
        ["Тя има голяма торба под клюна.", "Перата на главата ѝ са къдрави."],
        "В Сребърна гнезди къдроглавият пеликан."),
      C("Какво е ендемит?", ["вид, който живее само на едно място на Земята", "вид, донесен от друг континент", "изчезнал вид", "вид, който живее навсякъде"], 0,
        ["Рилската иглика е пример.", "Тя расте само в Рила."],
        "Ендемит е вид, който живее само на едно определено място."),
      T("Как се нарича книгата, в която са записани застрашените видове?", ["Червена книга", "Червената книга"],
        ["Цветът ѝ е като сигнал за опасност.", "… книга."],
        "Това е Червената книга."),
      M("Кои са национални паркове в България?", ["Рила", "Витоша", "Пирин", "Централен Балкан", "Странджа"], [0, 2, 3],
        ["Витоша и Странджа са природни паркове.", "Националните паркове са три."],
        "Националните паркове са Рила, Пирин и Централен Балкан."),
      C("Кой е първият природен парк на Балканите?", ["Странджа", "Витоша", "Русенски Лом", "Сините камъни"], 1,
        ["Той е обявен през 1934 г.", "Намира се до София."],
        "Витоша е първият природен парк на Балканите."),
      C("Какво е биоразнообразие?", ["броят на хората в една страна", "многообразието от видове, гени и екосистеми", "количеството гори", "само броят на животните"], 1,
        ["„Био“ значи живот.", "Включва растения, животни, гъби, микроорганизми и техните среди."],
        "Биоразнообразието е многообразието на живота: видове, гени и екосистеми.")
    ]
  });

  add({
    id: "biology.g7.human-impact",
    lesson: [
      { type: "text", html: "<p>Действията на човека променят природата. Когато се изсичат горите по склоновете, дъждът отнася почвата — това е <b>ерозия</b>, и стават наводнения. Пресушаването на блата унищожава домовете на много видове. Прекомерният лов и риболов намаляват видовете.</p>" },
      { type: "text", html: "<p>Изгарянето на въглища, нефт и газ увеличава <b>въглеродния диоксид</b> във въздуха. Той засилва <b>парниковия ефект</b> и климатът се затопля. <b>Инвазивни видове</b> са чужди видове, които се разпространяват бързо и изтласкват местните.</p>" },
      { type: "tip", html: "<p><b>Устойчиво развитие</b> значи да задоволяваме нуждите си днес, без да лишаваме бъдещите поколения от същото. Всеки може да помогне: разделно събиране, пестене на вода и ток, засаждане на дървета, ходене пеша или с велосипед.</p>" }
    ],
    exercises: [
      C("Какво е устойчиво развитие?", ["да използваме веднага всичко, което природата дава, без да мислим за утре", "да задоволяваме нуждите си, без да лишаваме бъдещите поколения", "да спрем всяко производство", "да строим само в градовете"], 1,
        ["Мисли за децата, които ще живеят след 100 години.", "Думата „устойчиво“ значи „може да продължи дълго“."],
        "Устойчивото развитие задоволява нуждите днес, без да лишава бъдещите поколения."),
      C("Какво се случва, когато се изсече гората по стръмен склон?", ["почвата става по-плодородна и задържа повече вода", "дъждът отнася почвата и стават наводнения", "въздухът става по-чист", "нищо не се променя"], 1,
        ["Корените на дърветата задържат почвата.", "Без тях водата тече бързо надолу."],
        "Без гората почвата се отнася (ерозия) и стават наводнения."),
      M("Кои действия помагат за устойчиво развитие?", ["разделно събиране на отпадъците", "засаждане на дървета", "палене на отпадъци в двора", "пестене на вода", "оставяне на лампите светнати"], [0, 1, 3],
        ["Паленето замърсява въздуха.", "Светнатите лампи хабят ток."],
        "Разделното събиране, засаждането на дървета и пестенето на вода помагат."),
      C("Кой газ най-много засилва парниковия ефект при изгаряне на горива?", ["кислородът", "азотът", "въглеродният диоксид", "водородът"], 2,
        ["Той се отделя при горене и при дишане.", "Растенията го поемат при фотосинтеза."],
        "Въглеродният диоксид засилва парниковия ефект."),
      T("Как се нарича отнасянето на почвата от вода и вятър?", ["ерозия", "ерозията"],
        ["Това става по голи склонове.", "Думата започва с „еро…“."],
        "Това е ерозия."),
      C("Какво е инвазивен вид?", ["чужд вид, който се разпространява бързо и изтласква местните", "застрашен местен вид", "вид, който е изчезнал от природата и живее само в зоологическа градина", "изчезнал вид"], 0,
        ["Той е донесен от друго място.", "Тук няма естествени врагове и се размножава много."],
        "Инвазивният вид е чужд вид, който бързо се разпространява и изтласква местните видове."),
      C("Какво става при пресушаване на блата?", ["появяват се много нови видове риби и жаби", "изчезват домовете на много видове", "почвата става солена", "нищо"], 1,
        ["В блатото живеят много птици, жаби и растения.", "Без вода те нямат дом."],
        "При пресушаване изчезва средата на много видове."),
      C("Какво намалява броя на рибите и дивеча?", ["засаждането на дървета", "разделното събиране", "прекомерният лов и риболов", "ходенето пеша"], 2,
        ["Ако се хващат повече, отколкото се раждат…", "Видът намалява."],
        "Прекомерният лов и риболов намаляват видовете."),
      M("Кои дейности засилват парниковия ефект? Избери всички.", ["изгаряне на въглища", "изгаряне на нефт и газ", "засаждане на гори", "каране на велосипед"], [0, 1],
        ["При горене се отделя CO<sub>2</sub>.", "Дърветата поемат CO<sub>2</sub>."],
        "Изгарянето на въглища, нефт и газ отделя CO<sub>2</sub> и засилва парниковия ефект."),
      C("Защо дърветата по склоновете пазят от наводнения?", ["привличат дъжд", "изпаряват реките", "нямат връзка", "корените им задържат почвата и водата"], 3,
        ["Помисли какво става без тях.", "Дъждът отнася почвата."],
        "Корените задържат почвата и водата и пазят от ерозия и наводнения.")
    ]
  });

  add({
    id: "biology.g7.environment-health",
    lesson: [
      { type: "text", html: "<p>Здравето ни зависи от околната среда:</p><ul><li><b>Замърсен въздух</b> (прах, дим, изгорели газове) — болести на дихателната система, астма.</li><li><b>Замърсена вода</b> — чревни зарази.</li><li><b>Силен шум</b> — уврежда слуха, пречи на съня.</li><li><b>Силно слънце</b> (ултравиолетови лъчи) — изгаряния и болести на кожата.</li></ul>" },
      { type: "tip", html: "<p>Пий само чиста вода, мий плодовете, проветрявай стаята, избягвай силния шум и пази кожата си от обедното слънце с шапка и слънцезащитен крем.</p>" }
    ],
    exercises: [
      C("Коя система на тялото страда най-много от замърсения въздух?", ["храносмилателната", "дихателната", "опорно-двигателната", "отделителната"], 1,
        ["Въздухът влиза в носа и белите дробове.", "Астмата е болест на тази система."],
        "Замърсеният въздух вреди най-вече на дихателната система."),
      C("Какво може да причини пиенето на замърсена вода?", ["чревна зараза", "счупване на кост", "късогледство", "алергия към полени"], 0,
        ["Във водата може да има бактерии и паразити.", "Те влизат с водата в храносмилателната система."],
        "Замърсената вода може да причини чревни зарази."),
      M("Кои навици пазят здравето от вредите на средата?", ["миене на плодовете", "проветряване на стаята", "слънчеви бани по обед без защита", "слушане на много силна музика със слушалки"], [0, 1],
        ["Обедното слънце изгаря кожата.", "Силният звук уврежда слуха."],
        "Миенето на плодовете и проветряването пазят здравето."),
      C("Как да се пазиш от силното слънце?", ["с шапка, сянка и слънцезащитен крем", "като пиеш студена вода", "като стоиш на слънце по обед", "с тъмни дрехи без шапка"], 0,
        ["Най-силно е слънцето около обед.", "Кожата и главата трябва да са покрити."],
        "Шапка, сянка и слънцезащитен крем пазят от слънцето."),
      T("Какво уврежда силният шум?", ["слуха", "слух", "ушите", "ухото"],
        ["Мисли за органа, с който чуваме.", "Думата започва със „с…“."],
        "Силният шум уврежда слуха."),
      C("Защо е добре да проветряваме стаята?", ["за да влезе чист въздух с кислород", "за да изстине храната", "за да влязат насекоми", "за да изсъхнат цветята"], 0,
        ["В затворена стая се трупат въглероден диоксид и прах.", "Свежият въздух носи кислород."],
        "Проветряването сменя застоялия въздух с чист."),
      C("Кои лъчи на слънцето изгарят кожата?", ["ултравиолетовите", "видимите", "радиовълните", "звуковите"], 0,
        ["Срещу тях е слънцезащитният крем.", "Озоновият слой ги поглъща."],
        "Ултравиолетовите лъчи изгарят кожата."),
      C("Защо плодовете се мият преди ядене?", ["за да станат по-сладки", "за да махнем мръсотията, микробите и препаратите", "за да станат по-големи", "не е нужно"], 1,
        ["По кората има неща, които не се виждат.", "Някои причиняват чревни зарази."],
        "Миенето маха мръсотията, микробите и остатъците от препарати."),
      M("Кое замърсява въздуха в града? Избери всички.", ["прахът", "димът", "изгорелите газове", "дърветата в парка"], [0, 1, 2],
        ["Дърветата чистят въздуха.", "Помисли за колите и комините."],
        "Прахът, димът и изгорелите газове замърсяват въздуха. Дърветата го чистят."),
      C("Каква вода е безопасна за пиене?", ["вода от локва", "вода от река до завод", "чиста вода от проверен източник", "морска вода"], 2,
        ["Замърсената вода носи чревни зарази.", "Водата трябва да е проверена."],
        "Пий само чиста вода от проверен източник.")
    ]
  });

  add({
    id: "biology.g7.first-aid",
    lesson: [
      { type: "text", html: "<p>При инцидент: 1) провери дали <b>за теб</b> е безопасно; 2) повикай помощ — телефон <b>112</b>; 3) помогни, ако знаеш как. Обади се на възрастен.</p>" },
      { type: "text", html: "<ul><li><b>Рана с кървене</b> — притисни с чиста кърпа или превръзка; ако е на крак или ръка, повдигни я.</li><li><b>Кръв от носа</b> — седни, наведи главата <b>напред</b> и притисни меката част на носа за около 10 минути.</li><li><b>Изгаряне</b> — охлади мястото с хладка течаща вода 10–20 минути. Без масло, без лед, не пукай мехурите.</li><li><b>Кърлеж</b> — махни го с пинсета близо до кожата и дезинфекцирай. Ако мястото се зачерви, иди на лекар.</li><li>Човек в <b>безсъзнание, който диша</b> — сложи го в странично стабилно положение и звънни на 112.</li></ul>" },
      { type: "tip", html: "<p>Здравословен живот: движение всеки ден, разнообразна храна, вода вместо газирани напитки, сън 8–10 часа, хигиена.</p>" }
    ],
    exercises: [
      N("На кой телефонен номер се обаждаме при спешен случай?", 112,
        ["Номерът е един за цяла Европа.", "Три цифри: 1, 1, 2."],
        "Единният номер за спешни случаи е 112."),
      C("Какво правиш при кръв от носа?", ["навеждам главата назад и запушвам носа с памук за един час", "навеждам главата напред и притискам меката част на носа", "лягам по гръб", "пия гореща вода"], 1,
        ["Ако главата е назад, кръвта се стича в гърлото.", "Притискането спира кървенето."],
        "Главата — напред, и притискане на меката част на носа около 10 минути."),
      C("Как се помага първо при леко изгаряне?", ["с масло", "с лед", "с хладка течаща вода 10–20 минути", "с пукане на мехура и мазане с масло"], 2,
        ["Целта е да се охлади кожата, без да се нарани още.", "Ледът също уврежда кожата."],
        "Изгарянето се охлажда с хладка течаща вода 10–20 минути."),
      C("Коя е първата стъпка при инцидент?", ["да снимаш", "да провериш дали е безопасно за теб", "да преместиш пострадалия веднага на друго място", "да си тръгнеш"], 1,
        ["Ако и ти пострадаш, никой няма да помогне.", "Например: има ли ток, движат ли се коли?"],
        "Първо проверяваш дали мястото е безопасно за теб."),
      M("Какво НЕ трябва да се прави при изгаряне?", ["да се маже с масло", "да се слага лед", "да се пукат мехурите", "да се охлажда с хладка вода"], [0, 1, 2],
        ["Само едно от тези е правилно.", "Правилното е охлаждането с вода."],
        "Не се ползват масло и лед и не се пукат мехурите. Охлаждането с хладка вода е правилно."),
      C("Човек е в безсъзнание, но диша. Как го поставяме, докато чакаме помощ?", ["по гръб с възглавница", "в странично стабилно положение", "седнал", "по корем с ръце назад"], 1,
        ["Така дихателните пътища остават свободни.", "Ако повърне, няма да се задави."],
        "Странично стабилно положение пази дихателните пътища свободни."),
      C("Как се маха кърлеж?", ["с пинсета, хванат близо до кожата", "с горяща клечка", "с масло отгоре", "с пръсти, като се смачка"], 0,
        ["Кърлежът трябва да излезе цял.", "Маслото и огънят го карат да изпусне повече слюнка в раната."],
        "Кърлежът се хваща с пинсета близо до кожата и се изтегля, после мястото се дезинфекцира.")
    ]
  });

  add({
    id: "biology.g7.lichens",
    lesson: [
      { type: "text", html: "<p><b>Лишеят</b> е съжителство на <b>гъба</b> и <b>водорасло</b> (или цианобактерия). Гъбата дава вода и минерални соли и пази от изсъхване. Водораслото прави органични вещества чрез фотосинтеза. И двата организма имат полза — това е <b>симбиоза</b>.</p>" },
      { type: "text", html: "<p>Лишеите растат по скали, кори на дървета и голи почви. Те са <b>първите заселници</b> на голите скали — бавно ги разрушават и започва да се образува почва.</p>" },
      { type: "tip", html: "<p>Лишеите не понасят замърсен въздух. Ако по дърветата има много лишеи, въздухът е чист — те са <b>показатели (индикатори)</b> за чистота на въздуха.</p>" }
    ],
    exercises: [
      M("От кои организми е съставен лишеят?", ["гъба", "водорасло", "мъх", "бактерия на тетануса"], [0, 1],
        ["Единият организъм фотосинтезира, другият — не.", "Мъхът е отделно растение."],
        "Лишеят е съжителство на гъба и водорасло."),
      C("Как се нарича съжителството, при което и двата организма имат полза?", ["паразитизъм", "хищничество", "симбиоза", "конкуренция"], 2,
        ["При паразитизма единият вреди на другия.", "Думата започва със „сим…“."],
        "Това е симбиоза."),
      C("Какво показва голямото количество лишеи по дърветата в една гора?", ["че въздухът е чист", "че въздухът е замърсен", "че има суша", "че дърветата са болни"], 0,
        ["Лишеите не понасят замърсяване.", "Те изчезват първи, щом въздухът се замърси."],
        "Много лишеи — чист въздух."),
      C("Какво прави водораслото в лишея?", ["всмуква вода", "прави органични вещества чрез фотосинтеза", "пази от изсъхване", "прикрепя лишея към скалата"], 1,
        ["То има хлорофил.", "Гъбата няма хлорофил."],
        "Водораслото фотосинтезира и храни и гъбата."),
      T("Как се наричат организмите, по които съдим за чистотата на средата?", ["индикатори", "показатели", "биоиндикатори"],
        ["Те „показват“ какво е състоянието на средата.", "Думата започва с „инди…“ или „показ…“."],
        "Това са индикаторите (показателите) — например лишеите."),
      C("Защо лишеите са първите заселници на голите скали?", ["защото могат да живеят с много малко вода и почва и бавно разрушават скалата", "защото имат дълги корени", "защото ги садят хората", "защото са хищници"], 0,
        ["Лишеите нямат корени.", "Те издържат на суша и сами си правят храна."],
        "Лишеите издържат на суша, правят си храна и бавно разрушават скалата — така почва се образува."),
      C("Какво дава гъбата на водораслото в лишея?", ["органични вещества", "светлина", "хлорофил", "вода и минерални соли"], 3,
        ["Водораслото само прави органични вещества.", "Гъбата пази и от изсъхване."],
        "Гъбата дава вода и минерални соли и пази лишея от изсъхване."),
      C("Къде растат лишеите?", ["по скали, кори на дървета и голи почви", "само във водата", "само в пустинята", "само под земята"], 0,
        ["Те са първите заселници на голите места.", "Виждал си ги като петна по кората на дърветата."],
        "Лишеите растат по скали, кори на дървета и голи почви."),
      C("Какво ще стане с лишеите в град със силно замърсен въздух?", ["ще станат повече", "ще изчезнат или ще са много малко", "ще пораснат по-големи", "ще цъфнат"], 1,
        ["Лишеите са показатели за чистотата на въздуха.", "Те не понасят замърсяване."],
        "В замърсен въздух лишеите изчезват."),
      M("Кои твърдения за лишеите са верни? Избери всички.", ["съставени са от гъба и водорасло", "водораслото фотосинтезира", "имат корени и цветове", "не понасят замърсен въздух"], [0, 1, 3],
        ["Лишеят не е растение.", "Едно твърдение е грешно."],
        "Лишеят е гъба и водорасло. Водораслото фотосинтезира. Лишеите не понасят замърсен въздух. Корени и цветове нямат.")
    ]
  });

  /* =================== 8. КЛАС: ЧОВЕШКИЯТ ОРГАНИЗЪМ =================== */

  add({
    id: "biology.g8.human-mammal",
    lesson: [
      { type: "text", html: "<p>Човекът е от клас <b>Бозайници</b>, разред <b>Примати</b>, род <i>Homo</i>, вид <i>Homo sapiens</i> (човек разумен).</p>" },
      { type: "text", html: "<p>Белези на бозайник: косми, млечни жлези, диафрагма, четирикамерно сърце, постоянна телесна температура, живораждане, три вида зъби (резци, кучешки, кътници). Само бозайниците имат косми, млечни жлези и диафрагма. Четирикамерно сърце и постоянна температура имат и птиците.</p>" },
      { type: "text", html: "<p>Само човекът има:</p><ul><li><b>изправено ходене</b> — гръбначният стълб е с четири извивки (S-образен), стъпалото е сводесто;</li><li>ръка, чийто <b>палец се противопоставя</b> на другите пръсти;</li><li>голям и сложен <b>главен мозък</b>, <b>членоразделна реч</b> и мислене.</li></ul>" }
    ],
    exercises: [
      C("Към кой разред бозайници е човекът?", ["хищници", "примати", "гризачи", "копитни"], 1,
        ["В същия разред са и маймуните.", "Думата значи „първи“."],
        "Човекът е от разред Примати."),
      M("Кои белези имат само бозайниците (и затова доказват, че човекът е бозайник)?", ["млечни жлези", "косми", "диафрагма", "пера", "люспи"], [0, 1, 2],
        ["Търси белези, които няма никоя друга група гръбначни.", "Перата са на птиците, а люспите – на рибите и влечугите. Три отговора са верни."],
        "Млечните жлези, космите и диафрагмата имат само бозайниците. Четирикамерно сърце имат и птиците, затова то не е отличителен белег."),
      C("Защо гръбначният стълб на човека има извивки?", ["за да е по-лек", "за да омекотява сътресенията при изправено ходене", "за да е по-дълъг", "без причина"], 1,
        ["Извивките действат като пружина.", "При ходене и скачане главата не бива да се тръска силно."],
        "Извивките омекотяват сътресенията при ходене на два крака."),
      T("Как е научното име на вида на човека? (на латински)", ["Homo sapiens", "хомо сапиенс"],
        ["Първата дума е родът — Homo.", "Втората значи „разумен“."],
        "Научното име е Homo sapiens."),
      M("Кои белези отличават човека от другите бозайници?", ["членоразделна реч", "изправено ходене", "млечни жлези", "палец, който се противопоставя на другите пръсти", "козина"], [0, 1, 3],
        ["Млечни жлези и косми имат всички бозайници.", "Търсим белезите, които са само на човека."],
        "Членоразделната реч, изправеното ходене и противопоставеният палец отличават човека."),
      N("Колко зъба има възрастният човек при пълно съзъбие?", 32,
        ["По 16 в горната и в долната челюст.", "16 + 16 = ?"],
        "Възрастният има 32 постоянни зъба.", "зъба"),
      C("Какво значи Homo sapiens?", ["човек изправен", "човек сръчен", "голяма маймуна", "човек разумен"], 3,
        ["„Сапиенс“ значи мъдър, разумен.", "„Хомо“ значи човек."],
        "Homo sapiens значи „човек разумен“."),
      C("Каква е формата на гръбначния стълб на човека?", ["с четири извивки (S-образен)", "прав", "като дъга", "като кръг"], 0,
        ["Извивките омекотяват сътресенията.", "Погледнат отстрани, прилича на буквата S."],
        "Гръбначният стълб на човека има четири извивки."),
      M("Кои видове зъби има човекът? Избери всички.", ["резци", "кучешки", "кътници", "бивни"], [0, 1, 2],
        ["Бозайниците имат три вида зъби.", "Бивни има слонът."],
        "Човекът има резци, кучешки зъби и кътници."),
      C("Какво е стъпалото на човека?", ["плоско", "сводесто", "с копито", "с нокти като на котка"], 1,
        ["То е пригодено за изправено ходене.", "Има извивка, която пружинира."],
        "Стъпалото на човека е сводесто.")
    ]
  });

  add({
    id: "biology.g8.tissues",
    lesson: [
      { type: "text", html: "<p>В тялото на човека има четири вида тъкани:</p><ul><li><b>епителна</b> — покрива тялото (кожа) и вътрешните органи (лигавици), образува жлезите;</li><li><b>съединителна</b> — кост, хрущял, кръв, мастна тъкан, сухожилия;</li><li><b>мускулна</b> — набраздена (скелетните мускули, движим ги по желание), гладка (стени на стомаха, червата, съдовете) и сърдечна;</li><li><b>нервна</b> — неврони, които провеждат импулси.</li></ul>" },
      { type: "text", html: "<p>Органите изграждат <b>системи</b>: опорно-двигателна, кръвоносна, дихателна, храносмилателна, отделителна, нервна, ендокринна, полова и покривна (кожа).</p>" }
    ],
    exercises: [
      C("Към кой вид тъкан е костта?", ["епителна", "съединителна", "мускулна", "нервна"], 1,
        ["Към същия вид са кръвта и хрущялът.", "Тази тъкан има много междуклетъчно вещество."],
        "Костта е съединителна тъкан."),
      C("Какъв вид мускулна тъкан има в стената на стомаха?", ["набраздена", "гладка", "сърдечна"], 1,
        ["Не можем да свием стомаха по желание.", "Тази тъкан работи сама, без да мислим."],
        "В стените на вътрешните органи има гладка мускулна тъкан."),
      M("Кои са видове съединителна тъкан?", ["кръв", "хрущял", "лигавица", "мастна тъкан", "неврон"], [0, 1, 3],
        ["Лигавицата е епителна, невронът — нервна.", "Три отговора са верни."],
        "Кръвта, хрущялът и мастната тъкан са съединителни."),
      N("Колко вида тъкани има в тялото на човека?", 4,
        ["Епителна, съединителна, …", "Епителна, съединителна, мускулна, нервна."],
        "Видовете тъкани са 4.", "вида"),
      C("Коя система включва сърцето и кръвоносните съдове?", ["дихателната", "кръвоносната", "храносмилателната", "нервната"], 1,
        ["Сърцето изпомпва кръвта.", "Името съдържа думата „кръв“."],
        "Това е кръвоносната система."),
      T("Как се наричат клетките на нервната тъкан?", ["неврони", "неврон", "нервни клетки"],
        ["Те имат дълги израстъци.", "Думата започва с „невр…“."],
        "Клетките на нервната тъкан са невроните."),
      C("Към кой вид тъкан е горният слой на кожата?", ["съединителна", "мускулна", "епителна", "нервна"], 2,
        ["Тя покрива тялото.", "Покривната тъкан се нарича…"],
        "Горният слой на кожата е епителна тъкан."),
      C("Кой вид мускулна тъкан движим по желание?", ["гладката", "сърдечната", "никоя", "набраздената (скелетната)"], 3,
        ["Сърцето и стомахът работят сами.", "Ръцете и краката движим, когато искаме."],
        "По желание движим скелетните мускули от набраздена тъкан."),
      C("Коя система изграждат костите и мускулите?", ["опорно-двигателната", "дихателната", "нервната", "отделителната"], 0,
        ["Те дават опора и движение.", "Името съдържа двете думи."],
        "Костите и мускулите изграждат опорно-двигателната система."),
      C("Каква тъкан образува жлезите?", ["мускулна", "епителна", "нервна", "костна"], 1,
        ["Същата тъкан покрива органите.", "Лигавиците са от нея."],
        "Жлезите се образуват от епителна тъкан.")
    ]
  });

  add({
    id: "biology.g8.skeleton",
    lesson: [
      { type: "text", html: "<p>Скелетът на възрастния има около <b>206 кости</b>. Части: <b>череп</b>, <b>гръбначен стълб</b>, <b>гръден кош</b> (12 чифта ребра и гръдна кост), поясите и костите на крайниците.</p>" },
      { type: "text", html: "<p>Гръбначният стълб: 7 шийни, 12 гръдни и 5 поясни прешлена, кръстец и опашна кост. Костта отвън е покрита с <b>надкостница</b> — от нея костта расте на дебелина и зараства след счупване. В <b>червения костен мозък</b> се образуват кръвните клетки.</p>" },
      { type: "text", html: "<p>Костта съдържа <b>минерални вещества</b> (калциеви соли — дават твърдост) и <b>органични вещества</b> (дават еластичност). Връзките между костите са неподвижни (черепа), полуподвижни (прешлените) и подвижни — <b>стави</b>.</p>" },
      { type: "tip", html: "<p>Пази скелета: седи изправено, носи раницата на двете рамене, движи се и яж храни с калций. При счупване — обездвижи мястото и потърси лекар.</p>" }
    ],
    exercises: [
      N("Около колко кости има скелетът на възрастния човек?", 206,
        ["Числото е между 200 и 210.", "Двеста и шест."],
        "Скелетът на възрастния има около 206 кости.", "кости"),
      N("Колко шийни прешлена има човекът?", 7,
        ["Толкова имат почти всички бозайници — дори жирафът.", "Числото е между 5 и 10."],
        "Шийните прешлени са 7.", "прешлена"),
      C("Къде се образуват кръвните клетки?", ["в надкостницата", "в червения костен мозък", "в хрущяла", "в ставите"], 1,
        ["Той е в гъбестото вещество на костите.", "Цветът му е като на кръвта."],
        "Кръвните клетки се образуват в червения костен мозък."),
      C("Какво дава твърдост на костите?", ["органичните вещества", "калциевите (минералните) соли", "водата", "мазнините"], 1,
        ["Ако костта се накисне в оцет, минералите се разтварят и тя става гъвкава.", "Затова е нужен калций в храната."],
        "Твърдостта идва от минералните (калциевите) соли."),
      T("Как се наричат подвижните връзки между костите?", ["стави", "става", "ставите"],
        ["Пример: коляно, лакът.", "Думата започва със „ст…“."],
        "Подвижните връзки са ставите."),
      C("От коя част костта расте на дебелина и зараства след счупване?", ["от надкостницата", "от жълтия костен мозък", "от ставния хрущял", "от мускулите"], 0,
        ["Тя покрива костта отвън.", "„Над-кост-ница“."],
        "Надкостницата осигурява растежа на дебелина и зарастването."),
      N("Колко чифта ребра има човекът?", 12,
        ["Колкото са гръдните прешлени.", "Гръдните прешлени са 12."],
        "Човекът има 12 чифта ребра.", "чифта")
    ]
  });

  add({
    id: "biology.g8.muscles",
    lesson: [
      { type: "text", html: "<p>В тялото има над 600 скелетни мускула. Те са от набраздена мускулна тъкан и ги свиваме <b>по желание</b>. Прикрепват се към костите чрез <b>сухожилия</b>.</p>" },
      { type: "text", html: "<p>Мускулът може само да се <b>свива</b> (да тегли). Затова мускулите работят <b>по двойки</b>: <b>двуглавият</b> мишничен мускул (бицепс) сгъва ръката в лакътя, а <b>триглавият</b> (трицепс) я разгъва.</p>" },
      { type: "tip", html: "<p>Редовното движение прави мускулите по-силни и издръжливи. Преди спорт загрей, след спорт се разтегни. Умората минава с почивка.</p>" }
    ],
    exercises: [
      C("С какво се прикрепват мускулите към костите?", ["със сухожилия", "със стави", "с хрущяли", "с нерви"], 0,
        ["Ахилесовото … е най-здравото в тялото.", "Думата започва със „сухо…“."],
        "Мускулите се прикрепват към костите със сухожилия."),
      C("Кой мускул сгъва ръката в лакътя?", ["триглавият мишничен", "двуглавият мишничен (бицепс)", "делтовидният", "прасецът"], 1,
        ["Той е на предната страна на мишницата.", "Бицепс = двуглав."],
        "Двуглавият мишничен мускул (бицепс) сгъва ръката."),
      C("Защо мускулите работят по двойки?", ["защото мускулът може само да тегли, а не да бута", "защото единият почива", "за да са симетрични", "защото са много"], 0,
        ["Свиването е единственото, което мускулът може.", "За обратното движение трябва друг мускул."],
        "Мускулът само се свива и тегли — обратното движение прави друг мускул."),
      M("Кои навици укрепват мускулите?", ["редовно движение", "загряване преди спорт", "седене по цял ден", "достатъчно белтъци в храната"], [0, 1, 3],
        ["Обездвижването отслабва мускулите.", "Мускулите се изграждат от белтъци."],
        "Движението, загряването и белтъците в храната укрепват мускулите."),
      T("Кой мускул разгъва ръката в лакътя (на латински — трицепс)?", ["триглав", "триглавият", "трицепс", "триглав мишничен"],
        ["Той е на задната страна на мишницата.", "Има три глави."],
        "Ръката се разгъва от триглавия мишничен мускул (трицепс)."),
      C("Какъв вид тъкан са скелетните мускули?", ["гладка мускулна", "набраздена мускулна", "съединителна", "епителна"], 1,
        ["Под микроскоп се виждат ивици.", "Тях ги движим по желание."],
        "Скелетните мускули са от набраздена мускулна тъкан."),
      C("Около колко скелетни мускула има в тялото?", ["около 60", "около 6000", "над 600", "около 20"], 2,
        ["Те са много повече от костите (206).", "Числото е стотици."],
        "В тялото има над 600 скелетни мускула."),
      C("Какво е добре да направиш след спорт?", ["веднага да легнеш", "да ядеш сладко", "нищо", "да се разтегнеш"], 3,
        ["Преди спорт загряваме.", "След спорт мускулите се отпускат с…"],
        "След спорт се разтягаме."),
      C("Как минава умората на мускулите?", ["с почивка", "с още повече усилие", "с газирана напитка", "не минава"], 0,
        ["Мускулите трябва да се възстановят.", "Нужен е и сън."],
        "Умората минава с почивка."),
      M("Кои два мускула работят като двойка в лакътя? Избери всички.", ["двуглав мишничен (бицепс)", "триглав мишничен (трицепс)", "прасец", "коремни мускули"], [0, 1],
        ["Единият сгъва, другият разгъва.", "И двата са на мишницата."],
        "Бицепсът сгъва, а трицепсът разгъва ръката в лакътя.")
    ]
  });

  add({
    id: "biology.g8.blood",
    lesson: [
      { type: "text", html: "<p>Кръвта е около <b>7%</b> от масата на тялото (при възрастен — около 5 l). Тя е от <b>плазма</b> (течната част) и кръвни клетки:</p><ul><li><b>еритроцити</b> (червени) — нямат ядро, съдържат хемоглобин и пренасят кислород;</li><li><b>левкоцити</b> (бели) — пазят от микроби;</li><li><b>тромбоцити</b> (кръвни плочици) — спират кървенето, кръвта се съсирва.</li></ul>" },
      { type: "text", html: "<p><b>Кръвни групи</b> по системата АВ0: 0, A, B и AB. При кръвопреливане кръвта на дарителя трябва да пасва. Група 0 може да се дава на всички групи, а AB може да получи от всички.</p>" },
      { type: "text", html: "<p><b>Имунитет</b> е защитата на тялото от микроби. <b>Ваксината</b> съдържа отслабени или убити микроби или техни части. Тялото се „учи“, образува <b>антитела</b> и помни микроба. Ако после се срещне с него, се справя бързо.</p>" }
    ],
    exercises: [
      C("Кои кръвни клетки пренасят кислород?", ["левкоцитите", "еритроцитите", "тромбоцитите", "плазмата"], 1,
        ["Те са червени заради хемоглобина.", "„Еритро“ значи червен."],
        "Еритроцитите пренасят кислород."),
      C("Кои кръвни клетки спират кървенето?", ["еритроцитите", "левкоцитите", "тромбоцитите"], 2,
        ["Наричат ги още кръвни плочици.", "Те започват съсирването."],
        "Тромбоцитите спират кървенето."),
      C("Какво прави ваксината?", ["убива всички бактерии в тялото", "учи имунната система да разпознава микроба", "лекува счупване", "замества кръвта"], 1,
        ["Тя съдържа отслабен микроб или част от него.", "Тялото образува антитела и помни."],
        "Ваксината учи имунната система да разпознава микроба и да се пази."),
      N("Кръвта е около 7% от масата на тялото. Колко килограма кръв има човек с маса 50 kg?", 3.5,
        ["7% = 7/100.", "50 · 7 : 100 = ?"],
        "50 · 0,07 = 3,5 kg кръв.", "kg"),
      M("Какво има в кръвта?", ["плазма", "еритроцити", "неврони", "левкоцити", "тромбоцити"], [0, 1, 3, 4],
        ["Невроните са в нервната тъкан.", "Четири от отговорите са верни."],
        "Кръвта е от плазма, еритроцити, левкоцити и тромбоцити."),
      T("Как се наричат белтъците, които тялото образува срещу определен микроб?", ["антитела", "антитяло", "антителата"],
        ["Те са „против“ чуждото тяло.", "„Анти…“"],
        "Това са антителата."),
      C("Човек с кръвна група A може да получи кръв от група:", ["само B", "A или 0", "само AB", "всяка група"], 1,
        ["Група 0 може да се дава на всички.", "Освен своята група, A може да получи и от 0."],
        "Група A може да получи кръв от A и от 0.")
    ],
    generator: "bioBlood"
  });

  /* Съвместимост по АВ0 (без резус): дарител → може ли на получател */
  var ABO = ["0", "A", "B", "AB"];
  function aboOk(d, r) { return d === "0" || d === r || r === "AB"; }
  G("bioBlood", function (rng) {
    var k = ri(rng, 0, 2);
    if (k === 0) {
      var m = 5 * ri(rng, 6, 18), b = round(m * 0.07, 2);
      return num("Кръвта е около 7% от масата на тялото. Колко килограма кръв има човек с маса " + m + " kg?", b,
        ["7% = 7/100 = 0,07.", m + " · 0,07 = ?"], m + " · 0,07 = " + fmt(b) + " kg кръв.", "kg", 0.01);
    }
    if (k === 1) {
      var r = pick(rng, ABO), ok = ABO.filter(function (d) { return aboOk(d, r); });
      var bad = ABO.filter(function (d) { return !aboOk(d, r); });
      return { type: "multi", prompt: "Човек е с кръвна група <b>" + r + "</b>. От кои групи може да получи кръв (по системата АВ0)?",
        choices: ABO.slice(), answer: ok.map(function (d) { return ABO.indexOf(d); }),
        hints: ["Група 0 може да се дава на всички. Своята група винаги пасва.", r === "AB" ? "AB може да получи от всички групи." : "Освен 0 и своята група, " + r + " не може да получи от други."],
        explanation: "Група " + r + " може да получи от: " + ok.join(", ") + "." + (bad.length ? " Не може от: " + bad.join(", ") + "." : "") };
    }
    var d = pick(rng, ABO), rs = ABO.filter(function (x) { return aboOk(d, x); });
    return { type: "multi", prompt: "Дарител е с кръвна група <b>" + d + "</b>. На кои групи може да се прелива кръвта му (по системата АВ0)?",
      choices: ABO.slice(), answer: rs.map(function (x) { return ABO.indexOf(x); }),
      hints: ["AB може да получи от всички. Своята група винаги пасва.", d === "0" ? "Група 0 пасва на всички." : "Освен на своята група и на AB, " + d + " не пасва на други."],
      explanation: "Кръв от група " + d + " може да се даде на: " + rs.join(", ") + "." };
  });

  add({
    id: "biology.g8.metabolism",
    lesson: [
      { type: "text", html: "<p><b>Обмяната на веществата</b> има две страни:</p><ul><li><b>градеж</b> (асимилация) — от храната тялото изгражда свои вещества и клетки; нужна е енергия;</li><li><b>разграждане</b> (дисимилация) — веществата се разграждат и се отделя енергия за работа и топлина.</li></ul>" },
      { type: "text", html: "<p><b>Витамините</b> са нужни в малки количества, но без тях има болести:</p><table><tr><th>Витамин</th><th>Важен за</th><th>Къде го има</th></tr><tr><td>A</td><td>зрението</td><td>морков, черен дроб</td></tr><tr><td>C</td><td>имунитета, венците</td><td>шипка, цитруси, чушки</td></tr><tr><td>D</td><td>костите</td><td>риба, образува се в кожата на слънце</td></tr><tr><td>група B</td><td>нервната система</td><td>пълнозърнест хляб, бобови</td></tr></table>" },
      { type: "tip", html: "<p>Ако приемаш повече енергия, отколкото изразходваш, тялото я трупа като мазнини. Затова храна и движение трябва да са в баланс.</p>" }
    ],
    exercises: [
      C("Как се нарича страната на обмяната, при която тялото изгражда свои вещества?", ["разграждане (дисимилация)", "градеж (асимилация)", "отделяне", "дишане"], 1,
        ["Нужна е енергия, за да се строи.", "Тялото „асимилира“ — прави свое."],
        "Това е градежът (асимилацията)."),
      C("Недостигът на кой витамин уврежда костите при децата (рахит)?", ["A", "B", "C", "D"], 3,
        ["Този витамин се образува в кожата на слънце.", "Последната буква от изброените."],
        "Недостигът на витамин D води до рахит."),
      C("Кой витамин е важен за зрението?", ["A", "C", "D", "K"], 0,
        ["Има го много в моркова.", "Първата буква."],
        "Витамин A е важен за зрението."),
      M("В кои храни има много витамин C?", ["шипка", "лимон", "чушки", "олио"], [0, 1, 2],
        ["Олиото е мазнина без витамин C.", "Витамин C е в пресните плодове и зеленчуци."],
        "Шипката, лимонът и чушките са богати на витамин C."),
      C("Какво става, ако човек дълго приема повече енергия, отколкото изразходва?", ["отслабва", "трупа мазнини и наддава", "нищо", "расте на височина"], 1,
        ["Излишната енергия не изчезва.", "Тялото я пази като запас."],
        "Излишната енергия се трупа като мазнини."),
      T("Кой витамин се образува в кожата под действие на слънцето? (само буквата)", ["D", "Д", "витамин D", "витамин Д"],
        ["Той е нужен за костите.", "Буквата е между C и E."],
        "Витамин D се образува в кожата на слънце."),
      C("При коя страна на обмяната се отделя енергия?", ["градеж (асимилация)", "разграждане (дисимилация)", "растеж", "никоя"], 1,
        ["Енергията се освобождава, когато нещо се разгражда.", "Това е противоположното на градежа."],
        "При разграждането (дисимилацията) се отделя енергия."),
      C("Кои витамини са важни за нервната система?", ["A", "C", "група B", "D"], 2,
        ["Има ги в пълнозърнестия хляб и бобовите храни.", "Не са само един витамин, а група."],
        "Витамините от група B са важни за нервната система."),
      C("В коя храна има много витамин A?", ["захар", "олио", "сол", "морков"], 3,
        ["Той е важен за зрението.", "Оранжев зеленчук."],
        "Морковът е богат на витамин A."),
      C("Какво пази от наддаване?", ["баланс между храна и движение", "само сладкиши", "много сън без движение", "пропускане на всички хранения"], 0,
        ["Сравни приетата и изразходваната енергия.", "Двете трябва да са равни."],
        "Пази балансът между приеманата храна и движението.")
    ]
  });

  add({
    id: "biology.g8.excretion",
    lesson: [
      { type: "text", html: "<p>Отделителната система е от два <b>бъбрека</b>, два <b>уретера</b> (пикочопровода), <b>пикочен мехур</b> и <b>уретра</b>. Бъбреците пречистват кръвта от вредни вещества и излишна вода и образуват урина.</p>" },
      { type: "text", html: "<p>Основната единица на бъбрека е <b>нефронът</b> — в бъбрек има около милион. За денонощие се образуват около 150–180 l <b>първична урина</b>, но повечето вода се връща в кръвта и остава около 1,5 l <b>вторична урина</b>.</p>" },
      { type: "tip", html: "<p>Отделят още: белите дробове (въглероден диоксид и вода), кожата (пот). Пий достатъчно вода, не задържай дълго урината, пази кръста от студ.</p>" }
    ],
    exercises: [
      T("Как се нарича основната единица на бъбрека?", ["нефрон", "нефронът", "нефрона"],
        ["В бъбрек има около милион такива.", "Думата започва с „неф…“."],
        "Основната единица на бъбрека е нефронът."),
      C("Каква е основната задача на бъбреците?", ["да смилат храната", "да пречистват кръвта и да образуват урина", "да изпомпват кръвта", "да образуват кръвни клетки"], 1,
        ["Те „филтрират“ кръвта.", "Резултатът се събира в пикочния мехур."],
        "Бъбреците пречистват кръвта и образуват урина."),
      C("По кой орган урината стига от бъбрека до пикочния мехур?", ["уретрата", "уретера", "хранопровода", "аортата"], 1,
        ["Той е тънка тръба — по една от всеки бъбрек.", "Наричат го и пикочопровод."],
        "Урината минава по уретера (пикочопровода)."),
      N("Около колко литра вторична урина отделя възрастният за денонощие?", 1.5,
        ["Числото е много по-малко от първичната урина (150–180 l).", "Между 1 и 2 литра."],
        "Около 1,5 l вторична урина на денонощие.", "l", 0.3),
      M("Кои органи участват в отделянето на вредни вещества?", ["бъбреците", "кожата", "белите дробове", "очите"], [0, 1, 2],
        ["Помисли кои органи изхвърлят нещо от тялото: течност, пот или газ.", "Кожата отделя пот, а белите дробове – въглероден диоксид."],
        "Бъбреците, кожата и белите дробове отделят."),
      C("Кой навик пази бъбреците?", ["да пием достатъчно вода", "да задържаме урината дълго", "да седим на студен камък", "да ядем много сол"], 0,
        ["Водата помага за пречистването.", "Студът и солта натоварват бъбреците."],
        "Достатъчно вода помага на бъбреците."),
      N("Колко бъбрека има човекът?", 2,
        ["Те са в кръста, отляво и отдясно.", "Двойка органи."],
        "Човекът има 2 бъбрека."),
      C("Около колко литра първична урина се образуват за денонощие?", ["около 1,5 l", "150–180 l", "около 15 l", "около 1000 l"], 1,
        ["Тя е много повече от вторичната.", "Повечето вода се връща в кръвта."],
        "Образуват се 150–180 l първична урина, а остават около 1,5 l вторична."),
      C("Какво отделят белите дробове?", ["урина", "пот", "въглероден диоксид и вода", "жлъчка"], 2,
        ["Издишаният въздух е по-влажен.", "Той съдържа повече CO<sub>2</sub>."],
        "Белите дробове отделят въглероден диоксид и водна пара."),
      C("Къде се събира урината, преди да излезе от тялото?", ["в бъбрека", "в уретера", "в стомаха", "в пикочния мехур"], 3,
        ["Уретерът само я пренася.", "Това е орган-„торбичка“."],
        "Урината се събира в пикочния мехур.")
    ]
  });

  add({
    id: "biology.g8.skin",
    lesson: [
      { type: "text", html: "<p>Кожата е най-големият орган. Има три слоя:</p><ul><li><b>епидермис</b> (горен слой) — отгоре клетките са мъртви и се люпят; има пигмент <b>меланин</b>, който пази от слънчевите лъчи;</li><li><b>дерма</b> (същинска кожа) — кръвоносни съдове, нервни окончания, <b>потни</b> и <b>мастни</b> жлези, корени на космите;</li><li><b>подкожна мастна тъкан</b> — пази топлината и омекотява ударите.</li></ul>" },
      { type: "text", html: "<p>Задачи на кожата: <b>защита</b>, <b>усещане</b> (допир, топло, студено, болка), <b>терморегулация</b> (потене, разширяване на съдовете), <b>отделяне</b> (пот), образуване на <b>витамин D</b>.</p>" },
      { type: "tip", html: "<p>Пази кожата: къпане, слънцезащита, промиване и дезинфекция на раните.</p>" }
    ],
    exercises: [
      C("Кой пигмент пази кожата от слънчевите лъчи?", ["хемоглобин", "меланин", "хлорофил", "кератин"], 1,
        ["От него кожата почернява на слънце.", "Думата започва с „мел…“."],
        "Меланинът пази кожата от слънчевите лъчи."),
      C("Как кожата охлажда тялото, когато е горещо?", ["с потене", "с треперене", "с настръхване", "със свиване на съдовете"], 0,
        ["Изпаряването на водата отнема топлина.", "Жлезите отделят течност по кожата."],
        "Потта се изпарява и охлажда тялото."),
      N("Колко основни слоя има кожата?", 3,
        ["Епидермис, дерма и …", "Най-долу е мастната тъкан."],
        "Кожата има 3 слоя: епидермис, дерма и подкожна мастна тъкан.", "слоя"),
      M("Кои са задачи на кожата?", ["защита", "усещане", "терморегулация", "храносмилане", "образуване на витамин D"], [0, 1, 2, 4],
        ["Храносмилането е в стомаха и червата.", "Четири отговора са верни."],
        "Кожата пази, усеща, регулира температурата и образува витамин D."),
      T("В кой слой на кожата са потните жлези и кръвоносните съдове?", ["дерма", "дермата", "същинска кожа"],
        ["Той е под епидермиса.", "Думата започва с „дер…“."],
        "Те са в дермата."),
      C("Защо подкожната мастна тъкан е полезна?", ["пази топлината и омекотява ударите", "отделя пот", "образува меланин", "образува кръвни клетки"], 0,
        ["Мазнината е лош проводник на топлина.", "Тя е като възглавница."],
        "Подкожната мастна тъкан пази топлината и омекотява ударите."),
      C("Кой е най-големият орган на човека?", ["кожата", "черният дроб", "мозъкът", "белите дробове"], 0,
        ["Той покрива цялото тяло.", "Има три слоя."],
        "Кожата е най-големият орган."),
      T("Как се нарича горният слой на кожата? (1 дума)", ["епидермис", "епидермисът"],
        ["„Епи“ значи „върху“.", "„Дерма“ значи кожа. Значи епи…"],
        "Горният слой е епидермисът."),
      C("Кой витамин се образува в кожата на слънце?", ["A", "D", "C", "K"], 1,
        ["Той е важен за костите.", "Недостигът му води до рахит."],
        "В кожата на слънце се образува витамин D."),
      C("Какво правиш с малка рана?", ["оставяш я мръсна", "търкаш я с пръст", "промиваш я и я дезинфекцираш", "лепиш я без промиване"], 2,
        ["В раната може да влязат микроби.", "Първо почистваш."],
        "Раната се промива и дезинфекцира.")
    ]
  });

  /* =================== 8. КЛАС: РЕГУЛАЦИЯ, СЕТИВА, ЗДРАВЕ =================== */

  add({
    id: "biology.g8.nervous",
    lesson: [
      { type: "text", html: "<p>Нервната система има две части:</p><ul><li><b>централна</b> — главен и гръбначен мозък;</li><li><b>периферна</b> — нервите, които свързват мозъка с органите.</li></ul><p>Клетката на нервната система е <b>невронът</b>. Той има тяло, къси израстъци (<b>дендрити</b>), които носят сигнала към тялото, и един дълъг израстък (<b>аксон</b>), който го носи навън.</p>" },
      { type: "text", html: "<p><b>Рефлекс</b> е отговор на тялото на дразнене, който става с участието на нервната система. Пътят на сигнала е <b>рефлексна дъга</b>:</p><p>рецептор → сетивен неврон → център в мозъка → двигателен неврон → изпълнителен орган (мускул или жлеза).</p>" },
      { type: "example", html: "<p><b>Безусловни</b> рефлекси — вродени: мигане, кихане, коленен рефлекс, сучене. <b>Условни</b> рефлекси — придобити с опит: слюнката потича, когато видим любимата храна. Иван Павлов ги изучавал с кучета.</p>" }
    ],
    exercises: [
      M("Кои органи са част от централната нервна система?", ["главният мозък", "гръбначният мозък", "седалищният нерв", "окото"], [0, 1],
        ["Нервите са периферната част.", "Централната част е защитена от черепа и гръбначния стълб."],
        "Централната нервна система е главният и гръбначният мозък."),
      C("Кой израстък на неврона е дълъг и носи сигнала от тялото на клетката навън?", ["дендритът", "аксонът", "ядрото", "мембраната"], 1,
        ["Дендритите са къси и разклонени.", "Думата започва с „ак…“."],
        "Аксонът носи сигнала от тялото на неврона навън."),
      C("Кой е правилният път на сигнала в рефлексната дъга?", ["мускул → мозък → рецептор", "рецептор → сетивен неврон → център → двигателен неврон → мускул", "мозък → рецептор → мускул", "двигателен неврон → рецептор → мускул"], 1,
        ["Започва се от мястото, което усеща дразнението.", "Завършва се с органа, който отговаря."],
        "Рецептор → сетивен неврон → център → двигателен неврон → изпълнителен орган."),
      M("Кои рефлекси са безусловни (вродени)?", ["мигане", "кихане", "слюнка при вида на любима храна", "коленен рефлекс", "спиране на червено"], [0, 1, 3],
        ["Условните рефлекси се учат с опит.", "Бебето може да мига и киха, без да е учило."],
        "Мигането, кихането и коленният рефлекс са вродени."),
      T("Кой руски учен изучавал условните рефлекси с кучета?", ["Павлов", "Иван Павлов"],
        ["Опитите му са с камбанка и храна.", "Името му е Иван …"],
        "Това е Иван Павлов."),
      C("Как се нарича отговорът на тялото на дразнене с участието на нервната система?", ["рефлекс", "хормон", "имунитет", "обмяна"], 0,
        ["Пример: дърпаш ръка от горещото.", "Думата започва с „реф…“."],
        "Това е рефлекс."),
      C("Кои израстъци носят сигнала към тялото на неврона?", ["аксонът", "ядрото", "мембраната", "дендритите"], 3,
        ["Те са къси и много.", "Аксонът носи сигнала навън."],
        "Дендритите носят сигнала към тялото на неврона."),
      C("Какво е част от периферната нервна система?", ["нервите", "главният мозък", "гръбначният мозък", "черепът"], 0,
        ["Централната е главният и гръбначният мозък.", "Периферната свързва мозъка с органите."],
        "Нервите са периферната нервна система."),
      C("Кой е изпълнителният орган в рефлексната дъга?", ["рецепторът", "мускул или жлеза", "сетивният неврон", "мозъкът"], 1,
        ["Той е последен в дъгата.", "Той извършва отговора."],
        "Изпълнителният орган е мускул или жлеза."),
      T("Как се наричат рефлексите, придобити с опит? (1 дума)", ["условни", "условните", "условен"],
        ["Вродените са безусловни.", "Придобитите са…"],
        "Придобитите рефлекси са условни.")
    ]
  });

  add({
    id: "biology.g8.brain",
    lesson: [
      { type: "text", html: "<p>Главният мозък има няколко дяла:</p><ul><li><b>продълговат мозък</b> — управлява дишането, сърдечната дейност, кашлянето и кихането;</li><li><b>малък мозък</b> — координация на движенията и равновесие;</li><li><b>междинен мозък</b> — телесна температура, глад, жажда;</li><li><b>краен (голям) мозък</b> — кората му е център на мисленето, речта, паметта и съзнателните движения.</li></ul>" },
      { type: "text", html: "<p>По време на <b>сън</b> мозъкът почива, подрежда наученото и укрепва паметта. Тийнейджърите имат нужда от <b>8–10 часа</b> сън.</p>" },
      { type: "tip", html: "<p>Пази мозъка: каска при колоездене, сън, движение, по-малко екрани вечер.</p>" }
    ],
    exercises: [
      C("Кой дял на мозъка отговаря за равновесието и точните движения?", ["продълговатият мозък", "малкият мозък", "междинният мозък", "кората"], 1,
        ["Той е отзад, под големия мозък.", "Името му е „малък …“."],
        "Малкият мозък отговаря за координацията и равновесието."),
      C("Кой дял на мозъка управлява дишането и сърдечната дейност?", ["кората на крайния мозък", "малкият мозък", "продълговатият мозък", "междинният мозък"], 2,
        ["Той е най-долу, свързва се с гръбначния мозък.", "Увреждането му е смъртоносно."],
        "Продълговатият мозък управлява дишането и сърцето."),
      C("Къде е центърът на мисленето, речта и паметта?", ["в кората на крайния мозък", "в малкия мозък", "в гръбначния мозък", "в продълговатия мозък"], 0,
        ["Тя е набраздена, с гънки.", "Това е външният слой на големия мозък."],
        "Мисленето, речта и паметта са в кората на крайния мозък."),
      C("Колко часа сън на нощ са нужни на тийнейджър?", ["4–5 часа", "6–7 часа", "8–10 часа", "12–14 часа"], 2,
        ["Повече, отколкото на възрастен (7–9 часа).", "По-малко, отколкото на бебе."],
        "Тийнейджърите имат нужда от 8–10 часа сън."),
      M("Кои навици пазят мозъка?", ["каска при колоездене", "достатъчно сън", "игри на телефона до полунощ", "движение"], [0, 1, 3],
        ["Синята светлина от екрана пречи на съня.", "Три отговора са верни."],
        "Каската, сънят и движението пазят мозъка."),
      T("Кой дял на мозъка следи телесната температура, глада и жаждата?", ["междинен", "междинният", "междинен мозък", "междинният мозък"],
        ["Той е между крайния и средния мозък.", "Името му е „меж…“."],
        "Това е междинният мозък."),
      C("Кой дял на мозъка управлява кашлянето и кихането?", ["малкият", "междинният", "продълговатият", "кората"], 2,
        ["Същият дял управлява и дишането.", "Той е близо до гръбначния мозък."],
        "Продълговатият мозък управлява кашлянето и кихането."),
      C("Какво прави мозъкът по време на сън?", ["спира да работи напълно", "расте два пъти", "нищо", "почива и подрежда наученото"], 3,
        ["Сънят е важен за паметта.", "Мозъкът не спира, а работи различно."],
        "По време на сън мозъкът почива, подрежда наученото и укрепва паметта."),
      C("Защо при колоездене се носи каска?", ["пази главата и мозъка при падане", "за да е по-бързо", "за да не вали", "за красота"], 0,
        ["Ударът в главата е опасен.", "Каската поема удара."],
        "Каската пази мозъка при падане."),
      C("Защо е добре вечер да няма екрани преди сън?", ["очите стават по-зорки", "сънят е по-добър и мозъкът почива", "мозъкът расте", "няма значение"], 1,
        ["Светлината от екрана пречи на заспиването.", "Помисли за качеството на съня."],
        "По-малко екрани вечер означава по-добър сън.")
    ]
  });

  add({
    id: "biology.g8.eye",
    lesson: [
      { type: "text", html: "<p>Светлината минава през <b>роговицата</b>, <b>зеницата</b> (отвор в цветния <b>ирис</b>) и <b>лещата</b> и пада върху <b>ретината</b>. Лещата се изпъква повече или по-малко, за да виждаме ясно и близо, и далеч.</p>" },
      { type: "text", html: "<p>В ретината има рецептори: <b>пръчици</b> (виждаме на здрач, без цветове) и <b>колбички</b> (виждаме цветовете при ярка светлина). Образът върху ретината е <b>обърнат и умален</b> — мозъкът го „изправя“. Зрителният нерв излиза от <b>сляпото петно</b> — там няма рецептори.</p>" },
      { type: "text", html: "<p><b>Късогледство</b> — образът пада пред ретината; коригира се с разсейващи (вдлъбнати) лещи. <b>Далекогледство</b> — образът пада зад ретината; коригира се със събирателни (изпъкнали) лещи.</p>" },
      { type: "tip", html: "<p>Пази очите: добра светлина, книга на 30–35 cm, почивка от екрана — на всеки 20 минути гледай нещо далеч за 20 секунди.</p>" }
    ],
    exercises: [
      C("Кои рецептори в ретината ни позволяват да виждаме цветове?", ["пръчиците", "колбичките", "лещата", "ирисът"], 1,
        ["Другите рецептори работят на здрач.", "Името им е като „колба“."],
        "Колбичките различават цветовете."),
      C("Какъв е образът върху ретината?", ["обърнат и умален", "прав и увеличен", "прав и умален", "обърнат и увеличен"], 0,
        ["Лещата на окото е събирателна.", "Мозъкът го обръща правилно."],
        "Образът върху ретината е обърнат и умален."),
      C("При късогледство образът пада:", ["зад ретината", "върху сляпото петно", "пред ретината", "върху лещата"], 2,
        ["Късогледият вижда лошо надалеч.", "Лъчите се събират твърде рано."],
        "При късогледство образът пада пред ретината."),
      C("Какви лещи коригират късогледството?", ["събирателни (изпъкнали)", "разсейващи (вдлъбнати)", "цветни", "никакви"], 1,
        ["Трябва лъчите да се събират по-късно.", "Лещата трябва да ги „разпръсне“."],
        "Късогледството се коригира с разсейващи (вдлъбнати) лещи."),
      T("Как се нарича мястото в ретината, откъдето излиза зрителният нерв и няма рецептори?", ["сляпо петно", "сляпото петно"],
        ["Там не виждаме нищо.", "… петно."],
        "Това е сляпото петно."),
      M("Кои навици пазят зрението?", ["четене при добра светлина", "почивки от екрана", "четене в движеща се кола", "книга на 30–35 cm от очите"], [0, 1, 3],
        ["Друсането пречи на окото да фокусира.", "Три отговора са верни."],
        "Добрата светлина, почивките и правилното разстояние пазят зрението."),
      C("Коя част на окото регулира колко светлина влиза?", ["ретината", "ирисът със зеницата", "склерата", "стъкловидното тяло"], 1,
        ["На ярка светлина зеницата се свива.", "Цветната част на окото."],
        "Ирисът стеснява или разширява зеницата.")
    ]
  });

  add({
    id: "biology.g8.ear",
    lesson: [
      { type: "text", html: "<ul><li><b>Външно ухо</b> — ушна мида и слухов канал.</li><li><b>Средно ухо</b> — <b>тъпанче</b> и три слухови костици: <b>чукче, наковалня и стреме</b>. Евстахиевата тръба го свързва с гърлото.</li><li><b>Вътрешно ухо</b> — <b>охлюв</b> (рецептори за звук) и органи на <b>равновесието</b>.</li></ul>" },
      { type: "text", html: "<p>Звукът кара тъпанчето да трепти, костиците предават трептенето на охлюва, а оттам сигналът по слуховия нерв стига до мозъка.</p>" },
      { type: "tip", html: "<p>Дълъг шум над 85 децибела (силна музика в слушалки, дискотека) уврежда слуха завинаги. Ползвай слушалките тихо и с почивки. Не бъркай в ушите с остри предмети.</p>" }
    ],
    exercises: [
      N("Колко слухови костици има в средното ухо?", 3,
        ["Чукче, наковалня и …", "Стреме е третата."],
        "Слуховите костици са 3: чукче, наковалня, стреме.", "костици"),
      C("Къде са рецепторите за звук?", ["в ушната мида", "в тъпанчето", "в охлюва на вътрешното ухо", "в Евстахиевата тръба"], 2,
        ["Звукът минава през ушната мида, тъпанчето и костиците. Къде отива след тях?", "Органът е във вътрешното ухо и е навит като черупка."],
        "Рецепторите за звук са в охлюва."),
      C("Какво свързва средното ухо с гърлото?", ["слуховият канал", "Евстахиевата тръба", "слуховият нерв", "охлювът"], 1,
        ["Тя изравнява налягането — когато „пукне“ ухото в самолет.", "Носи името на учен."],
        "Евстахиевата тръба."),
      M("Кои части са на средното ухо?", ["тъпанче", "чукче", "наковалня", "охлюв", "ушна мида"], [0, 1, 2],
        ["Охлювът е във вътрешното ухо, мидата — във външното.", "Три отговора са верни."],
        "Тъпанчето, чукчето и наковалнята са в средното ухо (там е и стремето)."),
      T("В коя част на ухото (външно, средно или вътрешно) са органите на равновесието?", ["вътрешно", "вътрешното", "вътрешно ухо", "вътрешното ухо"],
        ["Там е и охлювът.", "Най-дълбоката част."],
        "Органите на равновесието са във вътрешното ухо."),
      C("Как да пазим слуха си?", ["слушалките — тихо и с почивки", "музика на макс. звук", "чистене на ушите с игла", "сън до тонколоните"], 0,
        ["Силният шум уврежда рецепторите в охлюва.", "Увреждането е завинаги."],
        "Слушай тихо и с почивки."),
      C("Кои са трите слухови костици?", ["тъпанче, охлюв и мида", "резец, кучешки и кътник", "чукче, наковалня и стреме", "ребро, прешлен и ключица"], 2,
        ["Те са в средното ухо.", "Имената им са като инструменти на ковач."],
        "Слуховите костици са чукче, наковалня и стреме."),
      C("Какво трепти първо, когато звукът влезе в ухото?", ["охлювът", "слуховият нерв", "Евстахиевата тръба", "тъпанчето"], 3,
        ["Звукът минава през слуховия канал.", "В края му има тънка ципа."],
        "Първо трепти тъпанчето."),
      N("Над колко децибела дългият шум уврежда слуха? Напиши числото.", 85,
        ["Числото е между 80 и 90.", "Силна музика в слушалки и дискотека са над него."],
        "Дълъг шум над 85 децибела уврежда слуха."),
      C("По кой нерв сигналът от охлюва стига до мозъка?", ["слуховия", "зрителния", "обонятелния", "седалищния"], 0,
        ["Охлювът е за звука.", "Нервът е за слух."],
        "Сигналът стига по слуховия нерв.")
    ]
  });

  add({
    id: "biology.g8.endocrine",
    lesson: [
      { type: "text", html: "<p><b>Жлезите с вътрешна секреция</b> отделят <b>хормони</b> направо в кръвта. Хормоните са в малки количества, но управляват растежа, обмяната и развитието.</p>" },
      { type: "text", html: "<table><tr><th>Жлеза</th><th>Хормон</th><th>Действие</th></tr><tr><td>хипофиза</td><td>растежен хормон и др.</td><td>растеж; управлява другите жлези</td></tr><tr><td>щитовидна</td><td>тироксин (с йод)</td><td>скорост на обмяната</td></tr><tr><td>надбъбречни</td><td>адреналин</td><td>реакция при страх и стрес</td></tr><tr><td>задстомашна</td><td>инсулин</td><td>понижава захарта в кръвта</td></tr><tr><td>полови жлези</td><td>полови хормони</td><td>съзряване</td></tr></table>" },
      { type: "example", html: "<p>При недостиг на инсулин захарта в кръвта е висока — това е <b>захарен диабет</b>. При недостиг на йод щитовидната жлеза се уголемява (гуша) — затова солта е йодирана.</p>" }
    ],
    exercises: [
      C("Къде отделят хормоните си жлезите с вътрешна секреция?", ["в стомаха", "направо в кръвта", "по кожата", "в устата"], 1,
        ["Нямат канали навън.", "Кръвта разнася хормоните из тялото."],
        "Хормоните отиват направо в кръвта."),
      C("Кой хормон понижава захарта в кръвта?", ["адреналин", "инсулин", "тироксин", "растежен хормон"], 1,
        ["Отделя се от задстомашната жлеза.", "Недостигът му води до диабет."],
        "Инсулинът понижава захарта в кръвта."),
      C("Кой хормон се отделя при страх и подготвя тялото за бягство?", ["инсулин", "тироксин", "адреналин", "растежен хормон"], 2,
        ["Сърцето бие по-бързо, дишането се ускорява.", "Отделя се от надбъбречните жлези."],
        "Това е адреналинът."),
      T("Кой химичен елемент е нужен на щитовидната жлеза (затова солта е обогатена с него)?", ["йод", "йодът"],
        ["Помисли какво пише на опаковката на готварската сол: „… сол“.", "Думата започва с „й…“."],
        "Нужен е йод."),
      C("Коя жлеза управлява растежа и много от другите жлези?", ["хипофизата", "щитовидната", "надбъбречната", "задстомашната"], 0,
        ["Тя е малка, под главния мозък.", "Наричат я „главна жлеза“."],
        "Хипофизата."),
      M("Кои са жлези с вътрешна секреция?", ["хипофиза", "щитовидна жлеза", "слюнчена жлеза", "надбъбречни жлези", "потни жлези"], [0, 1, 3],
        ["Слюнчените и потните жлези отделят навън (по каналчета).", "Три отговора са верни."],
        "Хипофизата, щитовидната и надбъбречните жлези са с вътрешна секреция."),
      C("Как се нарича болестта при недостиг на инсулин?", ["гуша", "захарен диабет", "рахит", "анемия"], 1,
        ["Захарта в кръвта е висока.", "Името съдържа думата „захарен“."],
        "Недостигът на инсулин води до захарен диабет."),
      C("Кой хормон отделя щитовидната жлеза?", ["инсулин", "адреналин", "тироксин", "растежен хормон"], 2,
        ["Той съдържа йод.", "Управлява скоростта на обмяната."],
        "Щитовидната жлеза отделя тироксин."),
      C("Коя жлеза отделя инсулин?", ["щитовидната", "надбъбречната", "хипофизата", "задстомашната"], 3,
        ["Тя е под стомаха.", "Името подсказва мястото."],
        "Инсулин отделя задстомашната жлеза."),
      C("Какво е гушата?", ["уголемена щитовидна жлеза при недостиг на йод", "болест на кожата", "вид диабет", "счупване"], 0,
        ["Свързана е с йода.", "Затова солта е йодирана."],
        "Гушата е уголемяване на щитовидната жлеза при недостиг на йод.")
    ]
  });

  add({
    id: "biology.g8.risk",
    lesson: [
      { type: "text", html: "<p><b>Тютюнопушенето</b>: никотинът води до зависимост; катранът се трупа в белите дробове и причинява рак; въглеродният оксид пречи на кръвта да носи кислород. Вреди и <b>пасивното пушене</b> — дишането на чужд дим. Електронните цигари също съдържат никотин.</p>" },
      { type: "text", html: "<p><b>Алкохолът</b> уврежда мозъка и черния дроб и забавя реакциите. При подрастващите вредата е по-голяма, защото мозъкът още се развива. <b>Наркотиците</b> водят бързо до тежка зависимост и увреждат нервната система.</p>" },
      { type: "tip", html: "<p>Как да кажеш „не“: кажи го ясно, без извинения; предложи друго занимание; тръгни си. Истинските приятели уважават решението ти. При проблем потърси възрастен, на когото имаш доверие.</p>" }
    ],
    exercises: [
      C("Кое вещество в цигарите причинява зависимост?", ["катранът", "никотинът", "кислородът", "водата"], 1,
        ["То има и в електронните цигари.", "Думата започва с „ни…“."],
        "Никотинът води до зависимост."),
      C("Кое вещество от цигарения дим се трупа в белите дробове и причинява рак?", ["никотинът", "катранът", "азотът", "водната пара"], 1,
        ["То е тъмно и лепкаво.", "С него се асфалтират пътища."],
        "Катранът се трупа в белите дробове."),
      C("Какво е пасивно пушене?", ["пушене на по-леки цигари", "дишане на чужд цигарен дим", "отказване от цигари", "пушене само навън"], 1,
        ["Ти не пушиш, но си до пушач.", "Вреди и на теб."],
        "Пасивното пушене е вдишване на чужд дим."),
      M("Кои органи уврежда най-много алкохолът?", ["мозъкът", "черният дроб", "косата", "ноктите"], [0, 1],
        ["Помисли кой орган разгражда алкохола и кой управлява реакциите.", "Алкохолът забавя реакциите и натоварва органа, който го разгражда."],
        "Алкохолът уврежда мозъка и черния дроб."),
      C("Защо алкохолът вреди повече на подрастващите?", ["защото мозъкът им още се развива", "защото са по-високи", "защото пият вода", "не вреди повече"], 0,
        ["Мозъкът се развива до около 25 години.", "Развиващите се органи са по-чувствителни."],
        "Мозъкът на подрастващите още се развива и е по-уязвим."),
      M("Кое помага да откажеш, когато те канят да опиташ цигара?", ["да кажеш ясно „не“", "да предложиш друго занимание", "да опиташ само веднъж", "да си тръгнеш"], [0, 1, 3],
        ["„Само веднъж“ често е началото на навика.", "Три отговора са верни."],
        "Ясното „не“, друго занимание и тръгването помагат."),
      C("Съдържат ли никотин електронните цигари?", ["не", "само ментоловите", "да", "само скъпите"], 2,
        ["Те също водят до зависимост.", "Какво вещество причинява зависимостта?"],
        "Да, електронните цигари също съдържат никотин."),
      C("Кой газ от цигарения дим пречи на кръвта да носи кислород?", ["кислород", "азот", "водна пара", "въглероден оксид"], 3,
        ["Той е отровен и без мирис.", "Формулата му е CO."],
        "Въглеродният оксид пречи на кръвта да носи кислород."),
      C("Как постъпва истински приятел, когато откажеш цигара?", ["уважава решението ти", "обижда те", "настоява", "спира да ти говори"], 0,
        ["Приятелството е уважение.", "Никой не бива да те насилва."],
        "Истинският приятел уважава решението ти."),
      C("Към кого да се обърнеш при проблем с вредни навици?", ["към непознат в интернет", "към възрастен, на когото имаш доверие", "към никого", "само към връстници"], 1,
        ["Нужен е някой, който може да помогне.", "Родител, учител, лекар, психолог."],
        "Потърси възрастен, на когото имаш доверие.")
    ]
  });

  add({
    id: "biology.g8.infections",
    lesson: [
      { type: "text", html: "<p><b>Заразните болести</b> се причиняват от микроби: бактерии, вируси, гъбички и паразити. Предават се:</p><ul><li>по <b>въздуха</b> с капчици при кашляне и кихане — грип, варицела;</li><li>с <b>храна и вода</b> — салмонелоза, хепатит A;</li><li>чрез <b>кръв</b> — хепатит B;</li><li>чрез <b>ухапване</b> от насекоми и кърлежи — лаймска болест.</li></ul>" },
      { type: "text", html: "<p>Времето от заразяването до първите признаци е <b>инкубационен период</b>. Тогава човекът може вече да заразява.</p>" },
      { type: "tip", html: "<p>Пазим се с ваксини, миене на ръцете, кашляне в лакътя, лични прибори и четка за зъби, добре сготвена храна. Антибиотик се пие само ако го е предписал лекар — и само срещу бактерии.</p>" }
    ],
    exercises: [
      C("Как се предава грипът?", ["по въздуха с капчици", "чрез ухапване от кърлеж", "само чрез кръв", "чрез счупване"], 0,
        ["Болният кашля и киха.", "Капчиците летят във въздуха."],
        "Грипът се предава по въздуха с капчици."),
      T("Как се нарича времето от заразяването до първите признаци на болестта?", ["инкубационен период", "инкубационният период", "инкубация"],
        ["Човекът още не знае, че е болен.", "„Инкуб…“"],
        "Това е инкубационният период."),
      C("Как се предава лаймската болест?", ["по въздуха", "чрез ухапване от кърлеж", "чрез ръкостискане", "с мляко"], 1,
        ["Причинителят е бактерия, която живее в паякообразно.", "След разходка в гората прегледай кожата."],
        "Лаймската болест се предава чрез ухапване от кърлеж."),
      M("Кои навици пазят от заразни болести?", ["миене на ръцете", "кашляне в лакътя", "обща четка за зъби", "ваксини", "недопечено месо"], [0, 1, 3],
        ["Личните вещи не се делят.", "Три отговора са верни."],
        "Миенето на ръцете, кашлянето в лакътя и ваксините пазят."),
      C("Кога се пие антибиотик?", ["при всяка настинка", "само ако е предписан от лекар", "за профилактика всеки ден", "когато боли глава"], 1,
        ["Антибиотикът не действа на вирусите.", "Ненужната употреба прави бактериите устойчиви."],
        "Антибиотик се пие само по лекарско предписание."),
      M("Кои болести се предават с храна или вода?", ["салмонелоза", "хепатит A", "грип", "варицела"], [0, 1],
        ["Грипът и варицелата са въздушно-капкови.", "Две от тях са чревни."],
        "Салмонелозата и хепатит A се предават с храна и вода."),
      C("Как се предава хепатит B?", ["по въздуха", "с ръкостискане", "с храна", "чрез кръв"], 3,
        ["Хепатит A се предава с храна и вода.", "Хепатит B — по друг път."],
        "Хепатит B се предава чрез кръв."),
      C("Може ли човек да заразява в инкубационния период?", ["да, може", "не, никога", "само ако е ваксиниран", "само зиме"], 0,
        ["Тогава още няма признаци.", "Микробите вече са в тялото."],
        "Да. Човекът може да заразява още преди да има признаци."),
      C("Срещу кои болести действа антибиотикът?", ["вирусните", "бактериалните", "всички", "счупванията"], 1,
        ["Антибиотикът убива определен вид микроби.", "Не действа на вирусите."],
        "Антибиотикът действа само срещу бактерии."),
      M("Кои микроорганизми причиняват заразни болести? Избери всички.", ["бактерии", "вируси", "гъбички", "витамини"], [0, 1, 2],
        ["Витамините са полезни вещества.", "Причинителите са живи или вируси."],
        "Заразни болести причиняват бактерии, вируси, гъбички и паразити.")
    ]
  });

  add({
    id: "biology.g8.reproduction",
    lesson: [
      { type: "text", html: "<p>Половите жлези образуват половите клетки и половите хормони. При мъжа <b>тестисите</b> образуват <b>сперматозоиди</b>. При жената <b>яйчниците</b> образуват <b>яйцеклетки</b>.</p>" },
      { type: "text", html: "<p><b>Оплождането</b> е сливането на сперматозоид с яйцеклетка — получава се <b>зигота</b>. Тя се дели и зародишът се развива в <b>матката</b>. Той се храни чрез <b>плацентата</b> и пъпната връв. Бременността трае около 9 месеца (около 40 седмици).</p>" },
      { type: "text", html: "<p><b>Пубертетът</b> (около 10–16 години) е време на бързи промени: растеж, промени в гласа и тялото, нови чувства. Започва при различни хора в различно време — това е нормално. Важни са личната хигиена, сънят и разговорът с родител или лекар.</p>" }
    ],
    exercises: [
      C("Кои жлези образуват яйцеклетки?", ["тестисите", "яйчниците", "хипофизата", "щитовидната жлеза"], 1,
        ["Името им го подсказва.", "Те са женските полови жлези."],
        "Яйцеклетките се образуват в яйчниците."),
      T("Как се нарича клетката, която се получава при сливането на сперматозоид и яйцеклетка?", ["зигота", "зиготата"],
        ["От нея започва развитието на нов организъм.", "Думата започва със „зиг…“."],
        "Това е зиготата."),
      C("Чрез кой орган зародишът получава храна и кислород от майката?", ["плацентата", "яйчника", "черния дроб", "белите дробове"], 0,
        ["Той се образува в матката по време на бременността.", "Свързан е със зародиша с пъпната връв."],
        "Зародишът се храни чрез плацентата."),
      N("Около колко месеца трае бременността при човека?", 9,
        ["Около 40 седмици.", "40 седмици са около … месеца."],
        "Бременността трае около 9 месеца.", "месеца"),
      C("В кой орган се развива зародишът?", ["в яйчника", "в матката", "в стомаха", "в маточната тръба"], 1,
        ["Оплождането става в маточната тръба, но развитието — другаде.", "Органът расте заедно със зародиша."],
        "Зародишът се развива в матката."),
      C("Пубертетът започва при различни деца на различна възраст. Това:", ["е нормално", "е болест", "показва, че нещо не е наред", "става само при момчетата"], 0,
        ["Тялото на всеки човек има свое темпо.", "Обичайно е между 10 и 16 години."],
        "Нормално е пубертетът да започне в различно време при различните хора."),
      C("Какво образуват тестисите?", ["яйцеклетки", "сперматозоиди", "инсулин", "кръвни клетки"], 1,
        ["Те са мъжките полови жлези.", "Образуват мъжки полови клетки."],
        "Тестисите образуват сперматозоиди."),
      N("Около колко седмици трае бременността?", 40,
        ["Тя е около 9 месеца.", "Месецът е около 4 седмици и половина."],
        "Бременността трае около 40 седмици."),
      C("Какво е оплождането?", ["делене на зиготата", "раждане", "сливане на сперматозоид с яйцеклетка", "растеж в пубертета"], 2,
        ["Получава се зигота.", "Сливат се две полови клетки."],
        "Оплождането е сливането на сперматозоид с яйцеклетка."),
      M("Кое е важно в пубертета? Избери всички.", ["лична хигиена", "достатъчно сън", "разговор с родител или лекар", "да не се къпеш"], [0, 1, 2],
        ["Тялото се променя бързо.", "Едното не е добър съвет."],
        "Важни са хигиената, сънят и разговорът с близък възрастен или лекар.")
    ]
  });

  /* =================== 9. КЛАС: КЛЕТКАТА =================== */

  add({
    id: "biology.g9.elements",
    lesson: [
      { type: "text", html: "<p>Около 98% от масата на клетката са четири елемента — <b>въглерод (C), водород (H), кислород (O) и азот (N)</b>. Те изграждат органичните вещества. Нужни са и други елементи, понякога в много малки количества:</p><ul><li><b>Ca</b> — калциевите соли дават твърдост на костите и зъбите;</li><li><b>Fe</b> — в хемоглобина, който пренася кислород;</li><li><b>Mg</b> — в хлорофила;</li><li><b>I</b> — в хормоните на щитовидната жлеза;</li><li><b>P</b> — в ДНК, РНК и АТФ.</li></ul>" },
      { type: "text", html: "<p><b>Водата</b> е 60–80% от масата на клетката. Тя е <b>разтворител</b> — в нея стават реакциите; пренася веществата; участва в реакции (например фотосинтезата); бавно се нагрява и изстива и така пази температурата стабилна.</p>" },
      { type: "tip", html: "<p>Веществата, които се разтварят във вода (захар, сол), са <b>хидрофилни</b>. Тези, които не се разтварят (мазнини), са <b>хидрофобни</b>.</p>" }
    ],
    exercises: [
      M("Кои четири елемента са около 98% от масата на клетката?", ["въглерод", "водород", "кислород", "азот", "желязо", "злато"], [0, 1, 2, 3],
        ["Те изграждат органичните вещества.", "Желязото е нужно, но в малко количество."],
        "C, H, O и N са около 98% от масата на клетката."),
      C("В състава на кое вещество е желязото (Fe)?", ["хлорофила", "хемоглобина", "инсулина", "нишестето"], 1,
        ["Това вещество пренася кислород.", "То е в еритроцитите."],
        "Желязото е в хемоглобина."),
      C("Кой елемент е в центъра на молекулата на хлорофила?", ["желязото", "йодът", "магнезият", "калцият"], 2,
        ["Без него листата пожълтяват.", "Символът му е Mg."],
        "В хлорофила има магнезий (Mg)."),
      C("Защо водата е важна за клетката?", ["в нея се разтварят веществата и стават реакциите", "дава твърдост на клетката", "носи наследствената информация", "е главният източник на енергия"], 0,
        ["Тя е най-разпространеното вещество в клетката.", "Мисли за разтвор."],
        "Водата е разтворител — в нея стават реакциите и се пренасят веществата."),
      T("Как се наричат веществата, които НЕ се разтварят във вода (например мазнините)?", ["хидрофобни", "хидрофобно", "хидрофобните"],
        ["„Хидро“ е вода, „фоб“ е страх.", "Обратното е „хидрофилни“."],
        "Те са хидрофобни."),
      C("Около колко процента от масата на клетката е водата?", ["5–10%", "20–30%", "60–80%", "95–99%"], 2,
        ["Водата е най-много от всички вещества в клетката.", "Повече от половината, но не почти всичко."],
        "Водата е около 60–80% от масата на клетката.")
    ],
    generator: "bioElement"
  });

  var ELEMENTS = [
    ["Fe", "желязо", "в състава на хемоглобина, който пренася кислород"],
    ["Mg", "магнезий", "в състава на хлорофила"],
    ["I", "йод", "в хормоните на щитовидната жлеза"],
    ["Ca", "калций", "в солите, които дават твърдост на костите и зъбите"],
    ["N", "азот", "във всички аминокиселини и белтъци"]
  ];
  G("bioElement", function (rng) {
    var e = pick(rng, ELEMENTS), k = ri(rng, 0, 1), others = ELEMENTS.filter(function (x) { return x !== e; });
    if (k === 0) {
      var o = shuffle(rng, [e].concat(shuffle(rng, others).slice(0, 3)));
      return { type: "choice", prompt: "Кой елемент е " + e[2] + "?", choices: o.map(function (x) { return x[1] + " (" + x[0] + ")"; }), answer: o.indexOf(e),
        hints: ["Спомни си таблицата от урока.", "Символът му е " + e[0] + "."],
        explanation: e[1].charAt(0).toUpperCase() + e[1].slice(1) + " (" + e[0] + ") е " + e[2] + "." };
    }
    var o2 = shuffle(rng, [e].concat(shuffle(rng, others).slice(0, 3)));
    return { type: "choice", prompt: "Каква е ролята на елемента " + e[1] + " (" + e[0] + ") в живите организми?", choices: o2.map(function (x) { return x[2]; }), answer: o2.indexOf(e),
      hints: ["Спомни си таблицата от урока.", "Мисли къде в тялото или в растението е този елемент."],
      explanation: e[1].charAt(0).toUpperCase() + e[1].slice(1) + " (" + e[0] + ") е " + e[2] + "." };
  });

  add({
    id: "biology.g9.carbohydrates-lipids",
    lesson: [
      { type: "text", html: "<p><b>Въглехидрати</b>:</p><ul><li><b>монозахариди</b> — глюкоза, фруктоза, рибоза, дезоксирибоза;</li><li><b>дизахариди</b> — захароза (обикновената захар), лактоза (млечната захар);</li><li><b>полизахариди</b> — нишесте (запас при растенията), <b>гликоген</b> (запас при животните и гъбите), <b>целулоза</b> (клетъчната стена на растенията).</li></ul><p>Главната им роля е <b>енергийна</b>, а също строителна и запасяваща.</p>" },
      { type: "text", html: "<p><b>Липидите</b> не се разтварят във вода. Мазнините са от глицерол и мастни киселини. Те са запас от енергия: 1 g мазнина дава около <b>два пъти повече</b> енергия от 1 g въглехидрати. <b>Фосфолипидите</b> изграждат клетъчните мембрани. Към липидите са и восъците и стероидите (холестерол, някои хормони).</p>" }
    ],
    exercises: [
      C("Кой полизахарид е запасно вещество при животните?", ["нишестето", "целулозата", "гликогенът", "глюкозата"], 2,
        ["Трупа се в черния дроб и мускулите.", "Растенията пазят нишесте, а животните — …"],
        "При животните запасният полизахарид е гликогенът."),
      C("От какво е изградена клетъчната стена на растенията?", ["от хитин", "от целулоза", "от гликоген", "от мазнини"], 1,
        ["Хитинът е при гъбите.", "От нея се прави хартия."],
        "Клетъчната стена на растенията е от целулоза."),
      M("Кои вещества са монозахариди?", ["глюкоза", "захароза", "фруктоза", "нишесте", "рибоза"], [0, 2, 4],
        ["Захарозата е от две молекули, нишестето — от много.", "„Моно“ значи едно."],
        "Глюкозата, фруктозата и рибозата са монозахариди."),
      N("Около колко пъти повече енергия дава 1 g мазнина от 1 g въглехидрати?", 2,
        ["Мазнините са по-богат запас.", "Около 9 kcal срещу около 4 kcal на грам."],
        "1 g мазнина дава около 2 пъти повече енергия.", "пъти", 0.3),
      T("Кои липиди изграждат клетъчната мембрана?", ["фосфолипиди", "фосфолипидите", "фосфолипид"],
        ["Те съдържат фосфор.", "„Фосфо-липиди“."],
        "Мембраната е изградена от фосфолипиди."),
      C("Как се отнасят липидите към водата?", ["разтварят се лесно", "не се разтварят (хидрофобни са)", "превръщат се във вода", "изпаряват се"], 1,
        ["Сипи олио във вода — какво става?", "Олиото изплува отгоре."],
        "Липидите са хидрофобни — не се разтварят във вода."),
      C("Към коя група въглехидрати е захарозата?", ["монозахариди", "полизахариди", "дизахариди", "липиди"], 2,
        ["Тя е обикновената захар.", "Изградена е от две прости захари."],
        "Захарозата е дизахарид."),
      C("Кой полизахарид е запасно вещество при растенията?", ["гликогенът", "целулозата", "лактозата", "нишестето"], 3,
        ["Има много в картофите и житото.", "Йодът го оцветява в синьо."],
        "Запасното вещество при растенията е нишестето."),
      C("Как се нарича млечната захар?", ["лактоза", "захароза", "фруктоза", "рибоза"], 0,
        ["„Лакто“ значи мляко.", "Тя е дизахарид."],
        "Млечната захар е лактоза."),
      M("Кои вещества са липиди? Избери всички.", ["мазнини", "восъци", "холестерол", "нишесте"], [0, 1, 2],
        ["Липидите не се разтварят във вода.", "Нишестето е въглехидрат."],
        "Мазнините, восъците и холестеролът (стероид) са липиди.")
    ]
  });

  add({
    id: "biology.g9.proteins",
    lesson: [
      { type: "text", html: "<p><b>Белтъците</b> са изградени от <b>аминокиселини</b> — в живите организми има 20 вида. Те се свързват с <b>пептидни връзки</b> в дълги вериги. При свързването на всеки две аминокиселини се отделя молекула вода.</p>" },
      { type: "text", html: "<p>Структури: <b>първична</b> — редът на аминокиселините; <b>вторична</b> — спирала; <b>третична</b> — кълбо; <b>четвъртична</b> — няколко вериги заедно (хемоглобин). При висока температура или киселина структурата се разрушава — <b>денатурация</b> (както белтъкът на свареното яйце).</p>" },
      { type: "text", html: "<p>Роли: строителна (колаген, кератин), транспортна (хемоглобин), защитна (антитела), двигателна (актин, миозин), регулаторна (инсулин) и <b>каталитична</b>. <b>Ензимите</b> са белтъци, които ускоряват реакциите. Всеки ензим действа само на свое вещество — „като ключ за ключалка“. Пример: амилазата в слюнката разгражда нишестето.</p>" }
    ],
    exercises: [
      N("Колко вида аминокиселини изграждат белтъците в живите организми?", 20,
        ["Числото е между 10 и 30.", "Двадесет."],
        "Белтъците са изградени от 20 вида аминокиселини.", "вида"),
      N("Белтък е от 100 аминокиселини в една верига. Колко пептидни връзки има?", 99,
        ["Между всеки две съседни аминокиселини има една връзка.", "При n аминокиселини връзките са n − 1."],
        "100 − 1 = 99 пептидни връзки.", "връзки"),
      C("Какво е денатурация?", ["разрушаване на структурата на белтъка", "образуване на нов белтък", "делене на клетката", "разтваряне на мазнини"], 0,
        ["Става при варене на яйце.", "Белтъкът губи формата си и не може да работи."],
        "Денатурацията е разрушаване на структурата на белтъка."),
      C("Какво правят ензимите?", ["носят наследствената информация", "ускоряват химичните реакции в клетката", "дават енергия при изгаряне", "изграждат клетъчната стена"], 1,
        ["Те са биологични катализатори.", "Без тях реакциите биха били много бавни."],
        "Ензимите ускоряват реакциите в клетката."),
      M("Кои вещества са белтъци?", ["хемоглобин", "инсулин", "нишесте", "антитела", "холестерол"], [0, 1, 3],
        ["Нишестето е въглехидрат, холестеролът — липид.", "Три отговора са верни."],
        "Хемоглобинът, инсулинът и антителата са белтъци."),
      T("Как се нарича връзката между две аминокиселини в белтъка?", ["пептидна", "пептидна връзка", "пептидната"],
        ["Белтъците се наричат още полипептиди.", "Думата започва с „пеп…“."],
        "Това е пептидната връзка."),
      C("Кой ензим в слюнката разгражда нишестето?", ["пепсин", "амилаза", "инсулин", "хемоглобин"], 1,
        ["Нишестето на латински е amylum.", "Пепсинът е в стомаха и разгражда белтъци."],
        "Амилазата разгражда нишестето.")
    ],
    generator: "bioPeptide"
  });

  G("bioPeptide", function (rng) {
    var k = ri(rng, 0, 2);
    if (k === 0) {
      var n = ri(rng, 3, 300);
      return num("Белтъчна верига е от " + n + " аминокиселини. Колко пептидни връзки има в нея?", n - 1,
        ["Между всеки две съседни аминокиселини има една връзка.", "Връзки = " + n + " − 1."], n + " − 1 = " + (n - 1) + " пептидни връзки.", "връзки");
    }
    if (k === 1) {
      var m = ri(rng, 3, 300);
      return num("Свързват се " + m + " аминокиселини в една верига. Колко молекули вода се отделят?", m - 1,
        ["При всяка пептидна връзка се отделя една молекула вода.", "Връзките са " + m + " − 1."], "Връзките са " + (m - 1) + ", значи и водните молекули са " + (m - 1) + ".", "молекули");
    }
    var L = ri(rng, 2, 3), v = Math.pow(20, L);
    return num("Колко различни вериги от " + L + " аминокиселини могат да се получат, ако има 20 вида аминокиселини (може да се повтарят)?", v,
      ["За всяко място има 20 възможности.", "Брой = 20" + (L === 2 ? " · 20" : " · 20 · 20") + "."], "20<sup>" + L + "</sup> = " + th(v) + " различни вериги.", "вериги");
  });

  add({
    id: "biology.g9.rna-atp",
    lesson: [
      { type: "text", html: "<table><tr><th></th><th>ДНК</th><th>РНК</th></tr><tr><td>Захар</td><td>дезоксирибоза</td><td>рибоза</td></tr><tr><td>Бази</td><td>А, Т, Г, Ц</td><td>А, <b>У</b>, Г, Ц</td></tr><tr><td>Вериги</td><td>две</td><td>една</td></tr><tr><td>Роля</td><td>пази информацията</td><td>участва в синтеза на белтък</td></tr></table><p>Видове РНК: <b>иРНК</b> (информационна — носи копие на гена), <b>тРНК</b> (транспортна — носи аминокиселини), <b>рРНК</b> (рибозомна — изгражда рибозомите).</p>" },
      { type: "text", html: "<p><b>АТФ</b> (аденозинтрифосфат) е от аденин, рибоза и <b>три</b> фосфатни остатъка. Когато се откъсне един фосфат, се отделя енергия: АТФ → АДФ + фосфат + енергия. Затова АТФ е „енергийната валута“ на клетката.</p>" }
    ],
    exercises: [
      C("Коя база има в РНК вместо тимин?", ["аденин", "гуанин", "урацил", "цитозин"], 2,
        ["Тя се означава с У.", "В ДНК е Т, а в РНК — …"],
        "В РНК вместо тимин (Т) има урацил (У)."),
      C("Коя захар има в РНК?", ["глюкоза", "рибоза", "дезоксирибоза", "захароза"], 1,
        ["Името на РНК идва от нея.", "РНК = рибонуклеинова киселина."],
        "В РНК има рибоза."),
      N("Колко фосфатни остатъка има в една молекула АТФ?", 3,
        ["Името казва: аденозин-три-фосфат.", "„Три“."],
        "АТФ има 3 фосфатни остатъка.", "остатъка"),
      C("Кой вид РНК носи аминокиселините до рибозомите?", ["иРНК", "тРНК", "рРНК"], 1,
        ["„т“ е от „транспортна“.", "Тя пренася."],
        "Транспортната РНК (тРНК) носи аминокиселините."),
      M("Кои твърдения за ДНК и РНК са верни?", ["ДНК е от две вериги.", "РНК е от една верига.", "И двете съдържат тимин.", "ДНК съдържа дезоксирибоза."], [0, 1, 3],
        ["РНК няма тимин.", "Три отговора са верни."],
        "ДНК е двуверижна с дезоксирибоза; РНК е едноверижна с рибоза и урацил."),
      T("Как се нарича веществото, което се получава от АТФ, когато се откъсне един фосфат? (съкращение)", ["АДФ", "ADP", "аденозиндифосфат"],
        ["Остават два фосфата.", "„Ди“ значи две: А…Ф."],
        "Получава се АДФ (аденозиндифосфат)."),
      C("Кой вид РНК носи копие на гена до рибозомите?", ["тРНК", "рРНК", "иРНК"], 2,
        ["Тя носи информацията.", "„и“ идва от „информационна“."],
        "Информационната РНК (иРНК) носи копие на гена."),
      C("Какво изгражда рРНК?", ["ядрото", "мембраната", "рибозомите", "митохондриите"], 2,
        ["Името ѝ е рибозомна РНК.", "Там се синтезира белтъкът."],
        "Рибозомната РНК изгражда рибозомите."),
      C("Какво се отделя, когато от АТФ се откъсне един фосфат?", ["кислород", "глюкоза", "ДНК", "енергия"], 3,
        ["АТФ → АДФ + фосфат + …", "Затова АТФ е „валута“."],
        "При откъсване на фосфат се отделя енергия."),
      C("Защо АТФ се нарича „енергийната валута“ на клетката?", ["пренася и дава енергия за работата на клетката", "пази наследствената информация", "изгражда мембраната", "прави фотосинтеза"], 0,
        ["Валутата е пари, с които плащаме.", "С какво „плаща“ клетката за работата си?"],
        "АТФ пренася енергия и я дава, когато клетката работи.")
    ]
  });

  add({
    id: "biology.g9.prokaryotes-eukaryotes",
    lesson: [
      { type: "text", html: "<table><tr><th></th><th>Прокариотна клетка</th><th>Еукариотна клетка</th></tr><tr><td>Ядро</td><td>няма; ДНК е кръгова, в цитоплазмата</td><td>има ядро с ядрена обвивка</td></tr><tr><td>Органели с мембрана</td><td>няма</td><td>митохондрии, ЕПМ, апарат на Голджи и др.</td></tr><tr><td>Рибозоми</td><td>има (по-малки)</td><td>има</td></tr><tr><td>Размер</td><td>1–10 µm</td><td>10–100 µm</td></tr><tr><td>Организми</td><td>бактерии</td><td>протисти, гъби, растения, животни</td></tr></table>" },
      { type: "tip", html: "<p>„Про“ значи „преди“, „еу“ значи „истински“, а „карион“ — „ядро“. Прокариотите са клетки „преди ядрото“.</p>" }
    ],
    exercises: [
      C("Кои организми са прокариоти?", ["гъбите", "бактериите", "растенията", "животните"], 1,
        ["Клетките им нямат ядро.", "Те са най-малките клетки."],
        "Бактериите са прокариоти."),
      C("Какво има и в прокариотната, и в еукариотната клетка?", ["ядро", "митохондрии", "рибозоми", "апарат на Голджи"], 2,
        ["Синтезът на белтък става във всички клетки.", "Тази органела няма мембрана."],
        "Рибозоми има и в двата вида клетки."),
      M("Кои организми са еукариоти?", ["амеба", "печурка", "млечнокисела бактерия", "дъб", "човек"], [0, 1, 3, 4],
        ["Само един от изброените е без ядро.", "Бактерията е прокариот."],
        "Амебата, печурката, дъбът и човекът са еукариоти."),
      C("Каква е формата на ДНК при бактериите?", ["линейна в ядрото", "кръгова, в цитоплазмата", "в митохондриите само", "нямат ДНК"], 1,
        ["Ядро нямат.", "Молекулата е затворена в пръстен."],
        "ДНК на бактериите е кръгова и е в цитоплазмата."),
      T("Как се наричат организмите, чиито клетки имат ядро?", ["еукариоти", "еукариотите", "еукариот"],
        ["„Еу“ значи „истински“.", "Обратното на прокариоти."],
        "Те са еукариоти."),
      N("Колко пъти най-голямата прокариотна клетка (10 µm) е по-малка от еукариотна с размер 100 µm?", 10,
        ["Раздели 100 на 10.", "100 : 10 = ?"],
        "100 : 10 = 10 пъти.", "пъти"),
      C("Какво значи думата „карион“?", ["клетка", "ядро", "преди", "истински"], 1,
        ["„Про“ значи „преди“, „еу“ — „истински“.", "Остава третата част."],
        "„Карион“ значи ядро."),
      C("Какво НЯМА прокариотната клетка?", ["рибозоми", "цитоплазма", "митохондрии", "мембрана"], 2,
        ["Тя няма органели с мембрана.", "Рибозомите нямат мембрана."],
        "Прокариотите нямат митохондрии и други органели с мембрана."),
      C("Какъв е размерът на прокариотната клетка?", ["10–100 µm", "1–10 mm", "около 1 m", "1–10 µm"], 3,
        ["Тя е по-малка от еукариотната.", "Еукариотната е 10–100 µm."],
        "Прокариотната клетка е 1–10 µm."),
      M("Какво има в еукариотната клетка? Избери всички.", ["ядро с ядрена обвивка", "митохондрии", "рибозоми", "кръгова ДНК в цитоплазмата вместо ядро"], [0, 1, 2],
        ["Еукариот значи „с истинско ядро“.", "Кръговата ДНК без ядро е при бактериите."],
        "Еукариотната клетка има ядро, митохондрии и рибозоми.")
    ]
  });

  add({
    id: "biology.g9.membrane",
    lesson: [
      { type: "text", html: "<p>Клетъчната мембрана е от <b>двоен слой фосфолипиди</b> с вградени <b>белтъци</b>. Тя е <b>полупропусклива</b>: пропуска едни вещества и спира други.</p>" },
      { type: "text", html: "<ul><li><b>Дифузия</b> — веществото минава от място с висока към място с ниска концентрация, без разход на енергия.</li><li><b>Осмоза</b> — дифузия на вода през полупропусклива мембрана към по-концентрирания разтвор.</li><li><b>Активен транспорт</b> — срещу концентрацията, с енергия от АТФ (с белтъци-помпи).</li><li><b>Фагоцитоза</b> — клетката поглъща твърда частица; <b>пиноцитоза</b> — поглъща капка течност.</li></ul>" },
      { type: "example", html: "<p>Еритроцит в дестилирана вода поема вода и се пука. В много солен разтвор губи вода и се сбръчква. Растителната клетка в солен разтвор губи вода и цитоплазмата се отделя от стената — <b>плазмолиза</b>.</p>" }
    ],
    exercises: [
      C("От какво е изградена основата на клетъчната мембрана?", ["от двоен слой фосфолипиди", "от целулоза", "от нишесте", "от ДНК"], 0,
        ["Тези липиди съдържат фосфор.", "Слоевете са два."],
        "Мембраната е двоен слой фосфолипиди с белтъци."),
      C("Кой вид пренасяне става срещу концентрацията и изисква енергия?", ["дифузия", "осмоза", "активен транспорт", "изпарение"], 2,
        ["Дифузията и осмозата не харчат енергия.", "Енергията идва от АТФ."],
        "Активният транспорт става срещу концентрацията с енергия от АТФ."),
      T("Как се нарича преминаването на вода през полупропусклива мембрана?", ["осмоза", "осмозата"],
        ["Това е вид дифузия, но само на вода.", "Думата започва с „ос…“."],
        "Това е осмоза."),
      C("Какво става с еритроцит в дестилирана вода?", ["сбръчква се", "поема вода и се пука", "не се променя", "дели се"], 1,
        ["В клетката има соли, а в дестилираната вода — не.", "Водата отива там, където е по-концентрирано."],
        "Водата влиза в клетката, тя набъбва и се пука."),
      C("Как се нарича поглъщането на твърда частица от клетката?", ["пиноцитоза", "фагоцитоза", "осмоза", "дифузия"], 1,
        ["Така белите кръвни клетки поглъщат бактерии.", "„Фаго“ значи „ям“."],
        "Това е фагоцитоза."),
      M("Кои видове пренасяне НЕ изискват енергия от клетката?", ["дифузия", "осмоза", "активен транспорт"], [0, 1],
        ["И двете стават от висока към ниска концентрация.", "Само единият вид харчи АТФ."],
        "Дифузията и осмозата са пасивни — без разход на енергия."),
      C("Какво значи, че мембраната е полупропусклива?", ["пропуска едни вещества и спира други", "пропуска всичко", "не пропуска нищо", "пропуска само светлина"], 0,
        ["„Полу“ значи „наполовина“.", "Тя избира."],
        "Полупропусклива значи, че пропуска едни вещества, а други — не."),
      C("Какво става с еритроцит в много солен разтвор?", ["пука се", "губи вода и се сбръчква", "не се променя", "дели се"], 1,
        ["Водата отива към по-концентрирания разтвор.", "Кое е по-концентрирано — клетката или солта?"],
        "Водата излиза от клетката и еритроцитът се сбръчква."),
      T("Как се нарича отделянето на цитоплазмата от стената на растителна клетка в солен разтвор? (1 дума)", ["плазмолиза", "плазмолизата"],
        ["Клетката губи вода.", "Думата започва с „плазмо…“."],
        "Това е плазмолиза."),
      C("Накъде минава веществото при дифузия?", ["от по-ниска към по-висока", "само в клетката", "от по-висока към по-ниска концентрация", "само навън"], 2,
        ["Капка мастило във вода се разнася сама.", "Не е нужна енергия."],
        "При дифузия веществото минава от по-висока към по-ниска концентрация.")
    ]
  });

  add({
    id: "biology.g9.photosynthesis",
    lesson: [
      { type: "text", html: "<p>Фотосинтезата става в <b>хлоропластите</b>:</p><p>6CO<sub>2</sub> + 6H<sub>2</sub>O → C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + 6O<sub>2</sub> (светлина, хлорофил)</p>" },
      { type: "text", html: "<ul><li><b>Светлинна фаза</b> (в тилакоидите): хлорофилът поглъща светлина; водата се разгражда (<b>фотолиза</b>) и се отделя <b>кислород</b>; образуват се АТФ и НАДФ·H.</li><li><b>Тъмнинна фаза</b> (в стромата): с енергията на АТФ и НАДФ·H въглеродният диоксид се свързва и се получава <b>глюкоза</b>. Светлина не е нужна пряко.</li></ul>" },
      { type: "tip", html: "<p>Кислородът, който дишаме, идва от <b>водата</b>, а не от въглеродния диоксид. Фотосинтезата зависи от светлината, количеството CO<sub>2</sub> и температурата.</p>" }
    ],
    exercises: [
      C("В коя фаза на фотосинтезата се отделя кислород?", ["в светлинната", "в тъмнинната", "и в двете поравно", "в нито една"], 0,
        ["Кислородът се получава при разграждане на водата.", "Водата се разгражда със светлина."],
        "Кислородът се отделя в светлинната фаза."),
      C("От кое вещество идва отделеният при фотосинтезата кислород?", ["от въглеродния диоксид", "от водата", "от глюкозата", "от хлорофила"], 1,
        ["Процесът се нарича фотолиза.", "„Фото“ — светлина, „лиза“ — разграждане на …"],
        "Кислородът идва от водата."),
      C("Какво се получава в тъмнинната фаза?", ["кислород", "глюкоза", "вода", "светлина"], 1,
        ["Там въглеродният диоксид се свързва.", "Това е органичното вещество."],
        "В тъмнинната фаза се образува глюкоза."),
      N("Колко молекули CO<sub>2</sub> са нужни за една молекула глюкоза?", 6,
        ["Виж уравнението в урока.", "Глюкозата има 6 въглеродни атома."],
        "Нужни са 6 молекули CO<sub>2</sub>.", "молекули"),
      T("Как се нарича разграждането на водата от светлината?", ["фотолиза", "фотолизата"],
        ["„Фото“ — светлина.", "„…лиза“ — разграждане."],
        "Това е фотолиза."),
      M("От кои фактори зависи скоростта на фотосинтезата?", ["светлината", "количеството CO<sub>2</sub>", "температурата", "цвета на саксията"], [0, 1, 2],
        ["Саксията няма значение.", "Три отговора са верни."],
        "Фотосинтезата зависи от светлината, CO<sub>2</sub> и температурата."),
      C("Къде протича светлинната фаза?", ["в стромата", "в ядрото", "в митохондриите", "в тилакоидите"], 3,
        ["Там е хлорофилът.", "Това са мембранни торбички в хлоропласта."],
        "Светлинната фаза протича в тилакоидите."),
      C("Къде протича тъмнинната фаза?", ["в стромата", "в тилакоидите", "в ядрото", "в клетъчната стена"], 0,
        ["Това е течната част на хлоропласта.", "Там се свързва CO<sub>2</sub>."],
        "Тъмнинната фаза протича в стромата."),
      N("Колко молекули O<sub>2</sub> се отделят при образуването на една молекула глюкоза?", 6,
        ["6CO<sub>2</sub> + 6H<sub>2</sub>O → C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + ?O<sub>2</sub>", "Виж коефициента пред O<sub>2</sub>."],
        "Отделят се 6 молекули O<sub>2</sub>."),
      M("Какво се образува в светлинната фаза? Избери всички.", ["АТФ", "НАДФ·H", "кислород", "глюкоза"], [0, 1, 2],
        ["Глюкозата е от другата фаза.", "Светлинната фаза дава енергия и отделя газ."],
        "В светлинната фаза се образуват АТФ, НАДФ·H и кислород.")
    ]
  });

  add({
    id: "biology.g9.respiration",
    lesson: [
      { type: "text", html: "<p><b>Клетъчното дишане</b> разгражда глюкозата и запасява енергията в АТФ.</p><ul><li><b>Безкислороден етап (гликолиза)</b> — в цитоплазмата; от 1 глюкоза се получават <b>2 АТФ</b>.</li><li><b>Кислороден етап</b> — в <b>митохондриите</b>; получават се още 36 АТФ, въглероден диоксид и вода.</li></ul><p>Общо: C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + 6O<sub>2</sub> → 6CO<sub>2</sub> + 6H<sub>2</sub>O + <b>38 АТФ</b>.</p><p>38 е най-големият възможен брой, както го смятат в учебниците. В живите клетки измерват по-малко: около 30–32.</p>" },
      { type: "text", html: "<p>Без кислород клетките разграждат глюкозата само до края на гликолизата — това е <b>ферментация</b> (2 АТФ). Млечнокисела ферментация: в уморените мускули и при киселото мляко. Спиртна ферментация: при дрождите — получават се спирт и CO<sub>2</sub>.</p>" }
    ],
    exercises: [
      N("Колко АТФ най-много (по сметката от урока) се получават от 1 молекула глюкоза при кислородно разграждане?", 38,
        ["2 АТФ от гликолизата + 36 АТФ в митохондриите.", "2 + 36 = ?"],
        "2 + 36 = 38 АТФ.", "АТФ"),
      C("Къде става кислородният етап на дишането?", ["в хлоропластите", "в митохондриите", "в рибозомите", "в ядрото"], 1,
        ["Наричат ги „енергийните централи“ на клетката.", "Не са хлоропластите — там е фотосинтезата."],
        "Кислородният етап е в митохондриите."),
      C("Какво получават дрождите при спиртна ферментация?", ["мляко и кислород", "спирт и въглероден диоксид", "глюкоза и вода", "нишесте"], 1,
        ["Газът кара тестото да бухва.", "Другият продукт е в името."],
        "Дрождите получават спирт и въглероден диоксид."),
      N("Колко АТФ дава 1 молекула глюкоза при ферментация?", 2,
        ["Ферментацията е само безкислородният етап.", "Колко АТФ дава гликолизата?"],
        "Ферментацията дава само 2 АТФ.", "АТФ"),
      T("Как се нарича безкислородният етап на разграждане на глюкозата?", ["гликолиза", "гликолизата"],
        ["„Глико“ — захар, „лиза“ — разграждане.", "Думата започва с „гли…“."],
        "Това е гликолизата."),
      M("Кои вещества се получават при кислородното разграждане на глюкозата?", ["въглероден диоксид", "вода", "АТФ", "кислород", "нишесте"], [0, 1, 2],
        ["Кислородът се използва, не се получава.", "Три отговора са верни."],
        "Получават се CO<sub>2</sub>, вода и АТФ.")
    ],
    generator: "bioAtp"
  });

  G("bioAtp", function (rng) {
    var n = ri(rng, 2, 12), k = ri(rng, 0, 3);
    var g = pl(n, "молекула глюкоза", "молекули глюкоза");
    if (k === 0) return num("Колко АТФ се получават при пълно (кислородно) разграждане на " + g + "?", 38 * n,
      ["От 1 глюкоза — 38 АТФ.", n + " · 38 = ?"], n + " · 38 = " + 38 * n + " АТФ.", "АТФ");
    if (k === 1) return num("Колко АТФ се получават при ферментация на " + g + "?", 2 * n,
      ["При ферментация от 1 глюкоза — само 2 АТФ.", n + " · 2 = ?"], n + " · 2 = " + 2 * n + " АТФ.", "АТФ");
    if (k === 2) return num("Колко молекули кислород са нужни за пълното разграждане на " + g + "?", 6 * n,
      ["C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + 6O<sub>2</sub> → … — за 1 глюкоза трябват 6 O<sub>2</sub>.", n + " · 6 = ?"], n + " · 6 = " + 6 * n + " молекули O<sub>2</sub>.", "молекули");
    var a = 38 * n;
    return num("Клетка е получила " + a + " АТФ само от кислородно разграждане на глюкоза. Колко молекули глюкоза е разградила?", n,
      ["От 1 глюкоза — 38 АТФ.", a + " : 38 = ?"], a + " : 38 = " + n + " молекули глюкоза.", "молекули");
  });

  add({
    id: "biology.g9.protein-synthesis",
    lesson: [
      { type: "text", html: "<p><b>Генетичният код</b>: всяка аминокиселина се кодира от <b>три</b> последователни нуклеотида — <b>триплет</b> (кодон). Кодоните са 64. Има един старт кодон (АУГ) и три стоп кодона. Кодът е еднакъв за почти всички организми.</p>" },
      { type: "text", html: "<ul><li><b>Транскрипция</b> (в ядрото): по едната верига на ДНК се строи иРНК. Двойки: А → У, Т → А, Г → Ц, Ц → Г.</li><li><b>Транслация</b> (на рибозомите): тРНК носят аминокиселините и ги нареждат по кодоните на иРНК.</li></ul>" },
      { type: "example", html: "<p>ДНК: Т А Ц Г Г А → иРНК: А У Г Ц Ц У. Това са 6 нуклеотида = 2 кодона = 2 аминокиселини.</p>" }
    ],
    exercises: [
      N("Колко нуклеотида кодират една аминокиселина?", 3,
        ["Те образуват триплет.", "„Три-плет“."],
        "Една аминокиселина се кодира от 3 нуклеотида.", "нуклеотида"),
      N("иРНК има 90 нуклеотида (без стоп кодон). Колко аминокиселини кодира?", 30,
        ["Всеки 3 нуклеотида — 1 аминокиселина.", "90 : 3 = ?"],
        "90 : 3 = 30 аминокиселини.", "аминокиселини"),
      C("Къде става транслацията?", ["в ядрото", "на рибозомите", "в митохондриите", "в мембраната"], 1,
        ["Там се свързват аминокиселините.", "Това са малки органели без мембрана."],
        "Транслацията става на рибозомите."),
      C("Коя база в иРНК се поставя срещу аденин (А) в ДНК?", ["тимин (Т)", "урацил (У)", "гуанин (Г)", "цитозин (Ц)"], 1,
        ["В РНК няма тимин.", "Вместо Т в РНК е У."],
        "Срещу А в ДНК в иРНК се поставя У."),
      T("Как се нарича преписването на информацията от ДНК в иРНК?", ["транскрипция", "транскрипцията"],
        ["То става в ядрото.", "Думата започва с „транс…“ и значи „преписване“."],
        "Това е транскрипцията."),
      N("Белтък е от 150 аминокиселини. Колко нуклеотида има в иРНК, която го кодира (без стоп кодона)?", 450,
        ["Всяка аминокиселина — 3 нуклеотида.", "150 · 3 = ?"],
        "150 · 3 = 450 нуклеотида.", "нуклеотида")
    ],
    generator: "bioCodons"
  });

  var RNA_OF = { "А": "У", "Т": "А", "Г": "Ц", "Ц": "Г" }, RNA_LAT = { "А": "A", "У": "U", "Г": "G", "Ц": "C" };
  G("bioCodons", function (rng) {
    var k = ri(rng, 0, 2);
    if (k === 0) {
      var aa = ri(rng, 10, 300), nt = 3 * aa;
      return num("иРНК има " + nt + " нуклеотида (без стоп кодона). Колко аминокиселини кодира?", aa,
        ["Всеки 3 нуклеотида (кодон) — 1 аминокиселина.", nt + " : 3 = ?"], nt + " : 3 = " + aa + " аминокиселини.", "аминокиселини");
    }
    if (k === 1) {
      var a2 = ri(rng, 10, 300);
      return num("Белтък е от " + a2 + " аминокиселини. Колко нуклеотида има в иРНК, която го кодира (без стоп кодона)?", 3 * a2,
        ["Всяка аминокиселина — 3 нуклеотида.", a2 + " · 3 = ?"], a2 + " · 3 = " + 3 * a2 + " нуклеотида.", "нуклеотида");
    }
    var bases = ["А", "Т", "Г", "Ц"], d = [], r = [];
    for (var i = 0; i < 6; i++) { var b = pick(rng, bases); d.push(b); r.push(RNA_OF[b]); }
    var lat = r.map(function (x) { return RNA_LAT[x]; });
    return { type: "text", prompt: "По веригата на ДНК " + d.join(" ") + " напиши иРНК, която се образува при транскрипция. Пиши буквите една след друга.",
      answer: [r.join(""), r.join(" "), r.join("-"), lat.join(""), lat.join(" "), lat.join("-")],
      hints: ["Двойки: А → У, Т → А, Г → Ц, Ц → Г.", "Първата буква е " + d[0] + " → " + r[0] + ", втората е " + d[1] + " → " + r[1] + ". Продължи така."],
      explanation: "ДНК: " + d.join(" ") + "<br>иРНК: " + r.join(" ") + "<br>Отговор: " + r.join("") + "." };
  });

  /* =================== 9.–10. КЛАС: ДОПЪЛНИТЕЛНИ УМЕНИЯ =================== */

  var ORGANELLES = [
    ["ядрото", "пази ДНК и управлява клетката"],
    ["митохондриите", "разграждат органични вещества с кислород и образуват АТФ"],
    ["хлоропластите", "извършват фотосинтеза"],
    ["рибозомите", "синтезират белтъци"],
    ["апаратът на Голджи", "опакова и изнася вещества от клетката"],
    ["лизозомите", "разграждат ненужни вещества и погълнати частици"],
    ["гладкият ЕПМ", "синтезира липиди"]
  ];
  add({
    id: "biology.g9.organelles",
    lesson: [
      { type: "text", html: "<table><tr><th>Органела</th><th>Задача</th></tr><tr><td>ядро (с ядърце)</td><td>пази ДНК, управлява клетката; в ядърцето се сглобяват рибозомите</td></tr><tr><td>митохондрии</td><td>клетъчно дишане, образуват АТФ</td></tr><tr><td>хлоропласти</td><td>фотосинтеза (само при растения и водорасли)</td></tr><tr><td>рибозоми</td><td>синтез на белтъци</td></tr><tr><td>ЕПМ (ендоплазмена мрежа)</td><td>грапав — с рибозоми, белтъци; гладък — липиди</td></tr><tr><td>апарат на Голджи</td><td>опакова и изнася вещества</td></tr><tr><td>лизозоми</td><td>разграждат вещества и погълнати частици</td></tr><tr><td>клетъчен център</td><td>участва в деленето (при животните)</td></tr></table>" },
      { type: "tip", html: "<p>Митохондриите и хлоропластите имат своя ДНК и рибозоми и се делят сами. Затова се смята, че произхождат от древни бактерии.</p>" }
    ],
    exercises: [
      C("Коя органела образува повечето АТФ в клетката?", ["рибозомата", "митохондрията", "лизозомата", "апаратът на Голджи"], 1,
        ["Там става кислородният етап на дишането.", "Наричат я „енергийната централа“."],
        "Митохондриите образуват повечето АТФ."),
      C("Къде се синтезират белтъците?", ["в лизозомите", "в рибозомите", "във вакуолата", "в хлоропластите"], 1,
        ["Тези органели нямат мембрана.", "Има ги и в бактериите."],
        "Белтъците се синтезират в рибозомите."),
      T("Коя органела опакова и изнася веществата от клетката? (апарат на …)", ["Голджи", "апарат на Голджи", "апаратът на Голджи"],
        ["Носи името на италиански учен.", "Апарат на …"],
        "Това е апаратът на Голджи."),
      M("Кои органели имат собствена ДНК?", ["митохондриите", "хлоропластите", "лизозомите", "рибозомите"], [0, 1],
        ["Те се делят сами в клетката.", "Двете енергийни органели."],
        "Митохондриите и хлоропластите имат собствена ДНК."),
      C("С какво се различава грапавият ЕПМ от гладкия?", ["по него има рибозоми", "той е в ядрото", "той съдържа хлорофил", "той няма мембрана"], 0,
        ["„Грапав“ е заради малки зрънца по него.", "Тези зрънца синтезират белтъци."],
        "По грапавия ЕПМ има рибозоми."),
      C("Коя органела разгражда погълнатите частици?", ["лизозомата", "ядрото", "хлоропластът", "клетъчният център"], 0,
        ["„Лизис“ значи разграждане.", "Съдържа ензими."],
        "Лизозомите разграждат погълнатите частици.")
    ],
    generator: "bioOrganelle"
  });

  G("bioOrganelle", function (rng) {
    var o = pick(rng, ORGANELLES), others = shuffle(rng, ORGANELLES.filter(function (x) { return x !== o; })).slice(0, 3), all = shuffle(rng, [o].concat(others));
    if (rng() < 0.5) {
      return { type: "choice", prompt: "Коя органела " + o[1] + "?", choices: all.map(function (x) { return x[0]; }), answer: all.indexOf(o),
        hints: ["Спомни си таблицата от урока.", "Мисли коя органела върши точно тази работа."],
        explanation: "Това е работа на органелата „" + o[0] + "“: " + o[1] + "." };
    }
    return { type: "choice", prompt: "Каква е задачата на органелата: <b>" + o[0] + "</b>?", choices: all.map(function (x) { return x[1]; }), answer: all.indexOf(o),
      hints: ["Спомни си таблицата от урока.", "Мисли къде става този процес в клетката."],
      explanation: "Задачата е: " + o[1] + "." };
  });

  add({
    id: "biology.g9.cell-cycle",
    lesson: [
      { type: "text", html: "<p><b>Клетъчният цикъл</b> е времето от едно делене до следващото. Той има <b>интерфаза</b> и <b>делене</b>.</p><p>В интерфазата клетката расте, образува органели и <b>удвоява ДНК</b>. Всяка хромозома става от две еднакви <b>хроматиди</b>.</p>" },
      { type: "text", html: "<p>Фазите на митозата:</p><ol><li><b>профаза</b> — хромозомите се спирализират и стават видими, ядрената обвивка изчезва;</li><li><b>метафаза</b> — хромозомите се подреждат в средата (в екваториалната равнина);</li><li><b>анафаза</b> — хроматидите се разделят към двата полюса;</li><li><b>телофаза</b> — образуват се две ядра, а после се разделя и цитоплазмата.</li></ol>" },
      { type: "tip", html: "<p>Ако клетките започнат да се делят без контрол, се образува тумор. Затова деленето е строго регулирано.</p>" }
    ],
    exercises: [
      C("В коя фаза на клетъчния цикъл се удвоява ДНК?", ["в профазата", "в интерфазата", "в анафазата", "в телофазата"], 1,
        ["Това става преди деленето.", "Най-дългата част на цикъла."],
        "ДНК се удвоява в интерфазата."),
      C("В коя фаза хромозомите се подреждат в средата на клетката?", ["в профазата", "в метафазата", "в анафазата", "в телофазата"], 1,
        ["„Мета“ — между, по средата.", "Втората фаза на митозата."],
        "В метафазата."),
      C("Какво става в анафазата?", ["хроматидите се разделят към полюсите", "ДНК се удвоява", "образуват се две ядра", "клетката расте"], 0,
        ["„Ана“ — нагоре, към краищата.", "Третата фаза на митозата."],
        "В анафазата хроматидите се разделят към полюсите."),
      N("Колко фази има митозата?", 4,
        ["Профаза, метафаза, …", "Профаза, метафаза, анафаза, телофаза."],
        "Митозата има 4 фази.", "фази"),
      T("Как се наричат двете еднакви половини на удвоената хромозома?", ["хроматиди", "хроматида", "хроматидите"],
        ["Те се разделят в анафазата.", "Думата започва с „хромат…“."],
        "Това са хроматидите."),
      C("Какво се образува, когато клетките се делят без контрол?", ["тумор", "тъкан за растеж", "гамета", "орган"], 0,
        ["Деленето трябва да е регулирано.", "Злокачественият е рак."],
        "Неконтролираното делене води до тумор."),
      C("В коя фаза изчезва ядрената обвивка и хромозомите стават видими?", ["метафаза", "профаза", "анафаза", "телофаза"], 1,
        ["Това е първата фаза на митозата.", "„Про“ значи „преди“."],
        "В профазата хромозомите стават видими и ядрената обвивка изчезва."),
      C("В коя фаза се образуват две нови ядра?", ["профаза", "метафаза", "телофаза", "анафаза"], 2,
        ["Това е последната фаза.", "„Тело“ значи „край“."],
        "В телофазата се образуват две ядра."),
      C("Какво прави клетката в интерфазата освен да удвоява ДНК?", ["дели цитоплазмата", "разделя хроматидите", "нищо", "расте и образува органели"], 3,
        ["Интерфазата е между две деления.", "Клетката се готви да се дели."],
        "В интерфазата клетката расте и образува органели."),
      C("Кой е правилният ред на фазите на митозата?", ["профаза → метафаза → анафаза → телофаза", "метафаза → профаза → телофаза → анафаза", "анафаза → телофаза → профаза → метафаза", "телофаза → анафаза → метафаза → профаза"], 0,
        ["Първата е „про“ (преди), последната е „тело“ (край).", "Подреждане в средата идва преди разделянето."],
        "Профаза → метафаза → анафаза → телофаза.")
    ]
  });

  add({
    id: "biology.g10.levels",
    lesson: [
      { type: "text", html: "<p>Живата природа има <b>равнища на организация</b> от най-малкото към най-голямото:</p><p><b>молекулно → клетъчно → тъканно → органно → организмово → популационно-видово → екосистемно (биоценотично) → биосферно</b></p>" },
      { type: "example", html: "<p>ДНК (молекулно), еритроцит (клетъчно), кръв (тъканно), сърце (органно), човекът (организмово), сърните в една гора (популационно-видово), гората с всички организми и средата (екосистемно), цялата обвивка на живота на Земята (биосферно).</p>" },
      { type: "tip", html: "<p>Всяко равнище има свойства, които частите му поотделно нямат. Например сърцето бие, а отделната мускулна клетка — не изпомпва кръв.</p>" }
    ],
    exercises: [
      C("Кое е най-високото равнище на организация?", ["организмовото", "биосферното", "екосистемното", "клетъчното"], 1,
        ["То включва целия живот на Земята.", "„Био-сфера“."],
        "Най-високото е биосферното равнище."),
      C("На кое равнище е кръвта?", ["молекулно", "клетъчно", "тъканно", "органно"], 2,
        ["Кръвта е съединителна …", "Тя е от много клетки с плазма."],
        "Кръвта е тъкан — тъканно равнище."),
      C("Сърните в една гора са пример за равнище:", ["организмово", "популационно-видово", "клетъчно", "биосферно"], 1,
        ["Те са много индивиди от един вид.", "Група от един вид на една територия е популация."],
        "Това е популационно-видовото равнище."),
      T("На кое равнище е молекулата ДНК?", ["молекулно", "молекулното", "молекулно равнище"],
        ["ДНК е една голяма молекула.", "Най-ниското равнище."],
        "ДНК е на молекулното равнище."),
      M("Кои са надорганизмови равнища (над отделния организъм)?", ["популационно-видово", "екосистемно", "биосферно", "органно"], [0, 1, 2],
        ["Органът е част от организма.", "Три отговора са верни."],
        "Популационно-видовото, екосистемното и биосферното равнище са над организма."),
      C("Кое е правилното подреждане?", ["клетка → тъкан → орган → организъм", "тъкан → клетка → организъм → орган", "организъм → орган → клетка → тъкан", "орган → тъкан → клетка → организъм"], 0,
        ["От малкото към голямото.", "Клетките образуват тъкани."],
        "Клетка → тъкан → орган → организъм."),
      C("На кое равнище е сърцето?", ["тъканно", "органно", "организмово", "клетъчно"], 1,
        ["Сърцето е изградено от няколко тъкани.", "То е орган."],
        "Сърцето е на органно равнище."),
      C("На кое равнище е еритроцитът?", ["молекулно", "тъканно", "клетъчно", "органно"], 2,
        ["Еритроцитът е червено кръвно телце.", "Той е една клетка."],
        "Еритроцитът е на клетъчно равнище."),
      C("Гората с всички организми и неживата среда е пример за кое равнище?", ["популационно-видово", "органно", "биосферно", "екосистемно"], 3,
        ["Включва и живите организми, и средата.", "Биоценоза + биотоп = …"],
        "Това е екосистемното равнище."),
      C("Кое е най-ниското равнище на организация на живата природа?", ["молекулното", "клетъчното", "тъканното", "организмовото"], 0,
        ["Под клетката има още по-малки частици.", "ДНК е пример за него."],
        "Най-ниското равнище е молекулното.")
    ]
  });

  add({
    id: "biology.g10.biocenosis",
    lesson: [
      { type: "text", html: "<p><b>Биоценоза</b> — всички популации от различни видове на една територия. <b>Биотоп</b> — неживата среда (почва, вода, климат). <b>Екосистема</b> = биоценоза + биотоп.</p><p>Хранителни нива: <b>продуценти</b> (зелени растения) → <b>консументи</b> (I, II, III ред) → <b>редуценти</b> (бактерии и гъби, които разграждат останките).</p>" },
      { type: "text", html: "<p>Взаимоотношения: <b>конкуренция</b> (за храна и място), <b>хищничество</b>, <b>паразитизъм</b>, <b>мутуализъм</b> (полза за двата вида — лишеи, микориза), <b>коменсализъм</b> (единият има полза, другият — нито полза, нито вреда).</p>" },
      { type: "example", html: "<p><b>Сукцесия</b> е смяната на една биоценоза с друга с времето: езеро → блато → влажна ливада → гора.</p>" }
    ],
    exercises: [
      C("Какво е екосистема?", ["само животните в гората", "биоценоза и биотоп заедно", "само неживата среда", "една популация"], 1,
        ["Включва и живото, и неживото.", "Биоценоза + …"],
        "Екосистемата е биоценоза + биотоп."),
      C("Кои организми са редуценти?", ["зелените растения", "тревопасните", "бактериите и гъбите, които разграждат останки", "хищниците"], 2,
        ["Те връщат веществата в почвата.", "„Редуцирам“ — разграждам до прости вещества."],
        "Редуцентите са бактерии и гъби, които разграждат мъртвите останки."),
      T("Как се нарича неживата среда, в която живее биоценозата?", ["биотоп", "биотопът"],
        ["„Топос“ значи място.", "Био-…"],
        "Това е биотопът."),
      C("Два вида се хранят с една и съща храна в една гора. Каква е връзката?", ["мутуализъм", "конкуренция", "коменсализъм", "паразитизъм"], 1,
        ["Те си пречат взаимно.", "Съревновават се за храната."],
        "Това е конкуренция."),
      C("Как се нарича смяната на една биоценоза с друга с времето?", ["сукцесия", "мутация", "миграция", "фотосинтеза"], 0,
        ["Пример: езеро → блато → ливада → гора.", "Думата започва със „сук…“."],
        "Това е сукцесия."),
      M("Кои са примери за мутуализъм (полза и за двата вида)?", ["лишеят (гъба и водорасло)", "микоризата (гъба и корен)", "тенията в червата", "лисицата и заекът"], [0, 1],
        ["Тенията вреди, лисицата изяжда заека.", "Два отговора са верни."],
        "Лишеят и микоризата са мутуализъм."),
      C("Кои организми са продуценти?", ["тревопасните", "зелените растения", "хищниците", "гъбите"], 1,
        ["Продуцент значи производител.", "Те правят органични вещества чрез фотосинтеза."],
        "Продуцентите са зелените растения."),
      C("Какво е коменсализъм?", ["и двата имат полза", "единият вреди на другия", "единият вид има полза, другият — нито полза, нито вреда", "двата се борят за храна"], 2,
        ["При мутуализма и двата имат полза.", "Тук само единият печели."],
        "Коменсализъм: единият вид има полза, а другият не е засегнат."),
      C("Кой е правилният ред на една сукцесия?", ["гора → езеро → блато → ливада", "ливада → гора → езеро → блато", "блато → езеро → гора → ливада", "езеро → блато → влажна ливада → гора"], 3,
        ["Водата постепенно се запълва.", "Накрая идват дърветата."],
        "Езерото обраства в блато, после става ливада и накрая гора."),
      C("Тенията живее в червата на човека и му вреди. Каква е връзката?", ["паразитизъм", "мутуализъм", "коменсализъм", "конкуренция"], 0,
        ["Единият има полза, другият — вреда.", "Тенията е паразит."],
        "Това е паразитизъм.")
    ]
  });

  add({
    id: "biology.g10.evidence",
    lesson: [
      { type: "text", html: "<ul><li><b>Палеонтологични</b> — вкаменелости. <b>Археоптериксът</b> има и белези на влечуго (зъби, опашка с прешлени, нокти на крилата), и на птица (пера) — преходна форма.</li><li><b>Сравнително-анатомични</b> — <b>хомоложни органи</b>: еднакъв строеж, различна функция (ръката на човека, крилото на прилепа, перката на кита). <b>Рудименти</b> — органи, които са загубили значението си (апендиксът, опашната кост при човека).</li><li><b>Ембриологични</b> — зародишите на гръбначните в ранни стадии си приличат; имат хрилни цепки.</li><li><b>Молекулни</b> — колкото по-близки са видовете, толкова по-сходна е тяхната ДНК.</li></ul>" },
      { type: "tip", html: "<p><b>Аналогичните органи</b> имат една функция, но различен произход — крилото на пеперудата и крилото на птицата. Те не доказват родство.</p>" }
    ],
    exercises: [
      C("Кое животно е преходна форма между влечугите и птиците?", ["археоптериксът", "птицечовката", "ланцетникът", "пингвинът"], 0,
        ["Има пера, но и зъби и опашка с прешлени.", "Известно е по вкаменелости."],
        "Археоптериксът е преходна форма."),
      C("Ръката на човека и крилото на прилепа са:", ["аналогични органи", "хомоложни органи", "рудименти", "атавизми"], 1,
        ["Имат еднакъв строеж на костите.", "Функцията им е различна."],
        "Те са хомоложни органи — еднакъв строеж, общ произход."),
      M("Кои са рудименти при човека?", ["апендиксът", "опашната кост", "сърцето", "очите"], [0, 1],
        ["Рудиментите са загубили значението си.", "Два отговора са верни."],
        "Апендиксът и опашната кост са рудименти."),
      C("Крилото на пеперудата и крилото на птицата са:", ["хомоложни органи", "аналогични органи", "рудименти", "еднакви по строеж"], 1,
        ["Имат една функция — летене.", "Но строежът и произходът им са различни."],
        "Те са аналогични органи."),
      T("Как се наричат запазените в скалите останки от древни организми?", ["вкаменелости", "вкаменелост", "фосили"],
        ["Те са в основата на палеонтологията.", "Думата започва с „вкамен…“ или „фос…“."],
        "Това са вкаменелостите (фосилите)."),
      C("Какво показва сходството на ДНК при два вида?", ["че са близки роднини по произход", "че живеят на едно място", "че са с еднакъв размер", "че се хранят еднакво"], 0,
        ["Колкото по-сходна е ДНК, толкова по-скоро са се разделили.", "Това е молекулно доказателство."],
        "Сходната ДНК показва близък общ произход."),
      C("Какво е общото на хомоложните органи?", ["еднаква функция, различен строеж", "нямат функция", "еднакъв строеж, а функцията може да е различна", "има ги само при растенията"], 2,
        ["Пример: ръката на човека и перката на кита.", "Костите им са подредени еднакво."],
        "Хомоложните органи имат еднакъв строеж и произход."),
      C("Кой белег на археоптерикса е като при птиците?", ["зъбите", "опашката с прешлени", "ноктите на крилата", "перата"], 3,
        ["Другите белези са на влечуго.", "Кое имат само птиците?"],
        "Перата са птичи белег."),
      C("Кое е ембриологично доказателство за еволюцията?", ["зародишите на гръбначните в ранни стадии си приличат", "вкаменелостите", "сходството на ДНК", "апендиксът"], 0,
        ["„Ембрион“ значи зародиш.", "Сравняваме зародишите."],
        "Зародишите на гръбначните в ранни стадии си приличат и имат хрилни цепки."),
      C("Към коя група доказателства са вкаменелостите?", ["ембриологични", "палеонтологични", "молекулни", "сравнително-анатомични"], 1,
        ["Палеонтологията изучава древните организми.", "Вкаменелостите са в скалите."],
        "Вкаменелостите са палеонтологични доказателства.")
    ]
  });

  add({
    id: "biology.g10.speciation",
    lesson: [
      { type: "text", html: "<p><b>Вид</b> е съвкупност от индивиди, които си приличат, имат еднакъв брой и форма на хромозомите, живеят на определена територия и се кръстосват само помежду си, като дават <b>плодовито</b> потомство. Най-важният критерий е <b>репродуктивната изолация</b> — видовете не се кръстосват помежду си или дават безплодно потомство.</p>" },
      { type: "example", html: "<p>Кон и магаре дават катър, но катърът е безплоден. Значи конят и магарето са различни видове.</p>" },
      { type: "text", html: "<p><b>Видообразуване</b>: при <b>географско</b> части от популацията се разделят от преграда (планина, море, река), изменят се поотделно и с времето не могат да се кръстосват. При <b>екологично</b> групите живеят на една територия, но заемат различни условия (различна храна, различно време на размножаване).</p>" }
    ],
    exercises: [
      C("Кой е най-важният критерий за вида?", ["цветът", "репродуктивната изолация", "размерът", "храната"], 1,
        ["Видовете не дават плодовито потомство помежду си.", "Свързан е с размножаването."],
        "Най-важният критерий е репродуктивната изолация."),
      C("Защо конят и магарето са различни видове?", ["различен цвят", "катърът е безплоден", "живеят в различни страни", "ядат различна храна"], 1,
        ["Те могат да имат потомство.", "Но то не може да има свое."],
        "Потомството им (катърът) е безплодно."),
      C("Каква е причината при географското видообразуване?", ["преграда, която разделя популацията", "смяна на храната на същото място", "изкуствен отбор", "ваксини"], 0,
        ["Мисли за планина, море или река.", "Групите не могат да се срещнат."],
        "Причината е географска преграда."),
      T("Какво потомство дават индивидите от един вид помежду си?", ["плодовито", "плодовито потомство"],
        ["Обратното на безплодно.", "Думата започва с „плод…“."],
        "Индивидите от един вид дават плодовито потомство."),
      M("Кои признаци се използват като критерии за вид?", ["сходен външен вид", "еднакъв брой и форма на хромозомите", "кръстосване с плодовито потомство", "еднаква възраст"], [0, 1, 2],
        ["Възрастта не е критерий.", "Три отговора са верни."],
        "Външният вид, хромозомите и плодовитото потомство са критерии."),
      C("Две групи птици живеят в една гора, но се размножават в различни месеци и спират да се кръстосват. Това е видообразуване:", ["географско", "екологично", "изкуствено", "невъзможно"], 1,
        ["Няма преграда — живеят на едно място.", "Различават се по условията и времето."],
        "Това е екологично видообразуване."),
      C("Коя преграда може да раздели популацията при географско видообразуване?", ["различна храна", "различно време на размножаване", "планина, море или река", "различен цвят"], 2,
        ["Преградата е в пространството.", "Другите отговори са за екологичното видообразуване."],
        "Географска преграда е планина, море или река."),
      C("Какво значи репродуктивна изолация?", ["живеят на различни острови", "ядат различно", "имат еднакви хромозоми", "видовете не се кръстосват или дават безплодно потомство"], 3,
        ["„Репродукция“ значи размножаване.", "Изолация значи отделяне."],
        "Репродуктивна изолация: видовете не се кръстосват или потомството им е безплодно."),
      C("Защо видът се определя по няколко критерия, а не само по външния вид?", ["някои различни видове си приличат, а индивидите от един вид може да са различни", "външният вид е без значение", "така е по-бързо", "няма причина"], 0,
        ["Помисли за мъжки и женски паун.", "Помисли и за много сходни видове насекоми."],
        "Външният вид може да лъже: различни видове си приличат, а мъжки и женски от един вид са различни."),
      C("Какво става, ако две популации дълго са разделени от море?", ["веднага стават един вид", "изменят се поотделно и с времето може да не могат да се кръстосват", "изчезват", "никога не се променят"], 1,
        ["Всяка се приспособява към своята среда.", "Това е географско видообразуване."],
        "Популациите се изменят поотделно и с времето стават различни видове.")
    ]
  });

  /* =================== v0.4: последните 9 умения („скоро“ → с урок) =================== */

  /* ---------- 7. клас: наблюдения и опити ---------- */
  add({
    id: "biology.g7.lab-skills",
    lesson: [
      { type: "text", html: "<p>Учените изследват природата по стъпки:</p><ol><li><b>наблюдение</b> и <b>въпрос</b>;</li><li><b>хипотеза</b> — предположение, което може да се провери;</li><li><b>опит</b> (експеримент);</li><li><b>резултати</b> — записваме ги в таблица и правим графика;</li><li><b>извод</b> — потвърждава ли се хипотезата.</li></ol>" },
      { type: "text", html: "<p>В добрия опит има две групи. При <b>опитната група</b> променяме едно условие. При <b>контролната група</b> не го променяме. Всичко друго е еднакво: вода, почва, температура, вид на семената. Използваме много организми или повтаряме опита, за да не е резултатът случаен.</p>" },
      { type: "example", html: "<p>Въпрос: нужна ли е светлина, за да покълне фасулът? Слагаме по 20 семена на светло и на тъмно, с еднаква вода и температура. Покълват 18 и 17 семена. Разликата е малка. Извод: светлината не е нужна за покълването на фасула.</p>" },
      { type: "tip", html: "<p><b>Средна стойност</b> = сборът на измерванията : броя им. <b>Процент</b> покълнали = покълнали : всички · 100. В лабораторията не опитвай нищо на вкус, мий ръцете и пипай предметните стъкла внимателно.</p>" }
    ],
    exercises: [
      C("Как се нарича предположение, което може да се провери с опит?", ["извод", "хипотеза", "наблюдение", "резултат"], 1,
        ["То се прави преди опита.", "Опитът го потвърждава или отхвърля."],
        "Това е хипотезата. С опита проверяваме дали е вярна."),
      C("Ученик проверява дали торът ускорява растежа на боб. Кое растение е от контролната група?", ["растението с тор", "растението на тъмно и без тор", "растението с двойно повече вода", "растението без тор, при същите други условия"], 3,
        ["В контролната група не променяме изследваното условие.", "Всички други условия трябва да са еднакви с опитната група."],
        "Контролното растение е без тор, а всичко друго е като при опитното."),
      T("Как се нарича групата в опита, при която НЕ променяме изследваното условие?", ["контролна", "контролната", "контролна група", "контролната група"],
        ["С нея сравняваме опитната група.", "Думата започва с „контрол…“."],
        "Това е контролната група."),
      M("Изследваш дали светлината влияе на растежа на боба. Кои условия трябва да са еднакви за двете групи?", ["количеството вода", "температурата", "светлината", "видът на семената", "почвата"], [0, 1, 3, 4],
        ["Едно условие изследваш — то е различно.", "Кое условие сменяш нарочно в този опит?"],
        "Еднакви са водата, температурата, семената и почвата. Различна е само светлината."),
      N("Измерили височината на 4 растения: 12 cm, 14 cm, 15 cm и 11 cm. Каква е средната височина?", 13,
        ["Първо събери четирите числа.", "12 + 14 + 15 + 11 = 52. Раздели на броя на растенията."],
        "Средната височина е 52 : 4 = 13 cm.", "cm"),
      C("Кой е правилният ред на стъпките в изследването?", ["опит → въпрос → извод → хипотеза", "въпрос → хипотеза → опит → извод", "хипотеза → извод → опит → въпрос", "извод → опит → хипотеза → въпрос"], 1,
        ["Започваме с това, което искаме да разберем.", "Изводът е накрая, след резултатите от опита."],
        "Редът е: въпрос → хипотеза → опит → извод."),
      N("От 25 засети семена покълнали 20. Колко процента от семената са покълнали?", 80,
        ["Раздели покълналите на всички семена.", "20 : 25 = 0,8. Умножи по 100."],
        "20 : 25 · 100 = 80%.", "%"),
      C("Защо в опита се използват много семена, а не едно?", ["за да изглежда опитът по-голям", "за да е по-евтин опитът", "за да не е резултатът случаен", "за да растат по-бързо"], 2,
        ["Помисли какво става, ако единственото семе е повредено.", "С много семена резултатът е по-надежден."],
        "С много семена резултатът не зависи от случайността при едно семе.")
    ],
    generator: "bioLabData"
  });

  /* Данни от опит: средна стойност, процент покълнали, среден растеж на ден */
  var LAB_CTX = [
    ["височината на кълнове от боб", "cm", 8, 20],
    ["дължината на листа от череша", "cm", 7, 14],
    ["масата на ябълки от едно дърво", "g", 120, 180],
    ["пулса на ученици в покой (удара в минута)", "", 68, 84]
  ];
  G("bioLabData", function (rng) {
    var mode = ri(rng, 0, 2);
    if (mode === 0) {
      var c = pick(rng, LAB_CTX), n = ri(rng, 3, 5), m = ri(rng, c[2], c[3]), vals, ok = false;
      while (!ok) {
        vals = []; var s = 0;
        for (var i = 0; i < n - 1; i++) { var d = ri(rng, -4, 4); vals.push(m + d); s += d; }
        if (Math.abs(s) <= 4) { vals.push(m - s); ok = true; }
      }
      var u = c[1] ? " " + c[1] : "", sum = vals.reduce(function (a, b) { return a + b; }, 0);
      return num("Ученик измерил " + c[0] + ": " + vals.join(u + "; ") + u + ". Каква е средната стойност?", m,
        ["Събери всички измервания.", "Сборът е " + sum + ". Раздели го на броя на измерванията (" + n + ")."],
        "Средна стойност = " + sum + " : " + n + " = " + m + (c[1] ? " " + c[1] : "") + ".", c[1] || null);
    }
    if (mode === 1) {
      var all = pick(rng, [10, 20, 25, 50]), k = ri(rng, Math.round(all * 0.4), all), p = k * 100 / all;
      var plant = pick(rng, ["фасул", "грах", "пшеница", "слънчоглед", "царевица"]);
      return num("В опит засели " + all + " семена от " + plant + ". Покълнали " + k + ". Колко процента от семената са покълнали?", p,
        ["Раздели покълналите на всички семена.", k + " : " + all + " = " + fmt(k / all) + ". Умножи по 100."],
        k + " : " + all + " · 100 = " + p + "%.", "%");
    }
    var r = ri(rng, 2, 6), days = ri(rng, 2, 6), a = ri(rng, 5, 20), b = a + r * days;
    return num("В началото на опита кълнът е дълъг " + a + " mm. След " + days + " дни е дълъг " + b + " mm. С колко милиметра е растял средно на ден?", r,
      ["Първо намери с колко е пораснал общо.", b + " − " + a + " = " + (b - a) + " mm. Раздели на броя на дните."],
      "(" + b + " − " + a + ") : " + days + " = " + r + " mm на ден.", "mm");
  });

  /* ---------- 9. клас: вирусите ---------- */
  add({
    id: "biology.g9.viruses",
    lesson: [
      { type: "text", html: "<p><b>Вирусите</b> са неклетъчна форма на живот. Изградени са от <b>нуклеинова киселина</b> (ДНК или РНК) и белтъчна обвивка — <b>капсид</b>. Някои вируси (грип, ХИВ, коронавирус) имат и външна липидна обвивка. Размерът им е около 20–300 nm. Виждат се само с електронен микроскоп. Открил ги е Дмитрий Ивановски през 1892 г., като изучавал болест по тютюна.</p>" },
      { type: "text", html: "<p>Вирусите са <b>вътреклетъчни паразити</b>: нямат собствена обмяна на веществата и рибозоми. Цикълът им:</p><ol><li><b>прикрепване</b> към клетката;</li><li><b>проникване</b> в нея (или само на нуклеиновата киселина);</li><li>клетката <b>копира</b> вирусната нуклеинова киселина и прави вирусни белтъци;</li><li><b>сглобяване</b> на нови вируси;</li><li><b>излизане</b> — често клетката загива.</li></ol>" },
      { type: "example", html: "<p><b>ХИВ</b> е РНК вирус. С ензима <b>обратна транскриптаза</b> той прави ДНК по своята РНК и я вгражда в ДНК на клетката. Напада лимфоцитите и отслабва имунитета. Така се развива <b>СПИН</b>. ХИВ се предава чрез кръв, при полов контакт и от майката на детето. Не се предава с ръкостискане, по въздуха или с общи прибори.</p>" },
      { type: "tip", html: "<p><b>Ваксината</b> съдържа отслабен или убит вирус, част от него или информация за негов белтък. Организмът създава антитела и клетки на паметта — <b>изкуствен активен имунитет</b>. Първата ваксина е на Едуард Дженър (1796 г.) срещу едрата шарка. Антибиотиците не действат на вирусите.</p>" }
    ],
    exercises: [
      T("Как се нарича белтъчната обвивка на вируса?", ["капсид", "капсидът", "капсида"],
        ["Тя пази нуклеиновата киселина на вируса.", "Думата започва с „кап…“."],
        "Белтъчната обвивка на вируса е капсидът."),
      C("Каква нуклеинова киселина има ХИВ?", ["ДНК", "и ДНК, и РНК", "РНК", "няма нуклеинова киселина"], 2,
        ["Всеки вирус има само един вид нуклеинова киселина.", "ХИВ прави ДНК по своята… Каква?"],
        "ХИВ е РНК вирус. С обратна транскриптаза той прави ДНК по своята РНК."),
      C("Защо вирусите се наричат вътреклетъчни паразити?", ["защото се хранят с клетките отвън", "защото се размножават само в жива клетка — нямат собствена обмяна на веществата", "защото живеят само в ядрото на бактериите", "защото са изградени от много клетки"], 1,
        ["Помисли какво нямат вирусите: рибозоми и обмяна на веществата.", "Кой тогава прави новите вируси?"],
        "Вирусите нямат обмяна на веществата и рибозоми. Размножават се само в жива клетка, като я карат да прави нови вируси."),
      C("Кой е правилният ред в цикъла на вируса?", ["проникване → излизане → прикрепване → сглобяване → копиране", "копиране → прикрепване → проникване → излизане → сглобяване", "прикрепване → проникване → копиране → сглобяване → излизане", "сглобяване → копиране → прикрепване → проникване → излизане"], 2,
        ["Вирусът първо трябва да се закачи за клетката.", "Новите вируси излизат накрая, след като са сглобени."],
        "Редът е: прикрепване → проникване → копиране → сглобяване → излизане."),
      T("Как се нарича ензимът, с който ХИВ прави ДНК по своята РНК?", ["обратна транскриптаза", "обратната транскриптаза", "ревертаза"],
        ["Транскрипция е преписване от ДНК на РНК. Тук посоката е обратната.", "Обратна транс…"],
        "Това е обратната транскриптаза."),
      M("Кои твърдения за ваксините са верни?", ["Предизвикват образуване на антитела и клетки на паметта.", "Лекуват вече развита болест, както антибиотиците.", "Могат да съдържат отслабен или убит вирус.", "Създават изкуствен активен имунитет."], [0, 2, 3],
        ["Ваксината се поставя на здрав човек, за да не се разболее.", "Едно твърдение е грешно — това за лечението."],
        "Ваксините предпазват: създават антитела и клетки на паметта, т.е. изкуствен активен имунитет. Не лекуват развита болест."),
      C("Кой учен е открил вирусите през 1892 г., като изучавал болест по тютюна?", ["Луи Пастьор", "Едуард Дженър", "Робърт Кох", "Дмитрий Ивановски"], 3,
        ["Болестта се нарича тютюнева мозайка.", "Ученият е руснак."],
        "Вирусите е открил Дмитрий Ивановски."),
      M("Как НЕ се предава ХИВ?", ["с ръкостискане", "по въздуха при кихане", "чрез заразена кръв", "с общи прибори за хранене", "от майката на детето"], [0, 1, 3],
        ["ХИВ се предава чрез кръв, при полов контакт и от майката на детето.", "Кои от изброените не са сред тези пътища?"],
        "ХИВ не се предава с ръкостискане, по въздуха и с прибори. Предава се чрез кръв, при полов контакт и от майката на детето."),
      C("Срещу коя болест е първата ваксина, направена от Едуард Дженър през 1796 г.?", ["бяс", "едра шарка", "грип", "полиомиелит"], 1,
        ["Дженър забелязал, че доячките, преболедували кравешка шарка, не се разболяват от тази болест.", "Болестта днес е изкоренена в целия свят."],
        "Дженър направил ваксина срещу едрата шарка. Днес тази болест е изкоренена.")
    ],
    generator: "bioVirus"
  });

  /* Размер на вирусите и бързо размножаване */
  var VIR = [["вирусът на полиомиелита", 30], ["грипният вирус", 100], ["ХИВ", 120], ["коронавирусът", 100], ["бактериофагът", 200]];
  var VCELL = [["бактерия", "дълга", [1, 2, 3]], ["червено кръвно телце", "с диаметър", [8]], ["клетка от кожата", "с диаметър", [30, 24]]];
  G("bioVirus", function (rng) {
    if (rng() < 0.6) {
      var v, c, cs, ok = false;
      while (!ok) { v = pick(rng, VIR); c = pick(rng, VCELL); cs = pick(rng, c[2]); ok = (cs * 1000) % v[1] === 0; }
      var ratio = cs * 1000 / v[1];
      return num("Приеми, че " + v[0] + " е с размер " + v[1] + " nm, а " + c[0] + " е " + c[1] + " " + cs + " µm. Колко пъти клетката е по-голяма от вируса? (1 µm = 1000 nm)", ratio,
        ["Първо превърни размера на клетката в нанометри.", cs + " µm = " + (cs * 1000) + " nm. Раздели на размера на вируса."],
        (cs * 1000) + " : " + v[1] + " = " + ratio + ". Клетката е " + ratio + " пъти по-голяма.", "пъти");
    }
    var n = ri(rng, 2, 20) * 10, tot = n * n;
    return num("Бактериофаг заразява бактерия. От нея излизат " + n + " нови фага. Всеки от тях заразява по една нова бактерия и от всяка пак излизат по " + n + " фага. Колко фага има след втория цикъл?", tot,
      ["След първия цикъл фагите са " + n + ".", "Всеки от тях дава по " + n + " нови: " + n + " · " + n + "."],
      n + " · " + n + " = " + th(tot) + " фага. Затова вирусите се размножават много бързо.", null);
  });

  /* ---------- 9. клас: биотехнологии ---------- */
  add({
    id: "biology.g9.biotech",
    lesson: [
      { type: "text", html: "<p><b>Генното инженерство</b> пренася гени от един организъм в друг. Ензими <b>рестриктази</b> режат ДНК на определени места, а <b>лигази</b> съединяват частите. Генът се вгражда в <b>плазмид</b> — малка кръгла ДНК на бактерия. Бактерията започва да прави чуждия белтък. Така от 1982 г. бактерии произвеждат човешки <b>инсулин</b> за болните от диабет. Организъм с пренесен ген е <b>генно модифициран (ГМО)</b>.</p>" },
      { type: "text", html: "<p><b>Клониране</b> е получаване на генетично еднакви копия. При растенията е лесно: резници, тъканни култури. Овцата <b>Доли</b> (1996 г.) е първият бозайник, клониран от клетка на възрастен организъм: ядро от клетка на вимето е поставено в яйцеклетка без ядро. <b>Стволовите клетки</b> не са специализирани: делят се и могат да станат различни видове клетки. Има ги в ембриона и в някои тъкани на възрастния, например в червения костен мозък.</p>" },
      { type: "example", html: "<p><b>PCR</b> (полимеразна верижна реакция) копира участък от ДНК. При всеки цикъл броят на копията се удвоява: 1 → 2 → 4 → 8. След n цикъла от 1 молекула стават 2<sup>n</sup>. След 10 цикъла са 1024. ДНК анализът служи за доказване на бащинство, в криминалистиката и за откриване на вируси.</p>" },
      { type: "tip", html: "<p>Биотехнологиите дават лекарства, устойчиви сортове и точна диагноза. Те повдигат и въпроси: безопасни ли са ГМО за природата, кой пази личните генетични данни, допустимо ли е клониране на хора (забранено е в много страни). С тези въпроси се занимава <b>биоетиката</b>.</p>" }
    ],
    exercises: [
      T("Как се наричат ензимите, които режат ДНК на определени места?", ["рестриктази", "рестриктаза", "рестриктазите"],
        ["Те са като „ножици“ за ДНК.", "Думата започва с „рестрик…“."],
        "Това са рестриктазите. Лигазите пък съединяват частите."),
      C("Кое лекарство от 1982 г. се произвежда от генно модифицирани бактерии?", ["аспирин", "пеницилин", "витамин C", "човешки инсулин"], 3,
        ["Лекарството е нужно на болните от диабет.", "Това е хормон на задстомашната жлеза."],
        "Бактерии с вграден човешки ген произвеждат инсулин. Пеницилинът се получава от плесен."),
      C("Как е получена овцата Доли?", ["чрез кръстосване на две овце", "ядро от клетка на възрастна овца е поставено в яйцеклетка без ядро", "от две сраснали яйцеклетки", "чрез мутация в сперматозоид"], 1,
        ["Доли е генетично копие на една възрастна овца.", "Използвана е яйцеклетка, от която е махнато ядрото."],
        "Ядро от клетка на вимето е поставено в яйцеклетка без ядро. Така Доли е копие на овцата, дала ядрото."),
      T("Как се наричат неспециализираните клетки, които могат да станат различни видове клетки?", ["стволови", "стволови клетки", "стволовите клетки"],
        ["Има ги в ембриона и в червения костен мозък.", "Думата започва със „ствол…“."],
        "Това са стволовите клетки."),
      N("PCR започва с 1 молекула ДНК. Колко молекули има след 5 цикъла?", 32,
        ["При всеки цикъл броят се удвоява.", "1 → 2 → 4 → 8 → 16 → …"],
        "2 · 2 · 2 · 2 · 2 = 32 молекули."),
      M("За какво се използва ДНК анализът?", ["за доказване на бащинство", "за откриване на извършител в криминалистиката", "за откриване на вирус в проба", "за определяне на температурата на звезда"], [0, 1, 2],
        ["ДНК има всеки жив организъм и всеки вирус.", "Звездите нямат ДНК."],
        "ДНК анализът служи за бащинство, в криминалистиката и в медицината. Звездите нямат ДНК."),
      C("Какво е плазмид?", ["органел в растителната клетка", "вид вирус", "малка кръгла молекула ДНК в бактериите", "белтък в кръвта"], 2,
        ["Генните инженери вграждат в него чуждия ген.", "Той е в цитоплазмата на бактерията."],
        "Плазмидът е малка кръгла ДНК в бактериите."),
      M("Кои са спорни въпроси на биотехнологиите?", ["дали ГМО растения могат да пренесат гени в дивите растения", "кой пази личните генетични данни", "по-бързото производство на инсулин", "клонирането на хора"], [0, 1, 3],
        ["Едно от изброените е само полза.", "Кое от тях помага на болните, без да е спорно?"],
        "Спорни са безопасността на ГМО за природата, генетичните данни и клонирането на хора. Производството на инсулин е полза.")
    ],
    generator: "bioPcr"
  });

  /* PCR: удвояване при всеки цикъл */
  G("bioPcr", function (rng) {
    var k = pick(rng, [1, 1, 2, 3, 5, 10]), n = ri(rng, 3, k >= 5 ? 9 : 12), p = Math.pow(2, n), tot = k * p;
    if (k === 1 && rng() < 0.4) {
      return num("PCR започва с 1 молекула ДНК. След колко цикъла ще има " + th(p) + " молекули?", n,
        ["При всеки цикъл броят се удвоява: 2, 4, 8, 16…", "Колко пъти трябва да умножиш 2 по себе си, за да получиш " + th(p) + "?"],
        "2<sup>" + n + "</sup> = " + th(p) + ", значи са нужни " + pl(n, "цикъл", "цикъла") + ".", "цикъла");
    }
    return num("PCR започва с " + pl(k, "молекула", "молекули") + " ДНК. Колко молекули има след " + pl(n, "цикъл", "цикъла") + "?", tot,
      ["При всеки цикъл броят на молекулите се удвоява.", "След " + n + " цикъла от 1 молекула стават 2<sup>" + n + "</sup> = " + th(p) + "." + (k > 1 ? " Умножи по " + k + "." : "")],
      (k > 1 ? k + " · 2<sup>" + n + "</sup> = " + k + " · " + th(p) : "2<sup>" + n + "</sup>") + " = " + th(tot) + " молекули.", null);
  });

  /* ---------- 10. клас: жизнени процеси при растенията ---------- */
  add({
    id: "biology.g10.plant-processes",
    lesson: [
      { type: "text", html: "<p>Растенията са <b>автотрофни</b>: в листата чрез фотосинтеза правят органични вещества. Коренът с <b>кореновите власинки</b> поема вода и минерални соли. Пренасянето става по проводящите тъкани:</p><ul><li><b>ксилем</b> (дървесина) — вода и минерални соли от корена <b>нагоре</b> към листата;</li><li><b>флоем</b> (лико) — органични вещества (захари) от листата към всички органи.</li></ul>" },
      { type: "text", html: "<p><b>Транспирация</b> е изпаряването на вода през <b>устицата</b> на листата. Тя „тегли“ водата нагоре и охлажда листата. Устицата се отварят и затварят и така регулират газообмена и изпарението. <b>Дишат</b> всички живи клетки — денем и нощем. Те поемат кислород и отделят въглероден диоксид. При стъблата газообменът става и през <b>лещанките</b>.</p>" },
      { type: "text", html: "<p>Растежът е от <b>образувателната тъкан</b>: на дължина — по върховете на корена и стъблото, на дебелина — от <b>камбия</b>. Растежът и движенията се регулират от растителни хормони: <b>ауксин</b> (растеж, извиване към светлината), <b>етилен</b> (узряване на плодовете).</p>" },
      { type: "example", html: "<p>Раздразнимост. <b>Тропизми</b> — растеж по посока на дразнителя: стъблото расте към светлината (фототропизъм), коренът — надолу (геотропизъм), мустачетата на граха се увиват около опора. <b>Настии</b> — движения, които не зависят от посоката на дразнителя: мимозата свива листата си при допир, лалето отваря цвета си на топло.</p>" },
      { type: "tip", html: "<p>Растенията дишат и денем, и нощем. Денем фотосинтезата е по-силна от дишането, затова растението отделя повече кислород, отколкото поема.</p>" }
    ],
    exercises: [
      C("Коя проводяща тъкан носи захарите от листата към корена?", ["ксилемът (дървесината)", "флоемът (ликото)", "покривната тъкан", "камбият"], 1,
        ["Захарите се правят в листата и трябва да стигнат до всички органи.", "Ксилемът носи вода нагоре. Коя е другата проводяща тъкан?"],
        "Флоемът (ликото) носи органичните вещества от листата към другите органи."),
      T("Как се нарича изпаряването на вода от листата на растението?", ["транспирация", "транспирацията"],
        ["То става през устицата.", "Думата започва с „транс…“."],
        "Това е транспирацията. Тя тегли водата нагоре по ксилема."),
      C("През какво става газообменът в листата?", ["през кореновите власинки", "през ксилема", "през устицата", "през цветовете"], 2,
        ["Това са малки отвори, най-често от долната страна на листа.", "Те могат да се отварят и затварят."],
        "Газообменът в листата става през устицата."),
      M("Кои твърдения за дишането на растенията са верни?", ["Растенията дишат денем и нощем.", "Растенията дишат само нощем.", "При дишане поемат кислород и отделят въглероден диоксид.", "Дишат всички живи клетки на растението."], [0, 2, 3],
        ["Дишането дава енергия на клетката. Нужна ли е енергия само нощем?", "Едно твърдение е грешно."],
        "Растенията дишат непрекъснато, с всички живи клетки. Поемат кислород и отделят въглероден диоксид."),
      C("Кой растителен хормон ускорява узряването на плодовете?", ["ауксинът", "етиленът", "инсулинът", "адреналинът"], 1,
        ["Инсулинът и адреналинът са хормони на животните.", "Този хормон е газ. Затова зелени банани узряват по-бързо до узрели ябълки."],
        "Етиленът ускорява узряването на плодовете."),
      T("Как се наричат тънките израстъци на корена, които поемат водата?", ["коренови власинки", "кореновите власинки", "власинки"],
        ["Те са близо до върха на корена.", "Коренови вла…"],
        "Това са кореновите власинки."),
      C("Какво е настия?", ["растеж към светлината", "изпаряване на вода от листата", "движение, което не зависи от посоката на дразнителя", "пренасяне на захари"], 2,
        ["Пример: мимозата свива листата си при допир, откъдето и да я докоснеш.", "При тропизмите посоката е важна, а при настиите — не."],
        "Настията е движение, което не зависи от посоката на дразнителя."),
      C("Коя тъкан прави стъблото на дървото по-дебело всяка година?", ["камбият", "устицата", "кореновите власинки", "флоемът"], 0,
        ["Това е образувателна тъкан.", "От нея се образуват годишните пръстени."],
        "Камбият е образувателна тъкан. Той прави стъблото по-дебело.")
    ],
    generator: "bioTropism"
  });

  /* Тропизми и настии: ситуация → вид движение */
  var TROP = [
    ["Стъблото на стайно цвете се извива към прозореца.", "положителен фототропизъм"],
    ["Коренът на покълващо семе расте надолу.", "положителен геотропизъм"],
    ["Върхът на стъблото на повалено растение се извива нагоре.", "отрицателен геотропизъм"],
    ["Коренът расте към по-влажната част на почвата.", "хидротропизъм"],
    ["Мустачетата на граха се увиват около опора.", "тигмотропизъм"],
    ["Листата на мимозата се свиват при допир.", "настия"],
    ["Цветовете на лалето се отварят на топло и се затварят на студено.", "настия"]
  ];
  var TROP_ALL = ["положителен фототропизъм", "положителен геотропизъм", "отрицателен геотропизъм", "хидротропизъм", "тигмотропизъм", "настия"];
  G("bioTropism", function (rng) {
    var t = pick(rng, TROP), wrong = shuffle(rng, TROP_ALL.filter(function (x) { return x !== t[1]; }));
    return choiceEx(rng, t[0] + " Как се нарича това движение?", t[1], wrong,
      ["Зависи ли движението от посоката на дразнителя? Ако не — това е настия.", "Какъв е дразнителят: светлина, земно привличане, вода или допир до опора?"],
      "Това е " + t[1] + ". Тропизмите са растеж по посока на дразнителя (положителен — към него, отрицателен — от него). Настиите не зависят от посоката.");
  });

  /* ---------- 10. клас: жизнени процеси при животните ---------- */
  add({
    id: "biology.g10.animal-processes",
    lesson: [
      { type: "text", html: "<p><b>Храносмилане.</b> При амебата и спонгиите е <b>вътреклетъчно</b> — в храносмилателни вакуоли. При хидрата и планарията храната се смила в кухина с <b>един отвор</b>. От облите червеи нагоре има <b>храносмилателна тръба</b> с уста и анално отверстие: храната минава в една посока и се смила по участъци.</p>" },
      { type: "text", html: "<p><b>Дишане.</b> През цялата повърхност на тялото (хидра, дъждовен червей); с <b>хриле</b> (риби, раци); с <b>трахеи</b> (насекоми); с <b>бели дробове</b> (сухоземните гръбначни). На земноводните помага и кожата, а на птиците — въздушните торбички.</p>" },
      { type: "text", html: "<p><b>Кръвообращение.</b> Няма кръвоносна система при мешестите и плоските червеи. <b>Отворена</b> система (кръвта излиза от съдовете в телесната кухина) имат членестоногите и повечето мекотели. <b>Затворена</b> (кръвта тече само в съдове) имат пръстеновидните червеи и гръбначните. Сърцето е:</p><ul><li>при рибите — с 2 камери (предсърдие и камера), един кръг;</li><li>при земноводните — с 3 камери, два кръга, кръвта се смесва;</li><li>при влечугите — с 3 камери и непълна преграда (при крокодилите — 4);</li><li>при птиците и бозайниците — с 4 камери, кръвта не се смесва. Те са <b>топлокръвни</b>.</li></ul>" },
      { type: "example", html: "<p><b>Нервна система:</b> мрежеста (мешести), стълбична (плоски червеи), верижна — коремна нервна верижка (пръстеновидни червеи, членестоноги), тръбеста (хордови). <b>Отделяне:</b> нефридии при червеите, малпигиеви съдове при насекомите, бъбреци при гръбначните.</p>" },
      { type: "tip", html: "<p>Общата посока в еволюцията е от просто към сложно: органите се специализират, повърхността за обмен расте, обмяната на веществата става по-бърза.</p>" }
    ],
    exercises: [
      N("Колко камери има сърцето на рибите?", 2,
        ["Рибите имат само един кръг на кръвообращението.", "Сърцето им има едно предсърдие и една камера."],
        "Сърцето на рибите е двукамерно: едно предсърдие и една камера."),
      C("Какъв тип е кръвоносната система на насекомите?", ["затворена", "отворена", "няма кръвоносна система", "като при бозайниците"], 1,
        ["При насекомите кръвта излиза от съдовете в телесната кухина.", "Такава система имат всички членестоноги."],
        "Насекомите имат отворена кръвоносна система."),
      C("Кое животно смила храната само вътреклетъчно?", ["кучето", "дъждовният червей", "амебата", "жабата"], 2,
        ["Помисли за едноклетъчен организъм.", "Той смила храната в храносмилателни вакуоли."],
        "Амебата е едноклетъчна и смила храната вътреклетъчно — в храносмилателни вакуоли."),
      T("Как се наричат органите за дишане на насекомите?", ["трахеи", "трахеите", "трахея"],
        ["Това са разклонени тръбички, които носят въздух до клетките.", "Думата започва с „тра…“."],
        "Насекомите дишат с трахеи."),
      M("При кои животни сърцето е с 4 камери и кръвта не се смесва?", ["птици", "бозайници", "земноводни", "риби", "гущери"], [0, 1],
        ["Тези животни са топлокръвни.", "Два отговора са верни."],
        "Птиците и бозайниците имат четирикамерно сърце. Артериалната и венозната кръв не се смесват."),
      C("Каква нервна система имат хордовите?", ["мрежеста", "стълбична", "тръбеста", "верижна"], 2,
        ["При хордовите нервната система е от гръбната страна.", "Главният и гръбначният мозък се развиват от нервна тръба."],
        "Хордовите имат тръбеста нервна система."),
      M("При кои животни храносмилателната система е тръба с два отвора?", ["хидра", "дъждовен червей", "планария", "жаба", "пчела"], [1, 3, 4],
        ["При мешестите и плоските червеи кухината има само един отвор.", "Хидрата е мешесто, а планарията — плосък червей."],
        "Дъждовният червей, жабата и пчелата имат храносмилателна тръба с уста и анален отвор."),
      C("С какви органи се отделят отпадните вещества при насекомите?", ["бъбреци", "хриле", "нефридии", "малпигиеви съдове"], 3,
        ["Бъбреците са при гръбначните, а нефридиите — при червеите.", "Органите носят името на италиански учен."],
        "При насекомите отделителни органи са малпигиевите съдове.")
    ],
    generator: "bioAnimalSystems"
  });

  /* Животно → [именителен, „на …“, дишане, брой камери на сърцето, тип кръвоносна система]; null = не питаме */
  var ANI = [
    ["шаранът", "шарана", "с хриле", 2, "затворена"],
    ["зелената жаба", "зелената жаба", null, 3, "затворена"],
    ["зеленият гущер", "зеления гущер", "с бели дробове", 3, "затворена"],
    ["гълъбът", "гълъба", "с бели дробове", 4, "затворена"],
    ["кучето", "кучето", "с бели дробове", 4, "затворена"],
    ["дъждовният червей", "дъждовния червей", "през повърхността на тялото", null, "затворена"],
    ["медоносната пчела", "медоносната пчела", "с трахеи", null, "отворена"],
    ["речният рак", "речния рак", "с хриле", null, "отворена"],
    ["хидрата", "хидрата", "през повърхността на тялото", null, "няма кръвоносна система"]
  ];
  var BREATH = ["с хриле", "с трахеи", "с бели дробове", "през повърхността на тялото"];
  var CIRC = ["отворена", "затворена", "няма кръвоносна система"];
  G("bioAnimalSystems", function (rng) {
    var a, ask, ok = false;
    while (!ok) { a = pick(rng, ANI); ask = ri(rng, 2, 4); ok = a[ask] != null; }
    if (ask === 2) {
      return choiceEx(rng, "С какво диша " + a[0] + "?", a[2], BREATH.filter(function (x) { return x !== a[2]; }),
        ["В каква среда живее животното: във вода или на суша? Към коя група е?", "Хриле — във водата; трахеи — при насекомите; бели дробове — при сухоземните гръбначни; през тялото — при най-простите."],
        "Отговор: " + a[0] + " диша " + a[2] + ".");
    }
    if (ask === 3) {
      return num("Колко камери има сърцето на " + a[1] + "?", a[3],
        ["Към кой клас гръбначни е животното?", "Риби — 2; земноводни и влечуги — 3; птици и бозайници — 4."],
        "Сърцето на " + a[1] + " е с " + a[3] + " камери.", null);
    }
    return choiceEx(rng, "Каква е кръвоносната система на " + a[1] + "?", a[4], CIRC.filter(function (x) { return x !== a[4]; }),
      ["Към коя група е животното: мешести, червеи, членестоноги или гръбначни?", "Членестоногите имат отворена система, пръстеновидните червеи и гръбначните — затворена, а мешестите нямат кръвоносна система."],
      "Отговор: " + a[4] + ".");
  });

  /* ---------- 10. клас: генетика на човека ---------- */
  add({
    id: "biology.g10.human-genetics",
    lesson: [
      { type: "text", html: "<p>При човека не се правят опити с кръстосване. Затова се ползват други методи:</p><ul><li><b>генеалогичен</b> (родословен) — проследява белег в рода по родословие;</li><li><b>близнаков</b> — сравнява еднояйчни и разнояйчни близнаци и показва ролята на гените и на средата;</li><li><b>цитогенетичен</b> — изследва хромозомите (кариотипа) под микроскоп;</li><li><b>биохимичен</b> и <b>молекулярно-генетичен</b> — изследват веществата в кръвта и ДНК.</li></ul>" },
      { type: "text", html: "<p>Човекът има 46 хромозоми: 22 двойки <b>автозоми</b> и 2 полови хромозоми (XX или XY). Наследствените болести са:</p><ul><li><b>генни</b> — фенилкетонурия и муковисцидоза (автозомно рецесивни), хемофилия и далтонизъм (рецесивни, свързани с X хромозомата);</li><li><b>хромозомни</b> — променен е броят или строежът на хромозомите: синдром на Даун (47 хромозоми, три хромозоми 21), синдром на Търнър (45, X0), синдром на Клайнфелтер (47, XXY).</li></ul>" },
      { type: "example", html: "<p><b>Кръвните групи</b> по системата AB0 се определят от три алела: I<sup>A</sup> и I<sup>B</sup> (доминантни) и i (рецесивен). Генотип I<sup>A</sup>I<sup>B</sup> дава група AB — проявяват се и двата алела. Генотип ii дава група 0. Ако родителите са I<sup>A</sup>i и I<sup>B</sup>i, детето може да е от всяка от четирите групи, всяка с вероятност 25%.</p>" },
      { type: "tip", html: "<p>Ако двама здрави родители са носители (Aa) на рецесивна болест, вероятността детето да е болно е 25%. Бракът между близки роднини увеличава този риск. <b>Медико-генетичната консултация</b> помага на семействата да оценят риска. Всички новородени се изследват за фенилкетонурия. При диета без фенилаланин детето се развива нормално.</p>" }
    ],
    exercises: [
      N("Колко хромозоми има в соматичната клетка на човек със синдром на Търнър?", 45,
        ["При този синдром липсва една полова хромозома.", "Генотипът се записва X0. 46 − 1 = ?"],
        "При синдрома на Търнър хромозомите са 45 — има само една X хромозома."),
      C("Кой метод изследва хромозомите под микроскоп?", ["генеалогичният", "близнаковият", "цитогенетичният", "популационният"], 2,
        ["„Цито“ значи клетка.", "С този метод се открива синдромът на Даун."],
        "Цитогенетичният метод изследва кариотипа — хромозомите под микроскоп."),
      C("С кой метод се проследява белег в няколко поколения на един род?", ["цитогенетичния", "генеалогичния (родословния)", "биохимичния", "близнаковия"], 1,
        ["Методът използва родословно дърво.", "Генеалогия значи родословие."],
        "Това е генеалогичният (родословният) метод."),
      T("Каква е кръвната група на човек с генотип ii?", ["0", "О", "O", "нулева", "група 0", "нулева група"],
        ["Алелът i е рецесивен — не образува нито вещество A, нито вещество B.", "Групата без A и без B е …"],
        "Генотип ii дава кръвна група 0."),
      C("Двама здрави родители са носители (Aa) на муковисцидоза. Каква е вероятността детето им да е болно?", ["0%", "25%", "50%", "100%"], 1,
        ["Болно е само дете с генотип aa.", "Aa × Aa дава AA, Aa, Aa, aa. Колко от четирите са aa?"],
        "Само 1 от 4 комбинации е aa. Вероятността е 25%."),
      M("Кои са хромозомни болести?", ["синдром на Даун", "синдром на Клайнфелтер", "хемофилия", "фенилкетонурия", "синдром на Търнър"], [0, 1, 4],
        ["При хромозомните болести се променя броят или строежът на хромозомите.", "Хемофилията и фенилкетонурията се дължат на промяна в един ген."],
        "Синдромите на Даун, Клайнфелтер и Търнър са хромозомни. Хемофилията и фенилкетонурията са генни."),
      C("За какво служи близнаковият метод?", ["да покаже ролята на наследствеността и на средата", "да преброи хромозомите", "да замени кръстосването", "да определи кръвната група"], 0,
        ["Еднояйчните близнаци имат еднакви гени.", "Ако близнаците живеят в различни условия, какво можем да сравним?"],
        "Близнаковият метод показва доколко един белег зависи от гените и доколко от средата."),
      C("Майката е с кръвна група AB (I<sup>A</sup>I<sup>B</sup>), бащата — с група 0 (ii). Коя кръвна група НЕ може да има детето?", ["A", "B", "0", "всяка група е възможна"], 2,
        ["От бащата детето винаги получава i.", "От майката получава I<sup>A</sup> или I<sup>B</sup>. Какви генотипи са възможни?"],
        "Детето е I<sup>A</sup>i (група A) или I<sup>B</sup>i (група B). Група 0 (и група AB) не е възможна.")
    ],
    generator: "bioBloodGroup"
  });

  /* Кръвни групи AB0 и автозомно рецесивни болести */
  var BG_GEN = [["A", "A"], ["A", "i"], ["B", "B"], ["B", "i"], ["A", "B"], ["i", "i"]];
  function bgAllele(a) { return a === "i" ? "i" : "I<sup>" + a + "</sup>"; }
  function bgGroup(x, y) {
    var s = [x, y].sort().join("");
    return s === "AB" ? "AB" : (s === "AA" || s === "Ai") ? "A" : (s === "BB" || s === "Bi") ? "B" : "0";
  }
  G("bioBloodGroup", function (rng) {
    if (rng() < 0.65) {
      var mo = pick(rng, BG_GEN), fa = pick(rng, BG_GEN), kids = [];
      mo.forEach(function (x) { fa.forEach(function (y) { kids.push(bgGroup(x, y)); }); });
      var target = rng() < 0.8 ? pick(rng, kids) : pick(rng, ["A", "B", "AB", "0"]);
      var cnt = kids.filter(function (g) { return g === target; }).length, pct = cnt * 25;
      var gm = bgAllele(mo[0]) + bgAllele(mo[1]), gf = bgAllele(fa[0]) + bgAllele(fa[1]);
      var list = [];
      mo.forEach(function (x) { fa.forEach(function (y) { var g = [x, y].sort(); list.push(bgAllele(g[0]) + bgAllele(g[1]) + " (" + bgGroup(x, y) + ")"); }); });
      return num("Майката има генотип " + gm + " (група " + bgGroup(mo[0], mo[1]) + "), а бащата — " + gf + " (група " + bgGroup(fa[0], fa[1]) + "). Каква е вероятността (в %) детето да е с кръвна група " + target + "?", pct,
        ["Всеки родител дава на детето един от двата си алела. Има 4 равновероятни комбинации.", "I<sup>A</sup> и I<sup>B</sup> са доминантни над i; I<sup>A</sup>I<sup>B</sup> дава група AB, ii — група 0."],
        "Комбинации: " + list.join(", ") + ". Група " + target + ": " + cnt + " от 4, т.е. " + pct + "%.", "%");
    }
    var dis = pick(rng, ["фенилкетонурия", "муковисцидоза", "албинизъм"]);
    var pair = pick(rng, [["Aa", "Aa"], ["Aa", "aa"], ["AA", "Aa"], ["AA", "aa"]]), ask = ri(rng, 0, 1);
    var combos = [];
    pair[0].split("").forEach(function (x) { pair[1].split("").forEach(function (y) { combos.push(x < y ? x + y : y + x); }); });
    var want = ask === 0 ? "aa" : "Aa", c2 = combos.filter(function (g) { return g === want; }).length, p2 = c2 * 25;
    var desc = function (g) { return g === "AA" ? "здрав (AA)" : g === "Aa" ? "здрав носител (Aa)" : "болен (aa)"; };
    return num(dis.charAt(0).toUpperCase() + dis.slice(1) + " е автозомно рецесивна болест (алел a). Единият родител е " + desc(pair[0]) + ", другият е " + desc(pair[1]) + ". Каква е вероятността (в %) детето да е " + (ask === 0 ? "болно" : "здрав носител (Aa)") + "?", p2,
      ["Всеки родител дава един от двата си алела. Направи решетка 2 × 2.", "Болно е само дете aa; носител е дете Aa."],
      pair[0] + " × " + pair[1] + " → " + combos.join(", ") + ". Търсеният генотип " + want + " е в " + c2 + " от 4 случая: " + p2 + "%.", "%");
  });

  /* ---------- 10. клас: опазване на биоразнообразието ---------- */
  add({
    id: "biology.g10.sustainability",
    lesson: [
      { type: "text", html: "<p>Защо изчезват видовете:</p><ol><li><b>унищожаване и раздробяване на местообитанията</b> — главната причина (сеч, пресушаване на влажни зони, застрояване);</li><li>прекомерен лов, риболов и събиране;</li><li><b>инвазивни видове</b> — чужди видове, които се разселват бързо и изместват местните;</li><li>замърсяване;</li><li>климатични промени.</li></ol>" },
      { type: "text", html: "<p>Видовете се опазват:</p><ul><li><b>в естествената им среда</b> — в защитени територии: резервати (най-строг режим), национални паркове, природни паркове, природни забележителности, защитени местности;</li><li><b>извън естествената среда</b> — в ботанически градини, зоопаркове, развъдници и банки за семена. После видът може да се върне в природата — <b>реинтродукция</b>.</li></ul>" },
      { type: "example", html: "<p>В България действат Законът за биологичното разнообразие и <b>Червената книга</b>. Страната е част от <b>Натура 2000</b> — мрежата от защитени зони на Европейския съюз. Белоглавият лешояд беше изчезнал от Стара планина и е върнат там чрез реинтродукция. Светът се договаря чрез Конвенцията за биологичното разнообразие (Рио де Жанейро, 1992 г.).</p>" },
      { type: "tip", html: "<p><b>Устойчиво развитие</b> значи да задоволяваме днешните си нужди, без да лишаваме бъдещите поколения от възможността да задоволят своите. Ти можеш да пестиш вода и енергия, да не береш защитени растения и да не пускаш домашни животни (например костенурки от магазина) в природата.</p>" }
    ],
    exercises: [
      C("Коя е главната причина за изчезването на видовете днес?", ["изригванията на вулкани", "унищожаването на местообитанията", "падането на метеорити", "смяната на сезоните"], 1,
        ["Причината е свързана с дейността на човека.", "Мисли за сечта на горите и пресушаването на блатата."],
        "Главната причина е унищожаването и раздробяването на местообитанията."),
      T("Как се наричат чуждите видове, които се разселват бързо и изместват местните?", ["инвазивни", "инвазивни видове", "инвазивните", "инвазивните видове"],
        ["Те са донесени от човека от друг край на света.", "Думата започва с „инваз…“ (нахлуване)."],
        "Това са инвазивните видове."),
      C("Коя защитена територия има най-строг режим на опазване?", ["природният парк", "защитената местност", "резерватът", "градският парк"], 2,
        ["В нея се допускат само научни наблюдения и минаване по маркирани пътеки.", "Пример: „Сребърна“."],
        "Резерватът има най-строг режим."),
      M("Кои са примери за опазване извън естествената среда?", ["банка за семена", "ботаническа градина", "национален парк", "зоопарк с програма за развъждане", "резерват"], [0, 1, 3],
        ["Националният парк и резерватът са в естествената среда на видовете.", "Три отговора са верни."],
        "Банката за семена, ботаническата градина и зоопаркът опазват видовете извън естествената им среда."),
      C("Какво е Натура 2000?", ["закон за лова", "мрежа от защитени зони в Европейския съюз", "книга със застрашените видове", "банка за семена в Норвегия"], 1,
        ["Тя обхваща много страни.", "Създадена е от Европейския съюз."],
        "Натура 2000 е мрежата от защитени зони на Европейския съюз."),
      C("Какво е устойчиво развитие?", ["бързо развитие на промишлеността", "задоволяване на днешните нужди, без да се лишават бъдещите поколения", "забрана на всяка стопанска дейност", "засаждане само на чужди видове"], 1,
        ["Мисли за децата, които ще живеят след 100 години.", "Природата трябва да остане и за тях."],
        "Устойчиво развитие е да задоволяваме нуждите си, без да лишаваме бъдещите поколения."),
      M("Какво можеш да направиш лично за биоразнообразието?", ["да не пускаш домашни костенурки в природата", "да купуваш сувенири от корали", "да пестиш вода и енергия", "да береш защитени цветя за букет", "да участваш в почистване на парка"], [0, 2, 4],
        ["Два от изброените вредят на природата.", "Коралите и защитените цветя са живи организми, които се унищожават."],
        "Помагаш, като не пускаш домашни животни в природата, пестиш ресурси и чистиш. Сувенирите от корали и беритбата на защитени цветя вредят."),
      C("Как се нарича връщането на вид в местата, където е бил изчезнал?", ["мутация", "реинтродукция", "интродукция", "миграция"], 1,
        ["„Ре-“ значи „отново“.", "Пример: белоглавият лешояд в Стара планина."],
        "Това е реинтродукцията. Интродукция е пренасяне на вид на ново място.")
    ]
  });

  /* ---------- 10. клас: произход на живота ---------- */
  add({
    id: "biology.g10.origin-life",
    lesson: [
      { type: "text", html: "<p>Хипотези за произхода на живота:</p><ul><li><b>креационизъм</b> — животът е създаден от висша сила; това е въпрос на вяра, не на научна проверка;</li><li><b>самозараждане</b> — живото непрекъснато възниква от неживото. Опровергано е с опити от <b>Франческо Реди</b> (1668 г.) и <b>Луи Пастьор</b> (колби с S-образно гърло, 1860-те г.);</li><li><b>панспермия</b> — зародишите на живота са донесени от Космоса. Не обяснява как е възникнал животът изобщо;</li><li><b>биохимична еволюция</b> — животът е възникнал на Земята от неживи вещества постепенно, чрез химични реакции.</li></ul>" },
      { type: "text", html: "<p>Според <b>Опарин и Холдейн</b> (1920-те г.) първичната атмосфера е била без свободен кислород: метан, амоняк, водород, водни пари. Под действие на мълнии и ултравиолетови лъчи са се образували прости органични вещества (аминокиселини, захари). Те се натрупали в океана — „първичен бульон“. Образували се капки — <b>коацервати</b>, а от тях — първите клетки.</p>" },
      { type: "example", html: "<p><b>Опитът на Милър</b> (1953 г.): Стенли Милър пропускал електрически искри през смес от метан, амоняк, водород и водни пари. След седмица в разтвора имало аминокиселини. Опитът показва, че органични вещества могат да се образуват от неорганични без участие на живи организми.</p>" },
      { type: "text", html: "<p>Земята е на около 4,6 млрд. години. Първите клетки са <b>прокариоти</b> — преди около 3,5 млрд. години. Те вероятно са били <b>анаеробни хетеротрофи</b>. Цианобактериите започнали фотосинтеза и в атмосферата се натрупал кислород, а по-късно — озоновият слой. Еукариотите се появили преди около 2 млрд. години. Според <b>ендосимбиотичната хипотеза</b> митохондриите и хлоропластите произхождат от бактерии, заживели в друга клетка.</p>" }
    ],
    exercises: [
      C("Кой учен опровергава самозараждането с колби с S-образно гърло?", ["Чарлз Дарвин", "Стенли Милър", "Луи Пастьор", "Грегор Мендел"], 2,
        ["Ученият е французин. Той е създал и ваксина срещу бяс.", "На него е кръстена пастьоризацията."],
        "Луи Пастьор показал, че в стерилен бульон, защитен от микроби, живот не се появява."),
      C("Какво показва опитът на Милър?", ["че органични вещества могат да се получат от неорганични без живи организми", "че животът е дошъл от Космоса", "че мухите се раждат от гнило месо", "че кислородът е бил основен газ в първичната атмосфера"], 0,
        ["Милър пропускал искри през смес от газове.", "Какво е намерил в разтвора след седмица?"],
        "Милър получил аминокиселини от неорганични газове. Значи органични вещества могат да възникнат без живи организми."),
      M("Кои газове е имало в първичната атмосфера според Опарин?", ["метан", "амоняк", "водород", "кислород", "водни пари"], [0, 1, 2, 4],
        ["Първичната атмосфера е била без свободен кислород.", "Четири отговора са верни."],
        "Метан, амоняк, водород и водни пари. Свободен кислород не е имало."),
      T("Как се нарича хипотезата, че зародишите на живота са донесени от Космоса?", ["панспермия", "панспермията"],
        ["„Пан“ значи „всичко, навсякъде“, а „сперма“ — „семе“.", "Думата започва с „пан…“."],
        "Това е хипотезата за панспермията."),
      N("Преди колко милиарда години е възникнала Земята? (приблизително, до десети)", 4.6,
        ["Числото е между 4 и 5.", "Около 4 и шест десети милиарда години."],
        "Земята е възникнала преди около 4,6 млрд. години.", null, 0.1),
      C("Кои са били първите клетки на Земята?", ["еукариоти", "многоклетъчни водорасли", "вируси", "прокариоти"], 3,
        ["Те са без оформено ядро.", "Такива са днешните бактерии."],
        "Първите клетки са прокариоти — преди около 3,5 млрд. години."),
      C("Откъде се е появил кислородът в атмосферата?", ["от вулканите", "от фотосинтезата на цианобактериите", "от мълниите", "от Космоса"], 1,
        ["Днес кислородът също се отделя от живи организми.", "Кой процес отделя кислород?"],
        "Кислородът се натрупал от фотосинтезата на цианобактериите."),
      T("Как се наричат капките от органични вещества, които Опарин смята за предшественици на клетките?", ["коацервати", "коацерват", "коацерватите"],
        ["Те се образуват в разтвор и имат граница с водата.", "Думата започва с „коацер…“."],
        "Това са коацерватите."),
      C("Какво твърди ендосимбиотичната хипотеза?", ["че ядрото е от вирус", "че митохондриите и хлоропластите произхождат от бактерии, заживели в друга клетка", "че животът е дошъл от Марс", "че всички клетки са еднакви"], 1,
        ["„Ендо“ значи „вътре“, а „симбиоза“ — „съвместен живот“.", "Митохондриите и хлоропластите имат собствена кръгла ДНК, като бактериите."],
        "Според нея митохондриите и хлоропластите са били бактерии, заживели в друга клетка.")
    ],
    generator: "bioLifeTimeline"
  });

  /* История на живота: кое е станало най-рано / най-късно (приблизителна възраст в млн. години) */
  var LIFE = [
    ["възникване на Земята", 4600], ["първите прокариоти", 3500], ["първите еукариоти", 2000],
    ["първите многоклетъчни животни", 600], ["първите сухоземни растения", 470], ["първите земноводни", 370],
    ["изчезването на динозаврите", 66], ["появата на Човек разумен", 0.3]
  ];
  G("bioLifeTimeline", function (rng) {
    var ev = shuffle(rng, LIFE).slice(0, 4), early = rng() < 0.5;
    var best = ev.slice().sort(function (a, b) { return early ? b[1] - a[1] : a[1] - b[1]; })[0];
    var ages = ev.slice().sort(function (a, b) { return b[1] - a[1]; }).map(function (e) {
      return e[0] + " — преди " + (e[1] >= 1000 ? fmt(e[1] / 1000) + " млрд." : e[1] >= 1 ? e[1] + " млн." : "300 000") + " г.";
    });
    var names = ev.map(function (e) { return e[0]; });
    return choiceEx(rng, "Кое е станало най-" + (early ? "рано" : "късно") + ": " + names.slice(0, 3).join(", ") + " или " + names[3] + "?", best[0], ev.filter(function (e) { return e !== best; }).map(function (e) { return e[0]; }),
      ["Животът е бил дълго само едноклетъчен и само във водата. Кое е по-просто, кое — по-сложно?", "Ред: Земя → прокариоти → еукариоти → многоклетъчни животни → сухоземни растения → земноводни → изчезване на динозаврите → Човек разумен."],
      "Приблизително: " + ages.join("; "));
  });

  /* ---------- 10. клас: произход на човека ---------- */
  add({
    id: "biology.g10.human-origin",
    lesson: [
      { type: "text", html: "<p>Човекът е бозайник от разред <b>Примати</b>. Най-близки роднини са му човекоподобните маймуни: шимпанзе, бонобо, горила, орангутан. Човекът <b>не произлиза</b> от днешните маймуни. Човекът и шимпанзето имат <b>общ прародител</b>, живял в Африка преди около 6–7 млн. години.</p>" },
      { type: "text", html: "<p>Етапи в еволюцията на човека:</p><ul><li><b>австралопитеци</b> (преди 4–2 млн. г., Африка) — ходели изправени, мозък около 450 cm<sup>3</sup>; известната „Люси“ е на около 3,2 млн. г.;</li><li><b>Човек умел</b> (Homo habilis) — първият от род Човек; с него свързват първите каменни оръдия;</li><li><b>Човек изправен</b> (Homo erectus, от около 1,9 млн. г.) — ползвал огъня и пръв излязъл от Африка;</li><li><b>неандерталец</b> — живял в Европа и Западна Азия през ледниковите епохи, погребвал мъртвите, изчезнал преди около 40 000 g.;</li><li><b>Човек разумен</b> (Homo sapiens) — появил се в Африка преди около 300 000 g. и се разселил по целия свят.</li></ul>" },
      { type: "example", html: "<p>Важни белези в еволюцията на човека: изправен вървеж, свободна ръка с противопоставен палец, голям мозък, реч, изработване на оръдия. Действат биологични фактори (мутации, естествен отбор) и социални (труд, общуване, живот в група).</p>" },
      { type: "tip", html: "<p>Всички днешни хора са един вид — <b>Homo sapiens</b>. Разликите в цвета на кожата са приспособления към силата на слънцето. Те не правят едни хора „по-висши“ от други.</p>" }
    ],
    exercises: [
      C("Къде според находките е възникнал човекът?", ["в Европа", "в Африка", "в Австралия", "в Америка"], 1,
        ["Там са намерени най-старите находки — и на австралопитеците.", "„Люси“ е намерена в Етиопия."],
        "Човекът е възникнал в Африка и после се е разселил по света."),
      C("Кой е първият представител на род Човек, с когото свързват първите каменни оръдия?", ["австралопитекът", "неандерталецът", "Човек умел (Homo habilis)", "Човек разумен"], 2,
        ["Името му на латински значи „умел“.", "Австралопитеците не са от род Човек (Homo)."],
        "Това е Човек умел (Homo habilis)."),
      T("Как се нарича видът на днешния човек на латински?", ["Homo sapiens", "хомо сапиенс", "сапиенс"],
        ["На български е „Човек разумен“.", "Homo s…"],
        "Видът ни е Homo sapiens — Човек разумен."),
      M("Кои белези са важни в еволюцията на човека?", ["изправен вървеж", "голям мозък", "реч", "дълга опашка", "свободна ръка с противопоставен палец"], [0, 1, 2, 4],
        ["Един белег няма при човека.", "Четири отговора са верни."],
        "Важни са изправеният вървеж, големият мозък, речта и свободната ръка."),
      C("Вярно ли е, че човекът произлиза от шимпанзето?", ["Да.", "Не — човекът и шимпанзето имат общ прародител.", "Да, преди 100 000 години.", "Не — човекът няма роднини сред животните."], 1,
        ["Шимпанзето също е еволюирало през милионите години.", "Двата вида са „братовчеди“, а не „родител и дете“."],
        "Не. Човекът и шимпанзето имат общ прародител, живял преди около 6–7 млн. години."),
      C("Кой е ползвал огъня и пръв е излязъл от Африка?", ["австралопитекът", "Човек изправен (Homo erectus)", "Човек умел (Homo habilis)", "шимпанзето"], 1,
        ["Той е живял от около 1,9 млн. години.", "Името му на латински значи „изправен“."],
        "Това е Човек изправен (Homo erectus)."),
      N("Приеми, че мозъкът на австралопитека е 450 cm<sup>3</sup>, а на днешния човек — 1350 cm<sup>3</sup>. Колко пъти е по-голям мозъкът на човека?", 3,
        ["Раздели по-голямото число на по-малкото.", "1350 : 450 = ?"],
        "1350 : 450 = 3. Мозъкът на човека е 3 пъти по-голям.", "пъти"),
      C("Преди колко години е изчезнал неандерталецът?", ["преди около 3 млн. години", "преди около 500 години", "преди около 40 000 години", "не е изчезнал"], 2,
        ["Той е живял по време на ледниковите епохи заедно с Човек разумен.", "Преди десетки хиляди години."],
        "Неандерталецът е изчезнал преди около 40 000 години."),
      C("Към кой разред бозайници принадлежи човекът?", ["Хищници", "Гризачи", "Примати", "Насекомоядни"], 2,
        ["В същия разред са маймуните.", "Името идва от латинската дума за „пръв“."],
        "Човекът е от разред Примати.")
    ],
    generator: "bioHominin"
  });

  /* Предшественици на човека: ред на появата и белези */
  var HOM = [
    ["австралопитек", 1, "Известната „Люси“ е от тази група."],
    ["Човек умел (Homo habilis)", 2, "С него свързват първите каменни оръдия."],
    ["Човек изправен (Homo erectus)", 3, "Ползвал огъня и пръв излязъл от Африка."],
    ["неандерталец", 4, "Живял в Европа през ледниковите епохи и изчезнал преди около 40 000 години."],
    ["Човек разумен (Homo sapiens)", 5, "Появил се в Африка преди около 300 000 години и се разселил по целия свят."]
  ];
  G("bioHominin", function (rng) {
    if (rng() < 0.5) {
      var h = pick(rng, HOM);
      return choiceEx(rng, "За кого се отнася описанието? " + h[2], h[0], shuffle(rng, HOM.filter(function (x) { return x !== h; })).map(function (x) { return x[0]; }),
        ["Помисли кой е най-древен, кой е първият от род Човек, кой е ползвал огъня и кой е живял в ледникова Европа.", "Ред: австралопитек → Човек умел → Човек изправен → неандерталец и Човек разумен."],
        "Описанието е за: " + h[0] + ".");
    }
    var set, ok = false;
    while (!ok) {
      set = shuffle(rng, HOM).slice(0, 3);
      ok = !(set.some(function (x) { return x[1] === 4; }) && set.some(function (x) { return x[1] === 5; }));
    }
    var early = rng() < 0.5, best = set.slice().sort(function (a, b) { return early ? a[1] - b[1] : b[1] - a[1]; })[0];
    return choiceEx(rng, "Кой се е появил най-" + (early ? "рано" : "късно") + ": " + set[0][0] + ", " + set[1][0] + " или " + set[2][0] + "?", best[0], set.filter(function (x) { return x !== best; }).map(function (x) { return x[0]; }),
      ["Австралопитеците са най-древни. После идват видовете от род Човек: първо този с първите оръдия, после този с огъня.", "Ред: австралопитек → Човек умел → Човек изправен → неандерталец → Човек разумен."],
      "Ред на появата: австралопитек → Човек умел → Човек изправен → неандерталец → Човек разумен. Отговор: " + best[0] + ".");
  });

  /* ---------- сглобяване: каталог + съдържание ---------- */
  var skills = [];
  CAT.forEach(function (c) {
    var s = CONTENT[c.id], o = { id: c.id, subject: S, unitId: c.unitId, grade: c.grade, order: c.order,
      title: c.title, summary: c.summary, prereqs: c.prereqs, source: c.source };
    if (s) { o.lesson = s.lesson; o.exercises = s.exercises; if (s.generator) o.generator = s.generator; }
    else o.planned = true;
    skills.push(o);
  });
  K.registerSkills(skills);
})(window.KOREN);
