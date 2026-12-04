/* Корен — Технологии и предприемачество, 1.–10. клас. Собственик: агент „Технологии и предприемачество“.
   v0.4: каталог на всички умения по класове (CAT) и съдържание (add). Умение без съдържание е planned.
   Източници: Наредба 5, прил. 20 (ДОС), стр. 133–141; учебни програми по ТП за 4.–9. клас
   (koren/sources/mon/other-subjects.json, topics.jsonl). За 1.–3. и 10. клас няма програма по класове:
   класът е по памет (source.note „клас по памет — за проверка“).
   Задачите са само знания, понятия, подреждане на стъпки и малки сметки. Безопасност — само правила,
   без опасни опити. Сборка: koren/tmp/tech/build.sh от частите в koren/tmp/tech/. */
(function (K) {
  "use strict";
  var S = "tech";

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
  /* урок: L("текст", "пример", "съвет") → блокове; празен низ се прескача */
  function L(text, example, tip, text2) {
    var out = [{ type: "text", html: text }];
    if (text2) out.push({ type: "text", html: text2 });
    if (example) out.push({ type: "example", html: example });
    if (tip) out.push({ type: "tip", html: tip });
    return out;
  }

  /* ---------- помощни функции за генераторите ---------- */
  function ri(rng, a, b) { return a + Math.floor(rng() * (b - a + 1)); }
  function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
  function shuffle(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function round(x, d) { var p = Math.pow(10, d == null ? 2 : d); return Math.round(x * p + (x >= 0 ? 1e-9 : -1e-9)) / p; }
  /* число за показване: десетична запетая; хилядите с интервал при 5+ цифри */
  function fmt(x) {
    var s = String(round(x, 4)), neg = s.charAt(0) === "-";
    if (neg) s = s.slice(1);
    var parts = s.split("."), ip = parts[0];
    if (ip.length > 4) ip = ip.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return (neg ? "−" : "") + ip + (parts[1] ? "," + parts[1] : "");
  }
  /* пари с два знака след запетаята: 3.5 → „3,50“ */
  function eur(x) { var r = round(x, 2); return r % 1 === 0 ? fmt(r) : fmt(r).replace(/,(\d)$/, ",$10"); }
  function num(prompt, answer, hints, explanation, unit, tol) {
    var e = { type: "number", prompt: prompt, answer: answer, hints: hints, explanation: explanation };
    if (unit) e.unit = unit;
    if (tol != null) e.tolerance = tol;
    else if (answer % 1 !== 0) e.tolerance = 0.001;
    return e;
  }
  /* задача с избор: верният + различни грешни, разбъркани */
  function choiceEx(rng, prompt, correct, wrong, hints, explanation) {
    var opts = [String(correct)];
    for (var i = 0; i < wrong.length && opts.length < 4; i++) {
      var w = String(wrong[i]);
      if (opts.indexOf(w) < 0) opts.push(w);
    }
    var sh = shuffle(rng, opts);
    return { type: "choice", prompt: prompt, choices: sh, answer: sh.indexOf(String(correct)), hints: hints, explanation: explanation };
  }

  K.registerSubject({ id: "tech", name: "Технологии и предприемачество", color: "#C76A00", icon: "🔧" });

  /* =================== КАТАЛОГ =================== */
  var D20 = "Наредба 5, прил. 20", NOTE = "клас по памет — за проверка";
  function UP(g) { return "УП Технологии и предприемачество, " + g + " кл."; }

  K.registerUnits([
    { id: "tech.g1.making", subject: S, title: "Материали и инструменти", grade: 1, order: 1 },
    { id: "tech.g1.life", subject: S, title: "Уреди, пари и професии", grade: 1, order: 2 },
    { id: "tech.g2.making", subject: S, title: "Свойства, план и сглобяване", grade: 2, order: 1 },
    { id: "tech.g2.life", subject: S, title: "Грижи, стоки и пари", grade: 2, order: 2 },
    { id: "tech.g3.design", subject: S, title: "Скици, машини и конструкции", grade: 3, order: 1 },
    { id: "tech.g3.society", subject: S, title: "Техника, бюджет и екип", grade: 3, order: 2 },
    { id: "tech.g4.planning", subject: S, title: "Планиране и обработка", grade: 4, order: 1 },
    { id: "tech.g4.tools", subject: S, title: "Инструменти и материали", grade: 4, order: 2 },
    { id: "tech.g4.devices", subject: S, title: "Уреди, машини, механизми", grade: 4, order: 3 },
    { id: "tech.g4.economy", subject: S, title: "Професии и предприемачество", grade: 4, order: 4 },
    { id: "tech.g4.models", subject: S, title: "Конструкции и модели", grade: 4, order: 5 },
    { id: "tech.g5.design", subject: S, title: "Проектиране и конструиране", grade: 5, order: 1 },
    { id: "tech.g5.technics", subject: S, title: "Техника", grade: 5, order: 2 },
    { id: "tech.g5.technology", subject: S, title: "Технологии: материали и храна", grade: 5, order: 3 },
    { id: "tech.g5.economy", subject: S, title: "Комуникации, контрол и икономика", grade: 5, order: 4 },
    { id: "tech.g6.design", subject: S, title: "Проектиране и качество", grade: 6, order: 1 },
    { id: "tech.g6.technics", subject: S, title: "Техника в дома и в работилницата", grade: 6, order: 2 },
    { id: "tech.g6.technology", subject: S, title: "Технологии: метали и храна", grade: 6, order: 3 },
    { id: "tech.g6.control", subject: S, title: "Комуникации и контрол", grade: 6, order: 4 },
    { id: "tech.g6.economy", subject: S, title: "Икономика", grade: 6, order: 5 },
    { id: "tech.g6.nature", subject: S, title: "Природата в дома", grade: 6, order: 6 },
    { id: "tech.g7.design", subject: S, title: "Проектиране и конструиране", grade: 7, order: 1 },
    { id: "tech.g7.technics", subject: S, title: "Техника", grade: 7, order: 2 },
    { id: "tech.g7.technology", subject: S, title: "Технологии", grade: 7, order: 3 },
    { id: "tech.g7.control", subject: S, title: "Комуникации и контрол", grade: 7, order: 4 },
    { id: "tech.g7.economy", subject: S, title: "Икономика и кариера", grade: 7, order: 5 },
    { id: "tech.g7.nature", subject: S, title: "Природата в дома", grade: 7, order: 6 },
    { id: "tech.g8.career", subject: S, title: "Професия и кариера", grade: 8, order: 1 },
    { id: "tech.g8.market", subject: S, title: "Пазарна икономика", grade: 8, order: 2 },
    { id: "tech.g8.process", subject: S, title: "Предприемачески процес", grade: 8, order: 3 },
    { id: "tech.g8.technology", subject: S, title: "Технологии", grade: 8, order: 4 },
    { id: "tech.g8.initiative", subject: S, title: "Предприемаческа инициатива", grade: 8, order: 5 },
    { id: "tech.g9.career", subject: S, title: "Професия и кариера", grade: 9, order: 1 },
    { id: "tech.g9.market", subject: S, title: "Пазарна икономика", grade: 9, order: 2 },
    { id: "tech.g9.process", subject: S, title: "Предприемачески процес", grade: 9, order: 3 },
    { id: "tech.g9.technology", subject: S, title: "Технологии", grade: 9, order: 4 },
    { id: "tech.g9.initiative", subject: S, title: "Предприемаческа инициатива", grade: 9, order: 5 },
    { id: "tech.g10.career", subject: S, title: "Образование и кариера", grade: 10, order: 1 },
    { id: "tech.g10.economy", subject: S, title: "Икономика", grade: 10, order: 2 },
    { id: "tech.g10.business", subject: S, title: "Предприемачество и собствен бизнес", grade: 10, order: 3 }
  ]);

  /* R(id, раздел, клас, ред, заглавие, summary, prereqs, страница, тема[, документ, бележка]) */
  var CAT = [];
  function R(id, unitId, grade, order, title, summary, prereqs, page, topic, doc, note) {
    var src = { doc: doc || D20, page: page, topic: topic };
    var nt = note != null ? note : (doc ? "" : NOTE);
    if (nt) src.note = nt;
    CAT.push({ id: id, unitId: unitId, grade: grade, order: order, title: title, summary: summary, prereqs: prereqs, source: src });
  }
  var TE = "Техника и безопасност", TH = "Технологии", IP = "Инициативност и предприемчивост", KM = "Конструиране и моделиране";

  /* ---- 1. клас (Наредба 5, начален етап; клас по памет) ---- */
  R("tech.g1.materials", "tech.g1.making", 1, 1, "Материали около нас",
    "Разпознаваш хартия, картон, плат, дърво, пластмаса и пластилин и казваш от какво е направен предметът.",
    [], 134, TH);
  R("tech.g1.tools-safety", "tech.g1.making", 1, 2, "Ножица и лепило: пази се",
    "Знаеш правилата за безопасна работа с ножица, лепило и други инструменти.",
    ["tech.g1.materials"], 134, TE);
  R("tech.g1.paper-craft", "tech.g1.making", 1, 3, "Сгъваме, режем, лепим",
    "Подреждаш стъпките при изработване на изделие от хартия.",
    ["tech.g1.tools-safety"], 134, TH);
  R("tech.g1.appliances", "tech.g1.life", 1, 4, "Уредите у дома",
    "Знаеш за какво служат хладилникът, пералнята, прахосмукачката и как се пазим от тока.",
    [], 134, TE);
  R("tech.g1.goods-money", "tech.g1.life", 1, 5, "Купуваме и продаваме",
    "Разбираш, че стоките се правят, разменят и продават, и смяташ малки покупки в евро.",
    ["math.g1.money"], 135, IP);
  R("tech.g1.jobs", "tech.g1.life", 1, 6, "Кой какво работи",
    "Свързваш професии с това, което правят хората, и с инструментите им.",
    [], 135, IP);

  /* ---- 2. клас ---- */
  R("tech.g2.properties", "tech.g2.making", 2, 1, "Свойства на материалите",
    "Сравняваш материали по здравина, гъвкавост, прозрачност и водоустойчивост и избираш подходящия.",
    ["tech.g1.materials"], 135, KM);
  R("tech.g2.plan", "tech.g2.making", 2, 2, "План на изделието",
    "Подреждаш етапите на работа: идея, материали, изработване, проверка.",
    ["tech.g1.paper-craft"], 135, KM);
  R("tech.g2.joining", "tech.g2.making", 2, 3, "Как свързваме части",
    "Познаваш начини да свържеш части: лепене, шиене, връзване, прорез и кламер.",
    ["tech.g2.properties"], 135, KM);
  R("tech.g2.plants-pets", "tech.g2.life", 2, 4, "Грижа за растения и домашни любимци",
    "Изброяваш правилата за отглеждане на стайни растения и домашни животни.",
    [], 134, TH);
  R("tech.g2.goods-services", "tech.g2.life", 2, 5, "Стоки и услуги",
    "Различаваш стока от услуга и свързваш производството с нуждите на хората.",
    ["tech.g1.goods-money", "tech.g1.jobs"], 135, IP);
  R("tech.g2.earn-spend", "tech.g2.life", 2, 6, "Труд, доход и разход",
    "Разбираш, че с труд се печелят пари, и смяташ доходи и разходи до 100 евро.",
    ["tech.g2.goods-services", "math.arith.add-sub-100"], 134, IP);

  /* ---- 3. клас ---- */
  R("tech.g3.sketch", "tech.g3.design", 3, 1, "Скица и техническа рисунка",
    "Разбираш какво е скица и как от нея се четат размерите на изделие.",
    ["tech.g2.plan"], 135, KM);
  R("tech.g3.machines", "tech.g3.design", 3, 2, "Машини и механизми",
    "Познаваш прости механизми — колело, лост, макара — и за какво служат машините.",
    ["tech.g1.appliances"], 133, TE);
  R("tech.g3.strength", "tech.g3.design", 3, 3, "Здрава и устойчива конструкция",
    "Знаеш защо широката основа и триъгълниците правят конструкцията здрава и устойчива.",
    ["tech.g2.properties", "tech.g2.joining"], 135, KM);
  R("tech.g3.info-tech", "tech.g3.society", 3, 4, "Информационните технологии около нас",
    "Познаваш устройства за предаване и пазене на информация и защо са важни.",
    ["tech.g1.appliances"], 134, TH);
  R("tech.g3.tech-impact", "tech.g3.society", 3, 5, "Техниката: полза и вреда",
    "Даваш примери как техниката помага на хората и как може да вреди на човека и природата.",
    ["tech.g3.machines"], 134, TH);
  R("tech.g3.family-budget", "tech.g3.society", 3, 6, "Семеен бюджет",
    "Знаеш какво са доходи, разходи и спестявания и смяташ малък семеен бюджет.",
    ["tech.g2.earn-spend", "math.g3.add-sub-1000"], 135, IP);
  R("tech.g3.teamwork", "tech.g3.society", 3, 7, "Работа в екип и инициатива",
    "Знаеш правилата за работа в екип и как една идея помага на общността.",
    ["tech.g2.plan"], 135, IP);

  /* ---- 4. клас (УП ТП, 4 кл.) ---- */
  var U4 = UP(4), T41 = "1. Планиране и обработка", T42 = "2. Инструменти и материали", T43 = "3. Уреди, машини, механизми",
    T44 = "4. Професии и предприемачество", T45 = "5. Конструкции и модели";
  R("tech.g4.process", "tech.g4.planning", 4, 1, "Технологичен процес и контрол на качеството",
    "Планираш етапите на изработване и проверяваш качеството на готовото изделие.",
    ["tech.g2.plan", "tech.g3.sketch"], 4, T41, U4);
  R("tech.g4.food", "tech.g4.planning", 4, 2, "Студена и топлинна обработка на храна",
    "Различаваш студена от топлинна обработка и подреждаш стъпките на проста рецепта.",
    [], 4, T41, U4);
  R("tech.g4.planting", "tech.g4.planning", 4, 3, "Посаждане и посяване на цветя",
    "Подреждаш стъпките при посаждане и посяване и знаеш от какво има нужда растението.",
    ["tech.g2.plants-pets"], 4, T41, U4);
  R("tech.g4.durability", "tech.g4.tools", 4, 4, "Трайни материали и рециклиране",
    "Различаваш материали с голяма и малка трайност и знаеш кои се рециклират.",
    ["tech.g2.properties"], 4, T42, U4);
  R("tech.g4.operations", "tech.g4.tools", 4, 5, "Рязане, огъване, пробиване",
    "Знаеш операциите при обработка на хартия, картон, фолио и тел и правилата за безопасност.",
    ["tech.g1.tools-safety", "tech.g4.durability"], 4, T42, U4);
  R("tech.g4.energy", "tech.g4.devices", 4, 6, "Енергия за уредите и машините",
    "Даваш примери откъде уредите и машините вземат енергия.",
    ["tech.g3.machines", "nature.g4.energy"], 5, T43, U4);
  R("tech.g4.appliance-safety", "tech.g4.devices", 4, 7, "Безопасно с електроуредите",
    "Знаеш правилата за безопасна работа с печка, ютия и дигитални устройства.",
    ["tech.g1.appliances", "tech.g4.energy"], 5, T43, U4);
  R("tech.g4.money-taxes", "tech.g4.economy", 4, 8, "Пари, данъци и обществени услуги",
    "Разбираш как се движат парите и защо данъците плащат за училища, болници и транспорт.",
    ["tech.g3.family-budget"], 5, T44, U4);
  R("tech.g4.bank", "tech.g4.economy", 4, 9, "Банка: спестяване и заем",
    "Знаеш, че банката пази пари и дава заеми, и смяташ прости спестявания.",
    ["tech.g4.money-taxes", "math.arith.multiplication-table"], 5, T44, U4);
  R("tech.g4.local-jobs", "tech.g4.economy", 4, 10, "Предприятия и професии в региона",
    "Свързваш предприятия с професиите на хората в тях и с това, което произвеждат.",
    ["tech.g1.jobs", "tech.g2.goods-services"], 5, T44, U4);
  R("tech.g4.inclined-plane", "tech.g4.models", 4, 11, "Наклонена равнина",
    "Знаеш, че по-дългият и по-полегат наклон иска по-малко сила, и даваш примери.",
    ["tech.g3.machines", "tech.g3.strength"], 5, T45, U4);
  R("tech.g4.read-drawing", "tech.g4.models", 4, 12, "Размери от рисунка и чертеж",
    "Четеш размерите на изделие от чертеж и смяташ колко материал е нужен.",
    ["tech.g3.sketch", "math.geometry.perimeter", "math.geometry.area-rectangle"], 5, T45, U4);

  /* ---- 5. клас (УП ТП, 5 кл.) ---- */
  var U5 = UP(5);
  R("tech.g5.views", "tech.g5.design", 5, 1, "Изгледи на детайл",
    "Определяш изгледа отпред, отгоре и отляво на детайл с проста форма.",
    ["tech.g4.read-drawing"], 3, "Изобразяване на изгледи", U5);
  R("tech.g5.scale-lines", "tech.g5.design", 5, 2, "Мащаб и линии в чертежа",
    "Смяташ истинския размер по мащаба и познаваш видовете линии в чертежа.",
    ["tech.g5.views", "math.arith.division", "geography.g5.scale-types"], 3, "Изобразяване на изгледи", U5);
  R("tech.g5.construction", "tech.g5.design", 5, 3, "Функция и конструкция",
    "Свързваш предназначението на предмета с неговата конструкция и с етапите на конструирането.",
    ["tech.g3.strength", "tech.g4.process"], 3, "Конструкции и конструктивен анализ", U5);
  R("tech.g5.measuring", "tech.g5.technics", 5, 4, "Измерване на дължина и маса",
    "Измерваш с линийка, шублер и везна с точност до 1 мм и 1 г и превръщаш мерни единици.",
    ["math.g3.mm-km", "math.g3.gram-ton"], 4, "1. Инструменти за измерване и ръчна обработка", U5);
  R("tech.g5.hand-tools", "tech.g5.technics", 5, 5, "Ръчни инструменти и безопасност",
    "Знаеш за какво служат ръчните инструменти и правилата за безопасна работа с тях.",
    ["tech.g4.operations"], 4, "1. Инструменти за измерване и ръчна обработка", U5);
  R("tech.g5.appliances", "tech.g5.technics", 5, 6, "Битова техника",
    "Описваш как работят шевна и перална машина, печка и кухненски робот и как се поддържат.",
    ["tech.g4.appliance-safety"], 4, "Битова техника", U5);
  R("tech.g5.joints", "tech.g5.technology", 5, 7, "Разглобяеми и неразглобяеми съединения",
    "Различаваш разглобяеми от неразглобяеми съединения и избираш подходящото.",
    ["tech.g2.joining", "tech.g5.construction"], 4, "Съединяване на детайли", U5);
  R("tech.g5.wood", "tech.g5.technology", 5, 8, "Изделия от дървесни материали",
    "Познаваш дървесните материали, свойствата им и реда на операциите при обработка.",
    ["tech.g5.hand-tools", "tech.g5.joints"], 4, "Изработване на изделия от дървесни материали", U5);
  R("tech.g5.textile", "tech.g5.technology", 5, 9, "Текстил и кожа",
    "Познаваш конци, прежди, тъкани и кожи, естествени и изкуствени влакна.",
    ["tech.g4.durability"], 5, "Изработване на изделия от текстил и кожи", U5);
  R("tech.g5.healthy-food", "tech.g5.technology", 5, 10, "Здравословно хранене и етикетът на храната",
    "Познаваш хранителните вещества, четеш етикета и смяташ енергийната стойност на порция.",
    ["nature.g3.healthy-food", "tech.g4.food"], 5, "Храна и здравословно хранене", U5);
  R("tech.g5.boil-bake", "tech.g5.technology", 5, 11, "Варене и печене",
    "Знаеш какво е топлинна обработка, подреждаш стъпките на рецепта и пазиш правилата в кухнята.",
    ["tech.g5.healthy-food"], 5, "Приготвяне на ястия чрез варене и печене", U5);
  R("tech.g5.communication", "tech.g5.economy", 5, 12, "Средства за комуникация и контрол",
    "Различаваш уреди за визуална и гласова комуникация и уреди за контрол: термометър, касов апарат, баркод.",
    ["tech.g3.info-tech"], 6, "Средства за визуална и гласова комуникация; Средства за контрол", U5);
  R("tech.g5.economy", "tech.g5.economy", 5, 13, "Ресурси, производство, търговия и услуги",
    "Знаеш, че ресурсите са ограничени, и различаваш производство, търговия и услуги.",
    ["tech.g2.goods-services", "tech.g4.local-jobs"], 6, "Ресурси; Производство, търговия и услуги", U5);
  R("tech.g5.budget", "tech.g5.economy", 5, 14, "Личен бюджет: доходи и разходи",
    "Различаваш видовете доходи и разходи и планираш личен бюджет и спестяване.",
    ["tech.g3.family-budget", "math.decimals.add-sub"], 6, "Бюджет", U5);

  /* ---- 6. клас (УП ТП, 6 кл.) ---- */
  var U6 = UP(6);
  R("tech.g6.sections", "tech.g6.design", 6, 1, "Разрез и сечение",
    "Разбираш какво показват разрезът и сечението и как се изобразяват.",
    ["tech.g5.views"], 3, "Изобразяване на разрези и сечения", U6);
  R("tech.g6.quality", "tech.g6.design", 6, 2, "Качество и ергономия",
    "Оценяваш изделие по критерии за качество и по удобство за човека (ергономия).",
    ["tech.g4.process", "tech.g5.construction"], 3, "Качество на изделията", U6);
  R("tech.g6.home-electric", "tech.g6.technics", 6, 3, "Електрическата инсталация в дома",
    "Познаваш частите на жилищната инсталация — предпазител, прекъсвач, контакт — и консуматорите.",
    ["nature.g6.circuits", "tech.g4.appliance-safety"], 4, "Енергийни разходи и жилищни инсталации", U6);
  R("tech.g6.energy-cost", "tech.g6.technics", 6, 4, "Енергийни разходи и пестене на енергия",
    "Смяташ изразходваната енергия в киловатчасове и цената ѝ и знаеш как се пести енергия.",
    ["tech.g6.home-electric", "math.decimals.multiply-divide"], 4, "Енергийни разходи и жилищни инсталации", U6);
  R("tech.g6.drill", "tech.g6.technics", 6, 5, "Пробиване, нитоване и спояване",
    "Познаваш пробивната машина, нита и спойката и правилата за безопасна работа.",
    ["tech.g5.hand-tools", "tech.g5.joints"], 4, "Обработваща техника; Съединяване на детайли", U6);
  R("tech.g6.metals", "tech.g6.technology", 6, 6, "Изделия от метални материали",
    "Познаваш формите и свойствата на металните материали и инструментите за обработката им.",
    ["tech.g6.drill"], 4, "Изработване на изделия от метални материали", U6);
  R("tech.g6.tech-card", "tech.g6.technology", 6, 7, "Технологична карта",
    "Подреждаш операциите в технологична карта: какво, с какви инструменти и в какъв ред.",
    ["tech.g6.metals", "tech.g5.wood"], 4, "Изработване на изделия от метални материали", U6);
  R("tech.g6.combined", "tech.g6.technology", 6, 8, "Изделия от комбинирани материали",
    "Комбинираш материали според свойствата им и познаваш техники за украса.",
    ["tech.g5.textile", "tech.g6.metals"], 5, "Изработване на изделия чрез комбиниране на материали", U6);
  R("tech.g6.fry-stew", "tech.g6.technology", 6, 9, "Пържене и задушаване",
    "Различаваш пържене от задушаване, знаеш кое е по-здравословно и как се пести енергия.",
    ["tech.g5.boil-bake"], 5, "Приготвяне на ястия чрез пържене и задушаване", U6);
  R("tech.g6.meters", "tech.g6.control", 6, 10, "Електромер, водомер, топломер",
    "Отчиташ показанията на уредите и смяташ разхода на вода и енергия и сметката.",
    ["tech.g6.energy-cost"], 5, "Дигитални средства за контрол", U6);
  R("tech.g6.alarm", "tech.g6.control", 6, 11, "Сигнална и охранителна инсталация",
    "Познаваш домофона, видеофона и датчиците и как работи охранителната инсталация.",
    ["tech.g6.home-electric"], 5, "Сигнална и охранителна инсталация", U6);
  R("tech.g6.division-of-labor", "tech.g6.economy", 6, 12, "Специализация и разделение на труда",
    "Обясняваш защо разделението на труда прави производството по-бързо и даваш примери.",
    ["tech.g5.economy", "tech.g3.teamwork"], 6, "1. Специализация и разделение на труда", U6);
  R("tech.g6.cost-price", "tech.g6.economy", 6, 13, "Себестойност, цена и печалба",
    "Смяташ себестойност, цена и печалба на изделие и сравняваш продукти по цена и качество.",
    ["tech.g6.division-of-labor", "math.percent.intro"], 6, "Себестойност и цена на продукция", U6);
  R("tech.g6.family-budget", "tech.g6.economy", 6, 14, "Семеен бюджет: варианти",
    "Групираш доходите и разходите в семейния бюджет и сравняваш варианти.",
    ["tech.g5.budget", "math.percent.problems"], 6, "Бюджет", U6);
  R("tech.g6.entrepreneur", "tech.g6.economy", 6, 15, "Предприемач и предприемачество",
    "Описваш качествата на предприемача и ролята му за новото в икономиката.",
    ["tech.g6.cost-price"], 6, "Предприемачество", U6);
  R("tech.g6.vegetables", "tech.g6.nature", 6, 16, "Отглеждане на плодове и зеленчуци",
    "Познаваш аграрните дейности, парника и екологичните норми при отглеждане на растения.",
    ["tech.g4.planting"], 6, "Отглеждане на плодове и зеленчуци", U6);

  /* ---- 7. клас (УП ТП, 7 кл.) ---- */
  var U7 = UP(7);
  R("tech.g7.projections", "tech.g7.design", 7, 1, "Правоъгълно проектиране",
    "Разбираш проекциите върху проекционни равнини и четеш прост чертеж с размери.",
    ["tech.g6.sections"], 3, "Проектиране на технически обекти", U7);
  R("tech.g7.cad", "tech.g7.design", 7, 2, "Компютърна графика и проектиране",
    "Познаваш програмите за проектиране, плотера и компютърната симулация.",
    ["tech.g7.projections"], 4, "Компютърна графика", U7);
  R("tech.g7.instruments", "tech.g7.technics", 7, 3, "Измервателни уреди",
    "Познаваш манометър, барометър, шублер и микрометър и отчиташ размер с точност до 0,1 и 0,01 мм.",
    ["tech.g5.measuring", "math.decimals.add-sub"], 4, "Измервателни уреди", U7);
  R("tech.g7.machine-elements", "tech.g7.technics", 7, 4, "Градивни елементи и зъбни предавки",
    "Различаваш винт, болт, гайка, лагер, вал и зъбно колело и смяташ предавателно число.",
    ["tech.g5.joints", "math.ratio.proportion"], 4, "Градивни елементи на технически обекти", U7);
  R("tech.g7.electronics", "tech.g7.technics", 7, 5, "Електронни елементи",
    "Различаваш диод, транзистор, интегрална схема и микропроцесор и знаеш какво прави токоизправителят.",
    ["tech.g6.home-electric", "physics.electricity.circuit"], 4, "Електронни елементи и схеми", U7);
  R("tech.g7.machines", "tech.g7.technics", 7, 6, "Обработваща и монтажна техника",
    "Различаваш машините за дървесина и метал и ръчните, полуавтоматичните и автоматичните машини.",
    ["tech.g6.drill"], 5, "Обработваща и монтажна техника", U7);
  R("tech.g7.finishing", "tech.g7.technology", 7, 7, "Монтажни и довършителни операции",
    "Познаваш шлифоване, полиране, боядисване, лакиране и предпазните средства.",
    ["tech.g7.machines", "tech.g7.machine-elements"], 5, "Монтажни и довършителни операции", U7);
  R("tech.g7.cooking", "tech.g7.technology", 7, 8, "Комбинирана топлинна обработка и безопасност в кухнята",
    "Познаваш комбинираната топлинна обработка и как да предотвратиш пожар при пържене.",
    ["tech.g6.fry-stew"], 5, "Приготвяне на ястия чрез комбинирана топлинна обработка", U7);
  R("tech.g7.food-storage", "tech.g7.technology", 7, 9, "Съхраняване на храни",
    "Познаваш охлаждане, замразяване, пастьоризация и стерилизация и правилата за пазене на храна.",
    ["tech.g7.cooking"], 5, "Съхраняване на хранителни продукти", U7);
  R("tech.g7.communication", "tech.g7.control", 7, 10, "Комуникационни системи",
    "Познаваш мобилните и сателитните комуникации и разликата между аналогов и цифров сигнал.",
    ["tech.g5.communication"], 6, "Устройства и системи", U7);
  R("tech.g7.automation", "tech.g7.control", 7, 11, "Автоматичен контрол и управление",
    "Разпознаваш датчик, управляващо устройство и изпълнител в автоматично устройство.",
    ["tech.g7.electronics", "tech.g6.alarm"], 6, "Електронни устройства", U7);
  R("tech.g7.firm", "tech.g7.economy", 7, 12, "Фирма, реклама и маркетинг",
    "Описваш фирмата, стъпките за създаването ѝ, фирмения знак и рекламата.",
    ["tech.g6.entrepreneur"], 6, "Фирма", U7);
  R("tech.g7.firm-budget", "tech.g7.economy", 7, 13, "Бюджет на фирма",
    "Групираш приходите и разходите на фирма и смяташ печалба или загуба.",
    ["tech.g7.firm", "tech.g6.cost-price"], 6, "Бюджет", U7);
  R("tech.g7.career", "tech.g7.economy", 7, 14, "Професия и кариера",
    "Различаваш професии в производството, търговията и услугите и свързваш избора със силните си страни.",
    ["tech.g4.local-jobs", "tech.g6.division-of-labor"], 7, "Професия и кариера", U7);
  R("tech.g7.agro", "tech.g7.nature", 7, 15, "Агротехника и екологично стопанство",
    "Познаваш машините в земеделието — плуг, култиватор, сеялка, комбайн — и екологичното стопанство.",
    ["tech.g6.vegetables"], 7, "Агро- и зоотехнически дейности; Екологично стопанство", U7);

  /* ---- 8. клас (УП ТП, 8 кл.) ---- */
  var U8 = UP(8);
  R("tech.g8.work", "tech.g8.career", 8, 1, "Професии и трудова среда",
    "Различаваш предмет на труда, средства на труда, работно място и трудова среда.",
    ["tech.g7.career"], 5, "Професии и трудова среда", U8);
  R("tech.g8.motivation", "tech.g8.career", 8, 2, "Интереси, мотиви и избор на професия",
    "Свързваш интересите, силните страни и типа личност с подходящи професии.",
    ["tech.g8.work"], 5, "Професионален избор; Професионално развитие и кариера", U8);
  R("tech.g8.choices", "tech.g8.market", 8, 3, "Икономически избор и алтернативен разход",
    "Обясняваш основните въпроси „какво, как, за кого“ и намираш алтернативния разход на избор.",
    ["tech.g5.economy"], 6, "Икономика и инициатива", U8);
  R("tech.g8.systems", "tech.g8.market", 8, 4, "Икономически системи",
    "Различаваш традиционна, командна, пазарна и смесена икономика.",
    ["tech.g8.choices"], 6, "Икономически системи", U8);
  R("tech.g8.circular-flow", "tech.g8.market", 8, 5, "Кръгооборот и функции на парите",
    "Описваш потоците пари, продукти и ресурси между домакинства и фирми и функциите на парите.",
    ["tech.g8.systems"], 6, "Опростен модел на кръгообразен поток", U8);
  R("tech.g8.supply-demand", "tech.g8.market", 8, 6, "Търсене, предлагане и пазарно равновесие",
    "Знаеш законите на търсенето и предлагането и намираш равновесната цена.",
    ["tech.g8.circular-flow", "math.equations.linear-two-step"], 6, "Четирите стълба на свободната стопанска инициатива. Пазарен механизъм", U8);
  R("tech.g8.savings", "tech.g8.market", 8, 7, "Спестяване, лихва и кредит",
    "Различаваш потребител, спестител и инвеститор и смяташ проста лихва.",
    ["tech.g8.circular-flow", "math.g7.interest"], 7, "Потребители, спестители, инвеститори", U8);
  R("tech.g8.instruments", "tech.g8.market", 8, 8, "Кредити, акции и облигации",
    "Обясняваш разликите между кредит, акция и облигация и източниците на финансиране.",
    ["tech.g8.savings"], 7, "Финансиране на предприятието", U8);
  R("tech.g8.labor-market", "tech.g8.market", 8, 9, "Пазар на труда",
    "Обясняваш търсенето и предлагането на труд и смяташ равнище на безработица.",
    ["tech.g8.supply-demand", "math.percent.problems"], 7, "Пазар на труда. Търсене и предлагане на труд", U8);
  R("tech.g8.business-env", "tech.g8.process", 8, 10, "Предприемач, бизнес среда и заинтересовани страни",
    "Описваш бизнес средата, пазарите на ресурси и заинтересованите страни.",
    ["tech.g6.entrepreneur", "tech.g8.circular-flow"], 7, "Предприемаческа дейност и бизнес среда", U8);
  R("tech.g8.quality", "tech.g8.technology", 8, 11, "Стандартизация и качество",
    "Различаваш критерии и показатели за качество и обясняваш ролята на стандартите.",
    ["tech.g6.quality"], 8, "Стандартизация и качество", U8);
  R("tech.g8.planning", "tech.g8.technology", 8, 12, "Технологично планиране и екоматериали",
    "Различаваш материални, енергийни и информационни технологии и ползата от екоматериалите.",
    ["tech.g6.tech-card", "tech.g8.quality"], 8, "Технологично планиране и проектиране; Екоматериали", U8);
  R("tech.g8.legal-forms", "tech.g8.initiative", 8, 13, "Малки и средни предприятия и правни форми",
    "Различаваш ЕТ, ЕООД, ООД, АД и кооперация и микро, малко и средно предприятие.",
    ["tech.g7.firm", "tech.g8.business-env"], 9, "Малките и средните предприятия – двигател на съвременния бизнес", U8);
  R("tech.g8.business-idea", "tech.g8.initiative", 8, 14, "Бизнес идея: откриване и оценка",
    "Познаваш „мозъчна атака“ и експертна оценка и избираш идея по критерии с точки.",
    ["tech.g8.business-env"], 9, "Стандартни и нестандартни методи за откриване на бизнес идея; Оценка на бизнес идея", U8);

  /* ---- 9. клас (УП ТП, 9 кл.) ---- */
  var U9 = UP(9);
  R("tech.g9.qualification", "tech.g9.career", 9, 1, "Професия, специалност и квалификация",
    "Различаваш професия от специалност и знаеш как да избереш източници за кариерно решение.",
    ["tech.g8.motivation"], 5, "Професия и трудова среда; Професионален избор", U9);
  R("tech.g9.state", "tech.g9.market", 9, 2, "Държавата и държавният бюджет",
    "Обясняваш ролята на държавата в икономиката и смяташ дефицит или излишък на бюджета.",
    ["tech.g8.circular-flow", "tech.g6.family-budget"], 6, "Държавата и нейният бюджет", U9);
  R("tech.g9.taxes", "tech.g9.market", 9, 3, "Данъци: преки и косвени",
    "Различаваш видовете данъци и смяташ ДДС и данък върху дохода.",
    ["tech.g9.state", "tech.g4.money-taxes"], 6, "Държавата и нейният бюджет", U9);
  R("tech.g9.competition", "tech.g9.market", 9, 4, "Конкуренция и монопол",
    "Различаваш съвършена конкуренция, олигопол и монопол и защо се пази конкуренцията.",
    ["tech.g8.supply-demand"], 6, "Как се конкурират предприятията", U9);
  R("tech.g9.insurance", "tech.g9.market", 9, 5, "Риск, застраховка и осигуряване",
    "Обясняваш застраховката, премията и обезщетението и видовете социално осигуряване.",
    ["tech.g9.state"], 6, "Риск и застраховка. Видове застраховки; Социално осигуряване", U9);
  R("tech.g9.banks", "tech.g9.market", 9, 6, "Банки, депозити, кредити и карти",
    "Обясняваш ролята на банките, разликата между дебитна и кредитна карта и смяташ лихва по кредит.",
    ["tech.g8.instruments"], 7, "Пари и финансови институции", U9);
  R("tech.g9.labor-law", "tech.g9.market", 9, 7, "Трудов договор и синдикати",
    "Знаеш какво съдържа трудовият договор, какво е минимална заплата и каква е ролята на синдикатите.",
    ["tech.g8.labor-market"], 7, "Непазарни сили, оказващи влияние при заетостта", U9);
  R("tech.g9.ip", "tech.g9.process", 9, 8, "Интелектуална собственост",
    "Различаваш патент, търговска марка и авторско право.",
    ["tech.g8.business-env"], 8, "Заинтересовани страни и предприемаческа дейност", U9);
  R("tech.g9.automation", "tech.g9.technology", 9, 9, "Автоматизация и роботи",
    "Различаваш механизация, автоматизация и роботизация и ефекта им върху работата.",
    ["tech.g7.automation", "tech.g8.planning"], 8, "Автоматизирани системи; Роботизирани технологии", U9);
  R("tech.g9.efficiency", "tech.g9.technology", 9, 10, "Ефективно производство",
    "Оценяваш ползите от пестенето на енергия и безотпадните технологии и смяташ икономия в проценти.",
    ["tech.g9.automation", "tech.g6.energy-cost"], 8, "Ефективно производство", U9);
  R("tech.g9.marketing", "tech.g9.initiative", 9, 11, "Маркетинг и проучване на пазара",
    "Познаваш целевия пазар, пазарния сегмент и методите за проучване на конкуренцията.",
    ["tech.g8.business-idea"], 9, "Проучване на пазара; Анализ на конкуренцията", U9);
  R("tech.g9.business-plan", "tech.g9.initiative", 9, 12, "Бизнес план, мисия и цели",
    "Подреждаш етапите на бизнес планирането и различаваш мисия, визия, стратегически и оперативни цели.",
    ["tech.g9.marketing"], 9, "Бизнес планиране; Стратегическо управление", U9);
  R("tech.g9.break-even", "tech.g9.initiative", 9, 13, "Постоянни и променливи разходи. Равновесна точка",
    "Различаваш постоянни от променливи разходи и смяташ равновесната точка.",
    ["tech.g7.firm-budget", "math.equations.linear-two-step"], 10, "Бизнес идея. Избор на предмет на дейност", U9);
  R("tech.g9.management", "tech.g9.initiative", 9, 14, "Ръководство, лидерство и управление",
    "Различаваш стилове на ръководство и функциите на управлението: планиране, организиране, ръководство, контрол.",
    ["tech.g9.business-plan", "tech.g3.teamwork"], 10, "Ръководство и контрол. Стилове на ръководство. Лидерство", U9);

  /* ---- 10. клас (Наредба 5, първи гимназиален етап; клас по памет) ---- */
  R("tech.g10.competences", "tech.g10.career", 10, 1, "Ключови компетентности и учене през целия живот",
    "Свързваш ключовите компетентности с кариерата и правиш реална самооценка.",
    ["tech.g9.qualification"], 139, "Образование и кариера");
  R("tech.g10.free-enterprise", "tech.g10.economy", 10, 2, "Стълбовете на свободната инициатива",
    "Знаеш четирите стълба: частна собственост, ценова система, конкуренция и предприемачество.",
    ["tech.g9.competition"], 140, "Икономика");
  R("tech.g10.invest", "tech.g10.economy", 10, 3, "Спестяване, потребление и инвестиции",
    "Сравняваш спестяване, потребление и инвестиции и смяташ сложна лихва.",
    ["tech.g9.banks", "math.g10.progressions-interest"], 140, "Икономика");
  R("tech.g10.risk-return", "tech.g10.economy", 10, 4, "Финансови инструменти: риск и доходност",
    "Сравняваш депозит, облигация, акция и фонд по риск, доходност и ликвидност.",
    ["tech.g10.invest"], 140, "Икономика");
  R("tech.g10.labor-market", "tech.g10.economy", 10, 5, "Пазарът на труда в България и Европа",
    "Четеш данни за пазара на труда и смяташ заетост и безработица в проценти.",
    ["tech.g8.labor-market", "tech.g9.labor-law"], 140, "Икономика");
  R("tech.g10.tech-choice", "tech.g10.business", 10, 6, "Избор на технология и оценка на продукти",
    "Оценяваш продукти по качество, енергийна ефективност и безопасност и смяташ разходите за целия срок.",
    ["tech.g9.efficiency"], 141, "Технологично развитие и предприемачество");
  R("tech.g10.own-business", "tech.g10.business", 10, 7, "Собствен бизнес: от идеята до фирмата",
    "Подреждаш стъпките от бизнес идеята до регистрираната фирма и избираш правна форма.",
    ["tech.g8.legal-forms", "tech.g9.business-plan"], 141, "Собствен бизнес");
  R("tech.g10.project", "tech.g10.business", 10, 8, "Проект в екип: бизнес и социална идея",
    "Планираш проект в екип: цел, задачи, роли, срокове, бюджет и оценка.",
    ["tech.g10.own-business", "tech.g9.management"], 141, "Собствен бизнес");

  /* =================== ГЕНЕРАТОРИ =================== */
  var G = K.registerGenerator;

  /* =================== СЪДЪРЖАНИЕ =================== */
  var CONTENT = {};
  function add(s) { CONTENT[s.id] = s; }

  /* ---------- сглобяване: каталог + съдържание ----------
     Изборите на статичните задачи се разбъркват детерминирано (seed = хеш на условието),
     за да не е верният отговор винаги на едно място. Числовите избори остават по ред. */
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function seeded(seed) { var x = seed || 1; return function () { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  function mix(e) {
    if (!e || (e.type !== "choice" && e.type !== "multi") || e.keepOrder) { if (e) delete e.keepOrder; return e; }
    if (e.choices.every(function (c) { return /^[\s\d.,−\-–%€:]+(евро|мм|см|кг|г)?$/.test(String(c)); })) return e;
    var rng = seeded(hash(e.prompt) || 7), idx = e.choices.map(function (c, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    var nc = idx.map(function (k) { return e.choices[k]; });
    if (e.type === "choice") e.answer = idx.indexOf(e.answer);
    else e.answer = e.answer.map(function (a) { return idx.indexOf(a); }).sort(function (a, b) { return a - b; });
    e.choices = nc;
    return e;
  }
  var skills = [];
  CAT.forEach(function (c) {
    var s = CONTENT[c.id], o = { id: c.id, subject: S, unitId: c.unitId, grade: c.grade, order: c.order,
      title: c.title, summary: c.summary, prereqs: c.prereqs, source: c.source };
    if (s) { o.lesson = s.lesson; o.exercises = s.exercises.map(mix); if (s.generator) o.generator = s.generator; }
    else o.planned = true;
    skills.push(o);
  });
  K.registerSkills(skills);
})(window.KOREN);
